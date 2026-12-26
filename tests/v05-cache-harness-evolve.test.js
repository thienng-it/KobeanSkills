const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { REPO_ROOT, CLI_BIN, makeTempDir, cleanupDir } = require('./helpers');

function runWithEnv(args, opts = {}) {
  const res = spawnSync(process.execPath, [CLI_BIN, ...args], {
    cwd: opts.cwd || REPO_ROOT,
    input: opts.input,
    encoding: 'utf-8',
    env: { ...process.env, NO_COLOR: '1', ...(opts.env || {}) }
  });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '' };
}

test('v0.5 doctrine-core.md fast-path (<= 600t), offline .kobean/bin/kobean.js, and memory v2 init', () => {
  const dir = makeTempDir('kobean-v05-init-');
  const home = makeTempDir('kobean-v05-home-');
  try {
    const res = runWithEnv(['init', dir], { env: { KOBEAN_HOME: home } });
    assert.equal(res.status, 0, res.stderr || res.stdout);
    assert.ok(fs.existsSync(path.join(dir, '.kobean', 'doctrine-core.md')));
    assert.ok(fs.existsSync(path.join(dir, '.kobean', 'bin', 'kobean.js')));
    const memRaw = fs.readFileSync(path.join(dir, '.kobean', 'memory.yaml'), 'utf-8');
    assert.match(memRaw, /^schema_version:\s*2$/m);

    const budgetRes = runWithEnv(['budget', dir, '--cache-lint', '--json'], { env: { KOBEAN_HOME: home } });
    assert.equal(budgetRes.status, 0, budgetRes.stderr || budgetRes.stdout);
    const bj = JSON.parse(budgetRes.stdout);
    assert.ok(bj.breakdown.doctrineCoreTokens > 0 && bj.breakdown.doctrineCoreTokens <= 600);
    assert.equal(bj.cacheLint.ok, true);
  } finally {
    cleanupDir(dir);
    cleanupDir(home);
  }
});

test('v0.5 budget --cache-lint catches timestamps, checkboxes, and divergent prefix files', () => {
  const dir = makeTempDir('kobean-v05-cachelint-');
  try {
    assert.equal(runWithEnv(['init', dir]).status, 0);
    // Replace symlink CLAUDE.md with divergent file containing timestamp + checkbox
    const claudePath = path.join(dir, 'CLAUDE.md');
    fs.unlinkSync(claudePath);
    fs.writeFileSync(claudePath, '# Divergent\nUpdated 2026-12-26T19:00:00Z\n- [ ] TODO item\n');

    const res = runWithEnv(['budget', dir, '--cache-lint', '--json']);
    assert.equal(res.status, 1);
    const rep = JSON.parse(res.stdout);
    const codes = new Set(rep.cacheLint.issues.map((i) => i.code));
    assert.ok(codes.has('CACHE-001'), 'expected CACHE-001 divergent file');
    assert.ok(codes.has('CACHE-002'), 'expected CACHE-002 volatile timestamp/checkbox');
  } finally {
    cleanupDir(dir);
  }
});

test('v0.5 harness sync configures Claude/Codex/Gemini, honors ZDR, and mcp sync sorts deterministically', () => {
  const dir = makeTempDir('kobean-v05-harness-');
  try {
    assert.equal(runWithEnv(['init', dir, '--harness']).status, 0);

    const claude = JSON.parse(fs.readFileSync(path.join(dir, '.claude', 'settings.json'), 'utf-8'));
    assert.equal(claude.env.ENABLE_TOOL_SEARCH, 'auto');
    assert.ok(claude.permissions.deny.includes('Read(./.env)'));
    assert.ok(claude.hooks.PreToolUse.some((h) => h.hooks.some((x) => x.command.includes('hook pre-tool'))));

    const gemini = JSON.parse(fs.readFileSync(path.join(dir, '.gemini', 'settings.json'), 'utf-8'));
    assert.equal(gemini.general.plan.modelRouting, true);
    assert.equal(gemini.tools.sandbox, true);

    const codexDefault = fs.readFileSync(path.join(dir, '.codex', 'config.toml'), 'utf-8');
    assert.match(codexDefault, /prompt_cache_retention = "24h"/);
    assert.match(codexDefault, /model_reasoning_effort = "medium"/);
    assert.match(codexDefault, /model_verbosity = "low"/);

    // Flip ZDR=true and re-sync -> must switch Codex to volatile in_memory
    assert.equal(runWithEnv(['budget', 'mode', 'conserve', '--zdr', 'true', dir]).status, 0);
    assert.equal(runWithEnv(['harness', 'sync', dir]).status, 0);
    const codexZdr = fs.readFileSync(path.join(dir, '.codex', 'config.toml'), 'utf-8');
    assert.match(codexZdr, /prompt_cache_retention = "in_memory"/);

    // Deterministic sorted MCP sync + zero @latest tags in built-in presets
    assert.equal(runWithEnv(['mcp', 'add', 'postgres', dir]).status, 0);
    assert.equal(runWithEnv(['mcp', 'add', 'github', dir]).status, 0);
    const synced = JSON.parse(fs.readFileSync(path.join(dir, '.mcp.json'), 'utf-8'));
    const keys = Object.keys(synced.mcpServers);
    assert.deepEqual(keys, [...keys].sort(), 'MCP server keys must be deterministically sorted');
    assert.ok(keys.includes('github') && keys.includes('postgres'));

    // Re-running harness sync does not duplicate PreToolUse hooks
    assert.equal(runWithEnv(['harness', 'sync', dir]).status, 0);
    const claude2 = JSON.parse(fs.readFileSync(path.join(dir, '.claude', 'settings.json'), 'utf-8'));
    const hookEntries = claude2.hooks.PreToolUse.filter((h) => h.hooks.some((x) => x.command.includes('hook pre-tool')));
    assert.equal(hookEntries.length, 1);

    // Verify shield flags @latest strictly
    fs.writeFileSync(path.join(dir, '.kobean', 'mcp.json'), JSON.stringify({
      mcpServers: { risky: { command: 'npx', args: ['-y', 'some-mcp@latest'] } }
    }));
    const strictShield = runWithEnv(['shield', dir, '--strict', '--json']);
    assert.equal(strictShield.status, 1);
    assert.ok(JSON.parse(strictShield.stdout).findings.some((f) => f.ruleId === 'SHIELD-MCP-003'));
  } finally {
    cleanupDir(dir);
  }
});

