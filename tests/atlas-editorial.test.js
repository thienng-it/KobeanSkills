const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { makeTempDir, cleanupDir, runCli, initGitRepo } = require('./helpers');

test('kobean atlas check validates diagnose manifest citations and catches SVG missing viewBox, clipping, drop-shadows, and overlapping text', () => {
  const dir = makeTempDir('kobean-atlas-svg-');
  try {
    const git = initGitRepo(dir);
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'auth.ts'), 'export function login() {\n  return true;\n}\n');
    git(['add', '.']);
    git(['commit', '-m', 'seed src']);
    const headSha = git(['rev-parse', 'HEAD']).stdout.trim();

    const atlasDir = path.join(dir, 'docs', 'atlas');
    fs.mkdirSync(atlasDir, { recursive: true });

    // 1. Valid diagnose manifest + clean 4px-grid editorial SVG passes
    fs.writeFileSync(
      path.join(atlasDir, 'atlas.json'),
      JSON.stringify({
        version: 2,
        headSha,
        mode: 'diagnose',
        style: 'editorial-svg',
        diagnostics: [
          {
            id: 'DIAG-001',
            kind: 'cycle',
            severity: 'HIGH',
            summary: 'Sample diagnostic pointing to valid lines',
            sources: [{ path: 'src/auth.ts', line: 1, end_line: 3 }]
          }
        ]
      }, null, 2)
    );
    fs.writeFileSync(
      path.join(atlasDir, 'clean.html'),
      `<!doctype html><html><body>
        <svg viewBox="0 0 640 240" width="640" height="240">
          <rect x="24" y="24" width="180" height="56" stroke="#111" stroke-width="1" fill="none" />
          <text x="40" y="56">Auth Gateway</text>
          <rect x="280" y="24" width="180" height="56" stroke="#d97706" stroke-width="1" fill="none" />
          <text x="296" y="56">Session Store</text>
        </svg>
      </body></html>`
    );

    const cleanRes = runCli(['atlas', 'check', dir, '--editorial', '--json']);
    assert.equal(cleanRes.status, 0, cleanRes.stderr || cleanRes.stdout);
    assert.equal(JSON.parse(cleanRes.stdout).errors.length, 0);

    // 2. Broken SVG with missing viewBox, out-of-bounds rect, drop-shadow, and colliding text labels fails
    fs.writeFileSync(
      path.join(atlasDir, 'slop.html'),
      `<!doctype html><html><body>
        <svg width="400" height="200"><rect x="10" y="10" width="50" height="40" /></svg>
        <svg viewBox="0 0 400 200">
          <defs><filter id="s"><feDropShadow dx="2" dy="2" stdDeviation="3" /></filter></defs>
          <rect x="340" y="20" width="120" height="60" filter="url(#s)" />
          <text x="80" y="100">OrderService</text>
          <text x="92" y="102">PaymentEngine</text>
        </svg>
      </body></html>`
    );

    const badRes = runCli(['atlas', 'check', dir, '--editorial', '--json']);
    assert.equal(badRes.status, 1);
    const badCodes = new Set(JSON.parse(badRes.stdout).errors.map((e) => e.code));
    assert.ok(badCodes.has('ATLAS-SVG-001'), 'Expected ATLAS-SVG-001 missing viewBox');
    assert.ok(badCodes.has('ATLAS-SVG-002'), 'Expected ATLAS-SVG-002 out-of-bounds clipping');
    assert.ok(badCodes.has('ATLAS-SVG-003'), 'Expected ATLAS-SVG-003 drop-shadow ban in editorial mode');
    assert.ok(badCodes.has('ATLAS-SVG-004'), 'Expected ATLAS-SVG-004 overlapping text labels');
  } finally {
    cleanupDir(dir);
  }
});
