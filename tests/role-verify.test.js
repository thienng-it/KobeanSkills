const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makeTempDir, cleanupDir, runCli, initGitRepo } = require('./helpers');

test('kobean role verify enforces writes, forbidden, untracked files, research read-only, and project.yaml overrides', () => {
  const dir = makeTempDir('kobean-role-verify-');
  try {
    const git = initGitRepo(dir);
    assert.equal(runCli(['init', dir]).status, 0);

    fs.mkdirSync(path.join(dir, 'src', 'components'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'components', 'Button.tsx'), 'export const Button = () => null;\n');
    git(['add', '.']);
    git(['commit', '-m', 'init']);

    // 1. Valid edit within frontend writes
    fs.writeFileSync(path.join(dir, 'src', 'components', 'Button.tsx'), 'export const Button = () => <button>Go</button>;\n');
    const passRes = runCli(['role', 'verify', 'frontend', dir, '--json']);
    assert.equal(passRes.status, 0, passRes.stderr || passRes.stdout);
    assert.equal(JSON.parse(passRes.stdout).status, 'pass');

    // 2. Research role (reviewer) cannot touch any file
    const researchRes = runCli(['role', 'verify', 'reviewer', dir, '--json']);
    assert.equal(researchRes.status, 1);
    assert.ok(JSON.parse(researchRes.stdout).violations.length >= 1);

    // 3. Untracked file in forbidden directory must fail frontend
    fs.mkdirSync(path.join(dir, 'migrations'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'migrations', '001.sql'), 'CREATE TABLE x (id INT);\n');
    const forbiddenRes = runCli(['role', 'verify', 'frontend', dir, '--json']);
    assert.equal(forbiddenRes.status, 1);
    const forbiddenJson = JSON.parse(forbiddenRes.stdout);
    assert.ok(forbiddenJson.violations.some((v) => v.file === 'migrations/001.sql'));

    // Cleanup forbidden file
    fs.rmSync(path.join(dir, 'migrations'), { recursive: true, force: true });

    // 4. project.yaml role_overrides expands allowed writes cleanly
    const projectYamlPath = path.join(dir, '.kobean', 'project.yaml');
    fs.writeFileSync(
      projectYamlPath,
      'schema_version: 1\nproject:\n  name: "mono"\n  persona: "auto"\nrole_overrides:\n  frontend:\n    writes_add:\n      - "apps/web/**"\n'
    );
    git(['add', '.kobean/project.yaml']);
    git(['commit', '-m', 'add override']);

    fs.mkdirSync(path.join(dir, 'apps', 'web'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'apps', 'web', 'page.tsx'), 'export default function Page() { return null; }\n');

    const overrideRes = runCli(['role', 'verify', 'frontend', dir, '--json']);
    assert.equal(overrideRes.status, 0, overrideRes.stderr || overrideRes.stdout);
  } finally {
    cleanupDir(dir);
  }
});
