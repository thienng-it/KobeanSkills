const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makeTempDir, cleanupDir, runCli } = require('./helpers');

test('kobean ui check catches missing alt, outline-none without focus-visible, and AI-slop copy', () => {
  const dir = makeTempDir('kobean-ui-fail-');
  try {
    fs.mkdirSync(path.join(dir, 'src', 'components'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'components', 'Hero.tsx'),
      `export function Hero() {
        return (
          <section>
            <h1>Supercharge your workflow</h1>
            <img src="/missing-hero.png" />
            <button className="outline-none px-4 py-2">Start</button>
          </section>
        );
      }\n`
    );

    const res = runCli(['ui', 'check', dir, '--json']);
    assert.equal(res.status, 1, 'expected hard UI errors to fail exit code');
    const report = JSON.parse(res.stdout);
    const ids = report.errors.map((e) => e.rule);
    assert.ok(ids.includes('UI-A11Y-001'), `expected UI-A11Y-001 in ${ids}`);
    assert.ok(ids.includes('UI-A11Y-002'), `expected UI-A11Y-002 in ${ids}`);
    assert.ok(ids.includes('UI-SLOP-001'), `expected UI-SLOP-001 in ${ids}`);
    assert.ok(ids.includes('UI-ASSET-001'), `expected UI-ASSET-001 in ${ids}`);
  } finally {
    cleanupDir(dir);
  }
});

test('kobean ui check passes clean accessible UI and honors DESIGN.md hex allowlist', () => {
  const dir = makeTempDir('kobean-ui-pass-');
  try {
    fs.mkdirSync(path.join(dir, 'public'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'public', 'logo.svg'), '<svg></svg>');
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(
      path.join(dir, 'src', 'App.tsx'),
      `export function App() {
        return (
          <main className="bg-[#FAF9F6] text-[#111315]">
            <img src="/logo.svg" alt="Acme logo" />
            <button className="outline-none focus-visible:ring-2 px-3 py-1.5">Save</button>
          </main>
        );
      }\n`
    );
    fs.writeFileSync(
      path.join(dir, 'src', 'theme.css'),
      `.brand-banner { background: linear-gradient(90deg, #6366f1, #a855f7); }\n`
    );

    // Without DESIGN.md, neon indigo-purple gradient triggers UI-SLOP-002 warning (strict fails)
    const strictWarnRes = runCli(['ui', 'check', dir, '--strict', '--json']);
    assert.equal(strictWarnRes.status, 1);
    assert.ok(JSON.parse(strictWarnRes.stdout).warnings.some((w) => w.rule === 'UI-SLOP-002'));

    // Declaring #6366f1 in DESIGN.md allowlists the brand token
    fs.writeFileSync(path.join(dir, 'DESIGN.md'), '# Brand Design\n- Accent Primary: #6366f1\n');
    const allowlistedRes = runCli(['ui', 'check', dir, '--strict', '--json']);
    assert.equal(allowlistedRes.status, 0, allowlistedRes.stderr || allowlistedRes.stdout);
  } finally {
    cleanupDir(dir);
  }
});
