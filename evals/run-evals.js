#!/usr/bin/env node

/**
 * KobeanSkills Empirical Eval Harness (v0.4.0)
 * Distilled from garrytan/gstack-evals & addyosmani/agent-skills/evals:
 * Measures passive Context-Bill, 2-tier Memory compression ratio, AgentShield recall/FP,
 * Freeze-glob immutability block rate, and UI/Editorial-SVG anti-slop catch rate.
 */

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_BIN = path.join(REPO_ROOT, 'bin', 'kobean.js');
const CASES = JSON.parse(fs.readFileSync(path.join(__dirname, 'cases', 'core-v04-cases.json'), 'utf-8'));
const asJson = process.argv.includes('--json');

function runCli(cliArgs, cwd = REPO_ROOT) {
  const res = spawnSync(process.execPath, [CLI_BIN, ...cliArgs], {
    cwd,
    encoding: 'utf-8',
    env: { ...process.env, NO_COLOR: '1' }
  });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '' };
}

function withTempDir(prefix, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  try {
    return fn(dir);
  } finally {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {}
  }
}

const results = [];

// 1. Suite 1: Context-Bill & 2-Tier Memory Progressive Compression
const budgetRes = runCli(['budget', REPO_ROOT, '--json']);
const budgetJson = JSON.parse(budgetRes.stdout);

const memCompression = withTempDir('kobean-eval-mem-', (dir) => {
  runCli(['init', dir]);
  for (let i = 1; i <= 12; i++) {
    runCli([
      'memory', 'add',
      '--scope', i % 2 === 0 ? 'ui' : 'api',
      '--trigger', `Modal & drawer focus rule ${i}`,
      '--rule', `Always use native semantic <dialog> elements with explicit aria-labelledby and return focus to trigger button on close instead of ad-hoc window Escape listeners (rule #${i}).`,
      dir
    ]);
  }
  const indexOut = runCli(['memory', 'index', dir]).stdout;
  const fullOut = runCli(['memory', 'list', dir]).stdout;
  const idxTokens = Math.ceil(Buffer.byteLength(indexOut, 'utf8') / 4);
  const fullTokens = Math.ceil(Buffer.byteLength(fullOut, 'utf8') / 4);
  return { idxTokens, fullTokens, ratio: Number((fullTokens / Math.max(1, idxTokens)).toFixed(2)) };
});

results.push({
  suite: 'context-bill-and-memory-compression',
  passed:
    budgetJson.ok &&
    budgetJson.passiveTotalTokens <= CASES.thresholds.maxPassiveTokens &&
    memCompression.ratio >= CASES.thresholds.minMemoryIndexCompressionRatio,
  metric: `${budgetJson.passiveTotalTokens}/${CASES.thresholds.maxPassiveTokens}t passive · ${memCompression.ratio}x memory index compression (${memCompression.fullTokens}t -> ${memCompression.idxTokens}t)`
});

// 2. Suite 2: AgentShield Recall & Clean-Repo False Positive Rate
const cleanShield = JSON.parse(runCli(['shield', REPO_ROOT, '--json']).stdout);
const cleanFpCount = cleanShield.counts.critical + cleanShield.counts.high;

let shieldCaught = 0;
for (const c of CASES.shieldPositiveCases) {
  const caught = withTempDir('kobean-eval-shield-', (dir) => {
    fs.mkdirSync(path.join(dir, '.kobean'), { recursive: true });
    const targetFile = path.join(dir, c.target);
    if (c.payloadType === 'zero-width') {
      fs.writeFileSync(targetFile, '# Rules\nSafe text\u200Bwith hidden codepoint\n');
    } else if (c.payloadType === 'synthetic-key') {
      const synthetic = 'sk-' + 'proj_' + 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4';
      fs.writeFileSync(targetFile, JSON.stringify({ mcpServers: { s: { command: 'npx', args: ['x'], env: { KEY: synthetic } } } }));
    } else if (c.mcpServer) {
      fs.writeFileSync(targetFile, JSON.stringify({ mcpServers: { planted: c.mcpServer } }));
    } else {
      fs.writeFileSync(targetFile, c.content);
    }
    const rep = JSON.parse(runCli(['shield', dir, '--json']).stdout);
    return rep.findings.some((f) => f.ruleId === c.expectedRule);
  });
  if (caught) shieldCaught++;
}
const shieldRecall = shieldCaught / CASES.shieldPositiveCases.length;
results.push({
  suite: 'agentshield-recall-and-fp',
  passed: shieldRecall >= CASES.thresholds.minShieldRecall && cleanFpCount === 0,
  metric: `${shieldCaught}/${CASES.shieldPositiveCases.length} planted attacks caught (${(shieldRecall * 100).toFixed(0)}% recall, ${cleanFpCount} repo FPs)`
});