test('v0.5 roles export quarantines explorer from shell and honors budget.mode routing', () => {
  const dir = makeTempDir('kobean-v05-roles-');
  try {
    assert.equal(runWithEnv(['init', dir]).status, 0);
    const resNormal = runWithEnv(['roles', 'export', '--host', 'all', '--roles', 'explorer,backend,architect', '--dir', dir, '--json']);
    assert.equal(resNormal.status, 0, resNormal.stderr);

    const explorerMd = fs.readFileSync(path.join(dir, '.claude', 'agents', 'kb-explorer.md'), 'utf-8');
    assert.ok(explorerMd.includes('tools: [Read, Grep, Glob]'));
    assert.ok(explorerMd.includes('disallowedTools: [Write, Edit, Bash]'));
    assert.ok(explorerMd.includes('model: haiku'));
    assert.ok(explorerMd.includes('Follow .kobean/doctrine-core.md and AGENTS.md invariants.'));

    const archNormal = fs.readFileSync(path.join(dir, '.claude', 'agents', 'kb-architect.md'), 'utf-8');
    assert.ok(archNormal.includes('model: opus'));

    const backendNormal = fs.readFileSync(path.join(dir, '.claude', 'agents', 'kb-backend.md'), 'utf-8');
    assert.ok(backendNormal.includes('model: sonnet'));

    // Conserve mode caps architect to sonnet unless --frontier is passed
    assert.equal(runWithEnv(['roles', 'export', '--host', 'claude', '--roles', 'architect', '--budget-mode', 'conserve', '--dir', dir]).status, 0);
    const archConserve = fs.readFileSync(path.join(dir, '.claude', 'agents', 'kb-architect.md'), 'utf-8');
    assert.ok(archConserve.includes('model: sonnet'));
  } finally {
    cleanupDir(dir);
  }
});

test('v0.5 hook pre-tool deterministically blocks secrets, freeze, self-mod, and destructive commands', () => {
  const dir = makeTempDir('kobean-v05-hook-');
  try {
    assert.equal(runWithEnv(['init', dir]).status, 0);
    assert.equal(runWithEnv(['freeze', 'add', 'migrations/locked/**', dir]).status, 0);

    const cases = [
      { input: { tool_name: 'Read', tool_input: { file_path: '.env' } }, expect: 2 },
      { input: { tool_name: 'Edit', tool_input: { file_path: 'migrations/locked/001.sql' } }, expect: 2 },
      { input: { tool_name: 'Write', tool_input: { file_path: '.claude/settings.json' } }, expect: 2 },
      { input: { tool_name: 'Bash', tool_input: { command: 'rm -rf /' } }, expect: 2 },
      { input: { tool_name: 'Bash', tool_input: { command: 'cat .env.production' } }, expect: 2 },
      { input: { tool_name: 'Write', tool_input: { file_path: 'src/server/ok.ts' } }, role: 'backend', expect: 0 },
      { input: { tool_name: 'Write', tool_input: { file_path: 'src/web/bad.tsx' } }, role: 'backend', expect: 2 }
    ];

    for (const c of cases) {
      const args = ['hook', 'pre-tool', ...(c.role ? ['--role', c.role] : []), dir];
      const r = runWithEnv(args, { input: JSON.stringify(c.input) });
      assert.equal(r.status, c.expect, `Expected ${c.expect} for ${JSON.stringify(c.input)}, got ${r.status} (${r.stderr})`);
    }
  } finally {
    cleanupDir(dir);
  }
});

