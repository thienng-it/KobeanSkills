const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { REPO_ROOT, runCli } = require('./helpers');

test('all 24 role YAML contracts declare valid escalates_to, max_retries, and memory_scopes without cycles', () => {
  const rolesDir = path.join(REPO_ROOT, 'roles');
  const files = fs.readdirSync(rolesDir).filter((f) => f.endsWith('.yaml'));
  assert.equal(files.length, 24);

  const validRoleNames = new Set(files.map((f) => f.replace(/\.yaml$/, '')));
  const validScopes = new Set(['global', 'ui', 'api', 'db', 'auth', 'test', 'build', 'ci']);

  for (const file of files) {
    const name = file.replace(/\.yaml$/, '');
    const text = fs.readFileSync(path.join(rolesDir, file), 'utf-8');

    const escMatch = text.match(/^escalates_to:\s*(\S+)/m);
    assert.ok(escMatch, `${file}: missing escalates_to`);
    const target = escMatch[1].replace(/["']/g, '');
    assert.ok(target === 'user' || validRoleNames.has(target), `${file}: invalid escalates_to '${target}'`);
    assert.notEqual(target, name, `${file}: self-escalation cycle`);

    const retMatch = text.match(/^max_retries:\s*(\d+)/m);
    assert.ok(retMatch, `${file}: missing max_retries`);
    const retries = Number(retMatch[1]);
    assert.ok(retries >= 1 && retries <= 5, `${file}: max_retries out of range`);

    const scopeMatch = text.match(/^memory_scopes:\s*\[([^\]]+)\]/m);
    assert.ok(scopeMatch, `${file}: missing inline memory_scopes array`);
    const scopes = scopeMatch[1].split(',').map((s) => s.trim().replace(/["']/g, '')).filter(Boolean);
    assert.ok(scopes.length >= 1, `${file}: empty memory_scopes`);
    for (const s of scopes) {
      assert.ok(validScopes.has(s), `${file}: invalid memory scope '${s}'`);
    }
  }
});

test('kobean help documents all v0.3 commands', () => {
  const res = runCli(['help']);
  assert.equal(res.status, 0);
  for (const cmd of ['init', 'status', 'role verify', 'ui check', 'memory', 'atlas check', 'mcp marketplace', 'doctor']) {
    assert.ok(res.stdout.includes(cmd), `expected '${cmd}' in kobean help output`);
  }
});
