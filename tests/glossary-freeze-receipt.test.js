const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makeTempDir, cleanupDir, runCli, initGitRepo } = require('./helpers');

test('kobean freeze enforces highest-precedence immutability over role writes in role verify', () => {
  const dir = makeTempDir('kobean-freeze-');
  try {
    const git = initGitRepo(dir);
    assert.equal(runCli(['init', dir]).status, 0);

    // Add freeze lock on src/components/locked/**
    const addFreeze = runCli(['freeze', 'add', 'src/components/locked/**', dir]);
    assert.equal(addFreeze.status, 0, addFreeze.stderr || addFreeze.stdout);

    const listFreeze = runCli(['freeze', 'list', dir, '--json']);
    assert.equal(listFreeze.status, 0);
    assert.deepEqual(JSON.parse(listFreeze.stdout).freeze, ['src/components/locked/**']);

    fs.mkdirSync(path.join(dir, 'src', 'components', 'locked'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'components', 'locked', 'CoreButton.tsx'), 'export const CoreButton = () => null;\n');
    git(['add', '.']);
    git(['commit', '-m', 'seed frozen component']);

    // Modify frozen file (normally allowed by frontend writes: src/components/**)
    fs.writeFileSync(path.join(dir, 'src', 'components', 'locked', 'CoreButton.tsx'), 'export const CoreButton = () => <div />;\n');
    const verifyBlocked = runCli(['role', 'verify', 'frontend', dir, '--json']);
    assert.equal(verifyBlocked.status, 1);
    const blockedJson = JSON.parse(verifyBlocked.stdout);
    assert.ok(blockedJson.violations.some((v) => v.code === 'FREEZE_VIOLATION' || /freeze/i.test(v.reason)));

    // Unfreeze and confirm frontend passes
    git(['checkout', '--', 'src/components/locked/CoreButton.tsx']);
    assert.equal(runCli(['freeze', 'remove', 'src/components/locked/**', dir]).status, 0);
    git(['add', '.kobean/project.yaml']);
    git(['commit', '-m', 'unfreeze']);

    fs.writeFileSync(path.join(dir, 'src', 'components', 'locked', 'CoreButton.tsx'), 'export const CoreButton = () => <span />;\n');
    const verifyAllowed = runCli(['role', 'verify', 'frontend', dir, '--json']);
    assert.equal(verifyAllowed.status, 0, verifyAllowed.stderr || verifyAllowed.stdout);
  } finally {
    cleanupDir(dir);
  }
});

test('kobean glossary persists Ubiquitous Language nouns across init --upgrade and memory v2 supports index, hit, float confidence, and proposal-only mine', () => {
  const dir = makeTempDir('kobean-glossary-mem-');
  try {
    assert.equal(runCli(['init', dir]).status, 0);

    // 1. Glossary add/list & upgrade preservation
    assert.equal(runCli(['glossary', 'add', 'Materialization Cascade', 'Syncing draft slots to filesystem manifests.', dir]).status, 0);
    assert.equal(runCli(['init', dir, '--upgrade']).status, 0);

    const glosRes = runCli(['glossary', 'list', dir, '--json']);
    assert.equal(glosRes.status, 0);
    const glosJson = JSON.parse(glosRes.stdout);
    assert.equal(glosJson.glossary['Materialization Cascade'], 'Syncing draft slots to filesystem manifests.');

    // 2. Legacy v1 string confidence ("high") migrates cleanly to numeric 0.85, hit increments to 0.90
    const memPath = path.join(dir, '.kobean', 'memory.yaml');
    fs.writeFileSync(
      memPath,
      'schema_version: 1\nmax_entries: 30\nentries:\n  - id: "MEM-001"\n    scope: "ui"\n    trigger: "Dialog modals"\n    rule: "Use native <dialog> element for focus trapping and Escape handling."\n    source: "kb-debug"\n    confidence: "high"\n    hits: 1\n    created_at: "2026-12-01"\n'
    );

    const hitRes = runCli(['memory', 'hit', 'MEM-001', dir, '--json']);
    assert.equal(hitRes.status, 0, hitRes.stderr || hitRes.stdout);
    const hitEntry = JSON.parse(hitRes.stdout).entry;
    assert.equal(hitEntry.hits, 2);
    assert.equal(hitEntry.confidence, 0.9);

    // 3. 2-tier progressive memory index returns compact trigger row without dumping full rule prose in text mode
    const idxRes = runCli(['memory', 'index', '--scope', 'ui', dir]);
    assert.equal(idxRes.status, 0);
    assert.match(idxRes.stdout, /MEM-001 \[ui\]/);
    assert.match(idxRes.stdout, /Dialog modals/);
    assert.doesNotMatch(idxRes.stdout, /focus trapping and Escape handling/);

    // 4. Proposal-only memory mine never mutates memory.yaml
    const logPath = path.join(dir, 'test-fail.log');
    fs.writeFileSync(logPath, 'AssertionError: Expected focus-visible ring on custom button\nTypeError: Cannot read properties of undefined (reading map)\n');
    const beforeMem = fs.readFileSync(memPath, 'utf-8');
    const mineRes = runCli(['memory', 'mine', logPath, dir, '--json']);
    assert.equal(mineRes.status, 0, mineRes.stderr || mineRes.stdout);
    const mineJson = JSON.parse(mineRes.stdout);
    assert.ok(Array.isArray(mineJson.candidates) && mineJson.candidates.length >= 1);
    assert.equal(fs.readFileSync(memPath, 'utf-8'), beforeMem, 'memory mine must not auto-mutate memory.yaml');
  } finally {
    cleanupDir(dir);
  }
});

test('kobean pr-receipt binds HEAD SHA + sha256 inputHash and MCP marketplace exposes headroom, claude-mem, and rea', () => {
  const dir = makeTempDir('kobean-receipt-');
  try {
    const git = initGitRepo(dir);
    assert.equal(runCli(['init', dir]).status, 0);
    fs.writeFileSync(path.join(dir, 'index.js'), 'module.exports = 1;\n');
    git(['add', '.']);
    git(['commit', '-m', 'base commit']);

    git(['checkout', '-b', 'feat/demo']);
    fs.writeFileSync(path.join(dir, 'index.js'), 'module.exports = 2;\n');
    git(['add', 'index.js']);
    git(['commit', '-m', 'feat: update value']);

    const recJsonRes = runCli(['pr-receipt', dir, '--base', 'main', '--json']);
    assert.equal(recJsonRes.status, 0, recJsonRes.stderr || recJsonRes.stdout);
    const rec = JSON.parse(recJsonRes.stdout);
    assert.match(rec.headSha, /^[0-9a-f]{40}$/);
    assert.match(rec.inputHash, /^sha256:[0-9a-f]{64}$/);
    assert.equal(rec.dirtyWorkingTree, false);
    assert.equal(rec.verdict, 'VERIFIED');
    assert.equal(rec.diff.filesChanged, 1);

    const recMdRes = runCli(['pr-receipt', dir, '--base', 'main', '--markdown']);
    assert.equal(recMdRes.status, 0);
    assert.match(recMdRes.stdout, /PR Evidence Receipt/);
    assert.match(recMdRes.stdout, new RegExp(rec.shortSha));

    // Check 3 new Agent Optimization & RE MCP presets
    const market = runCli(['mcp', 'marketplace']);
    assert.equal(market.status, 0);
    assert.match(market.stdout, /headroom/);
    assert.match(market.stdout, /claude-mem/);
    assert.match(market.stdout, /rea/);
  } finally {
    cleanupDir(dir);
  }
});