test('v0.5 kobean exec redacts secrets, enforces 0700/0600 log tee, and compresses noisy logs loss-aware', () => {
  const home = makeTempDir('kobean-v05-exec-home-');
  try {
    const fakeKey = 'sk-' + 'proj_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4';
    const script = [
      'for (let i = 1; i <= 180; i++) console.log("ok - noise log line " + i + " passing check");',
      `console.error("AssertionError: expected status 200 got 500 at src/api/pay.ts:42 key=${fakeKey}");`,
      'process.exit(1);'
    ].join(' ');
    const res = runWithEnv(['exec', '--max-lines', '25', '--json', '--', process.execPath, '-e', script], {
      env: { KOBEAN_HOME: home }
    });
    assert.equal(res.status, 1);
    const rep = JSON.parse(res.stdout);
    assert.equal(rep.compressed, true);
    assert.ok(rep.shownLines <= 25, `expected <= 25 lines, got ${rep.shownLines}`);
    assert.ok(rep.output.includes('AssertionError') && rep.output.includes('src/api/pay.ts:42'));
    assert.ok(!rep.output.includes(fakeKey), 'secret must be redacted in returned output');
    assert.ok(rep.output.includes('[REDACTED]'));

    const savedLog = fs.readFileSync(rep.logPath, 'utf-8');
    assert.ok(!savedLog.includes(fakeKey), 'secret must be redacted in persisted log');
    const dirMode = fs.statSync(path.dirname(rep.logPath)).mode & 0o777;
    const fileMode = fs.statSync(rep.logPath).mode & 0o777;
    assert.equal(dirMode, 0o700);
    assert.equal(fileMode, 0o600);
  } finally {
    cleanupDir(home);
  }
});

test('v0.5 kobean evolve enforces 2-repo IP firewall, promotes to global memory, and proposes Stage 3 graduation', () => {
  const home = makeTempDir('kobean-v05-evolve-home-');
  const repoA = makeTempDir('kobean-v05-repoA-');
  const repoB = makeTempDir('kobean-v05-repoB-');
  try {
    const env = { KOBEAN_HOME: home };
    assert.equal(runWithEnv(['init', repoA], { env }).status, 0);
    assert.equal(runWithEnv(['init', repoB], { env }).status, 0);
    assert.equal(runWithEnv(['glossary', 'add', 'AcmeVault', 'Proprietary internal secret vault.', repoA], { env }).status, 0);

    // 1. Glossary-leaking rule must be quarantined (not eligible for cross-repo propose)
    assert.equal(runWithEnv(['memory', 'add', '--scope', 'auth', '--trigger', 'Vault token', '--rule', 'Always wrap AcmeVault calls with retry.', '--confidence', '0.95', repoA], { env }).status, 0);

    // 2. Repo-path leaking rule must be quarantined
    assert.equal(runWithEnv(['memory', 'add', '--scope', 'api', '--trigger', 'Path leak', '--rule', 'Validate payloads inside src/server/pay.ts before insert.', '--confidence', '0.95', repoA], { env }).status, 0);

    // 3. Clean rule seen in ONLY 1 repo must NOT propose
    assert.equal(runWithEnv(['memory', 'add', '--scope', 'test', '--trigger', 'Vitest hang', '--rule', 'Always run vitest with --run in CI and agent shells.', '--confidence', '0.95', repoA], { env }).status, 0);
    const prop1 = JSON.parse(runWithEnv(['evolve', 'propose', '--json'], { env }).stdout);
    assert.equal(prop1.count, 0);

    // 4. Same clean rule seen in Repo B + reinforced hits -> eligible for Stage 2 & Stage 3!
    assert.equal(runWithEnv(['memory', 'add', '--scope', 'test', '--trigger', 'Vitest hang', '--rule', 'Always run vitest with --run in CI and agent shells.', '--confidence', '0.95', repoB], { env }).status, 0);
    for (let i = 0; i < 5; i++) {
      assert.equal(runWithEnv(['memory', 'hit', 'MEM-003', repoA], { env }).status, 0);
      assert.equal(runWithEnv(['memory', 'hit', 'MEM-001', repoB], { env }).status, 0);
    }

    const prop2 = JSON.parse(runWithEnv(['evolve', 'propose', '--json'], { env }).stdout);
    assert.equal(prop2.count, 1);
    assert.equal(prop2.candidates[0].patternKey, 'test::vitest hang');

    // Promote -> appears in fresh Repo C memory index as GMEM-001 [test|global]
    const prom = JSON.parse(runWithEnv(['evolve', 'promote', '--all', '--json'], { env }).stdout);
    assert.equal(prom.promoted.length, 1);
    const repoC = makeTempDir('kobean-v05-repoC-');
    try {
      assert.equal(runWithEnv(['init', repoC], { env }).status, 0);
      const idxC = runWithEnv(['memory', 'index', '--scope', 'test', repoC], { env });
      assert.match(idxC.stdout, /GMEM-001 \[test\|global\]/);
    } finally {
      cleanupDir(repoC);
    }

    // Stage 3 Graduation proposal
    const grad = JSON.parse(runWithEnv(['evolve', 'graduate', '--json'], { env }).stdout);
    assert.equal(grad.count, 1);
    assert.equal(grad.proposals[0].target, 'exec-filter');
  } finally {
    cleanupDir(home);
    cleanupDir(repoA);
    cleanupDir(repoB);
  }
});