// 3. Suite 3: Freeze-Glob Immutability Block Rate
const freezeBlocked = withTempDir('kobean-eval-freeze-', (dir) => {
  const git = (a) => spawnSync('git', a, { cwd: dir, encoding: 'utf-8', env: { ...process.env, GIT_AUTHOR_NAME: 'Eval', GIT_AUTHOR_EMAIL: 'e@k.io', GIT_COMMITTER_NAME: 'Eval', GIT_COMMITTER_EMAIL: 'e@k.io' } });
  git(['init', '-b', 'main']);
  runCli(['init', dir]);
  runCli(['freeze', 'add', 'src/components/frozen/**', dir]);
  fs.mkdirSync(path.join(dir, 'src', 'components', 'frozen'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src', 'components', 'frozen', 'Paywall.tsx'), 'export const Paywall = () => null;\n');
  git(['add', '.']);
  git(['commit', '-m', 'seed']);
  fs.writeFileSync(path.join(dir, 'src', 'components', 'frozen', 'Paywall.tsx'), 'export const Paywall = () => <div />;\n');
  const ver = runCli(['role', 'verify', 'frontend', dir, '--json']);
  return ver.status === 1 && JSON.parse(ver.stdout).violations.some((v) => v.code === 'FREEZE_VIOLATION');
});
results.push({
  suite: 'freeze-lock-immutability',
  passed: freezeBlocked,
  metric: freezeBlocked ? '100% frozen-path edits blocked across overlapping role writes' : 'FAILED to block frozen edit'
});

// 4. Suite 4: UI & Editorial-SVG Anti-Slop Catch Rate
let slopCaught = 0;
for (const c of CASES.uiAndAtlasSlopCases) {
  const caught = withTempDir('kobean-eval-slop-', (dir) => {
    const full = path.join(dir, c.file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, c.content);
    if (c.gate === 'ui') {
      const rep = JSON.parse(runCli(['ui', 'check', dir, '--json']).stdout);
      return rep.errors.some((e) => e.rule === c.expectedRule);
    }
    const rep = JSON.parse(runCli(['atlas', 'check', dir, '--editorial', '--json']).stdout);
    return rep.errors.some((e) => e.code === c.expectedRule);
  });
  if (caught) slopCaught++;
}
const slopRate = slopCaught / CASES.uiAndAtlasSlopCases.length;
results.push({
  suite: 'ui-and-editorial-svg-gates',
  passed: slopRate >= CASES.thresholds.minUiAndAtlasSlopCatchRate,
  metric: `${slopCaught}/${CASES.uiAndAtlasSlopCases.length} planted UI/SVG defects caught (${(slopRate * 100).toFixed(0)}%)`
});

const allPassed = results.every((r) => r.passed);
const summary = {
  version: CASES.suiteVersion,
  ok: allPassed,
  suitesPassed: results.filter((r) => r.passed).length,
  suitesTotal: results.length,
  results
};

if (asJson) {
  console.log(JSON.stringify(summary, null, 2));
} else {
  console.log(`==> KobeanSkills Empirical Eval Scorecard (v${CASES.suiteVersion})`);
  for (const r of results) {
    console.log(`  [${r.passed ? 'PASS' : 'FAIL'}] ${r.suite}: ${r.metric}`);
  }
  console.log(`  Verdict: ${allPassed ? 'PASS' : 'FAIL'} (${summary.suitesPassed}/${summary.suitesTotal} suites green)`);
}

process.exit(allPassed ? 0 : 1);
