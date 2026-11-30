const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makeTempDir, cleanupDir, runCli } = require('./helpers');

test('kobean init auto-detects Next.js + Tailwind + Vitest stack into .kobean/project.yaml', () => {
  const dir = makeTempDir('kobean-init-next-');
  try {
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({
        name: 'demo-web-app',
        dependencies: { next: '15.0.0', react: '19.0.0', tailwindcss: '4.0.0' },
        devDependencies: { typescript: '5.7.0', vitest: '3.0.0' },
        scripts: { test: 'vitest run', lint: 'eslint .', dev: 'next dev' }
      }, null, 2)
    );
    fs.writeFileSync(path.join(dir, 'bun.lock'), '');

    const res = runCli(['init', dir, '--persona', 'executive']);
    assert.equal(res.status, 0, res.stderr || res.stdout);

    const projectYamlPath = path.join(dir, '.kobean', 'project.yaml');
    const memoryYamlPath = path.join(dir, '.kobean', 'memory.yaml');
    assert.ok(fs.existsSync(projectYamlPath), 'expected .kobean/project.yaml');
    assert.ok(fs.existsSync(memoryYamlPath), 'expected .kobean/memory.yaml');

    const projectYaml = fs.readFileSync(projectYamlPath, 'utf-8');
    assert.match(projectYaml, /name:\s*"demo-web-app"/);
    assert.match(projectYaml, /persona:\s*"executive"/);
    assert.match(projectYaml, /package_manager:\s*"bun"/);
    assert.match(projectYaml, /nextjs/);
    assert.match(projectYaml, /tailwind/);
  } finally {
    cleanupDir(dir);
  }
});

test('kobean init --upgrade preserves project.yaml, memory.yaml, mcp.json, and DESIGN.md', () => {
  const dir = makeTempDir('kobean-init-upgrade-');
  try {
    assert.equal(runCli(['init', dir]).status, 0);

    const projectPath = path.join(dir, '.kobean', 'project.yaml');
    const memoryPath = path.join(dir, '.kobean', 'memory.yaml');
    const mcpPath = path.join(dir, '.kobean', 'mcp.json');
    const designPath = path.join(dir, 'DESIGN.md');

    const customProject = 'schema_version: 1\nproject:\n  name: "preserved-app"\n  persona: "designer"\n';
    const customMemory = 'schema_version: 1\nmax_entries: 30\nentries:\n  - id: "MEM-001"\n    scope: "ui"\n    trigger: "Buttons"\n    rule: "Use 6px radius."\n';
    const customMcp = JSON.stringify({ mcpServers: { customTool: { command: 'echo', args: ['hi'] } } }, null, 2);
    const customDesign = '# Custom Brand Design\n- Accent: #0F5338\n';

    fs.writeFileSync(projectPath, customProject);
    fs.writeFileSync(memoryPath, customMemory);
    fs.writeFileSync(mcpPath, customMcp);
    fs.writeFileSync(designPath, customDesign);

    const upgradeRes = runCli(['init', dir, '--upgrade']);
    assert.equal(upgradeRes.status, 0, upgradeRes.stderr || upgradeRes.stdout);

    assert.equal(fs.readFileSync(projectPath, 'utf-8'), customProject);
    assert.equal(fs.readFileSync(memoryPath, 'utf-8'), customMemory);
    assert.equal(fs.readFileSync(mcpPath, 'utf-8'), customMcp);
    assert.equal(fs.readFileSync(designPath, 'utf-8'), customDesign);
  } finally {
    cleanupDir(dir);
  }
});

test('kobean status --json reports project profile, memory counts, and next action', () => {
  const dir = makeTempDir('kobean-status-');
  try {
    fs.writeFileSync(path.join(dir, 'go.mod'), 'module example.com/svc\n\ngo 1.23\n');
    assert.equal(runCli(['init', dir]).status, 0);
    fs.writeFileSync(path.join(dir, 'DESIGN.md'), '# Design System\n');

    const res = runCli(['status', dir, '--json']);
    assert.equal(res.status, 0, res.stderr || res.stdout);
    const data = JSON.parse(res.stdout);
    assert.equal(data.designSpecPresent, true);
    assert.equal(data.persona, 'auto');
    assert.equal(data.memory.count, 0);
    assert.equal(data.memory.max, 30);
    assert.ok(typeof data.nextRecommendedAction === 'string' && data.nextRecommendedAction.length > 0);
  } finally {
    cleanupDir(dir);
  }
});
