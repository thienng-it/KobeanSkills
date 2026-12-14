const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, makeTempDir, runCli } = require('./helpers');

test('all 24 roles conform to v3 schema (when_to_use, workspace_mode, 8-field handoff v2, zero domain leaks)', () => {
  const rolesDir = path.join(REPO_ROOT, 'roles');
  const files = fs.readdirSync(rolesDir).filter((f) => f.endsWith('.yaml')).sort();
  assert.equal(files.length, 24);

  const forbiddenLeaks = ['CEFR A1-C2', 'phonetics/IPA', 'voice/audio'];

  for (const file of files) {
    const text = fs.readFileSync(path.join(rolesDir, file), 'utf-8');
    assert.match(text, /^when_to_use:/m, `${file}: missing when_to_use`);
    assert.match(text, /^workspace_mode:\s*(inherit|share)\b/m, `${file}: missing/invalid workspace_mode`);
    assert.ok(text.includes('# <kobean-handoff v="2">'), `${file}: missing v2 handoff tag`);
    assert.ok(text.includes('input_hash'), `${file}: missing input_hash field in output`);
    for (const leak of forbiddenLeaks) {
      assert.ok(!text.includes(leak), `${file}: leaked domain string '${leak}'`);
    }
  }

  const poText = fs.readFileSync(path.join(rolesDir, 'po.yaml'), 'utf-8');
  assert.ok(poText.includes('".kobean/project.yaml"'), 'po.yaml must allow writing .kobean/project.yaml for glossary');

  const apiText = fs.readFileSync(path.join(rolesDir, 'api-designer.yaml'), 'utf-8');
  assert.ok(apiText.includes('"specs/*/contracts/**"'), 'api-designer.yaml must allow writing specs/*/contracts/**');
});

test('kobean roles <phase> matches compound phases (plan-build and build-ship)', () => {
  const buildRes = runCli(['roles', 'build']);
  assert.equal(buildRes.status, 0);
  assert.ok(buildRes.stdout.includes('data-engineer'), 'build phase must include data-engineer (plan-build)');
  assert.ok(buildRes.stdout.includes('devops'), 'build phase must include devops (build-ship)');
  assert.ok(buildRes.stdout.includes('frontend'), 'build phase must include frontend');

  const planRes = runCli(['roles', 'plan']);
  assert.equal(planRes.status, 0);
  assert.ok(planRes.stdout.includes('data-engineer'), 'plan phase must include data-engineer (plan-build)');
});

test('kobean roles export compiles native Claude, Codex, and Gemini subagents with least-privilege controls', () => {
  const tmp = makeTempDir('kobean-roles-export-');
  const res = runCli(['roles', 'export', '--host', 'all', '--roles', 'reviewer,frontend', '--dir', tmp, '--json']);
  assert.equal(res.status, 0, res.stderr);
  const payload = JSON.parse(res.stdout);
  assert.equal(payload.filesWritten, 6);

  const claudeReviewer = fs.readFileSync(path.join(tmp, '.claude', 'agents', 'kb-reviewer.md'), 'utf-8');
  assert.ok(claudeReviewer.includes('permissionMode: plan'));
  assert.ok(claudeReviewer.includes('disallowedTools: [Write, Edit]'));
  assert.ok(claudeReviewer.includes('# <kobean-handoff v="2">'));

  const claudeFrontend = fs.readFileSync(path.join(tmp, '.claude', 'agents', 'kb-frontend.md'), 'utf-8');
  assert.ok(claudeFrontend.includes('isolation: worktree'));
  assert.ok(!claudeFrontend.includes('permissionMode: plan'));

  const codexReviewer = fs.readFileSync(path.join(tmp, '.codex', 'agents', 'kb-reviewer.toml'), 'utf-8');
  assert.ok(codexReviewer.includes('name = "kb-reviewer"'));
  assert.ok(codexReviewer.includes('reasoning_effort = "high"'));

  const geminiFrontend = fs.readFileSync(path.join(tmp, '.gemini', 'agents', 'kb-frontend.md'), 'utf-8');
  assert.ok(geminiFrontend.includes('name: kb-frontend'));
  assert.ok(geminiFrontend.includes('write_file'));

  const badRes = runCli(['roles', 'export', '--roles', '../etc/passwd', '--dir', tmp]);
  assert.equal(badRes.status, 2);
});
