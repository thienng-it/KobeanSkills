const test = require('node:test');
const assert = require('node:assert/strict');
const { makeTempDir, cleanupDir, runCli } = require('./helpers');

test('kobean memory manages add, deduplication, scoped list, 30-entry cap, and compact', () => {
  const dir = makeTempDir('kobean-memory-');
  try {
    assert.equal(runCli(['init', dir]).status, 0);

    // Add UI and DB rules
    const add1 = runCli([
      'memory', 'add',
      '--scope', 'ui',
      '--trigger', 'Modals',
      '--rule', 'Use native <dialog> instead of manual Escape listeners.',
      '--source', 'kb-debug:modal-esc',
      dir
    ]);
    assert.equal(add1.status, 0, add1.stderr || add1.stdout);

    // Duplicate scope+trigger increments hits instead of creating a 2nd entry
    const addDup = runCli([
      'memory', 'add',
      '--scope', 'ui',
      '--trigger', 'Modals',
      '--rule', 'Use native <dialog> instead of manual Escape listeners.',
      dir
    ]);
    assert.equal(addDup.status, 0);

    const addDb = runCli([
      'memory', 'add',
      '--scope', 'db',
      '--trigger', 'Migrations',
      '--rule', 'Always add concurrent index on foreign keys.',
      dir
    ]);
    assert.equal(addDb.status, 0);

    // Scoped list for 'ui' excludes 'db'
    const listUi = runCli(['memory', 'list', '--scope', 'ui', dir, '--json']);
    assert.equal(listUi.status, 0, listUi.stderr || listUi.stdout);
    const uiEntries = JSON.parse(listUi.stdout).entries;
    assert.equal(uiEntries.length, 1);
    assert.equal(uiEntries[0].scope, 'ui');
    assert.equal(uiEntries[0].hits, 2);

    // Fill to 30 entries and verify 31st is rejected until compacted
    for (let i = 3; i <= 30; i++) {
      const r = runCli([
        'memory', 'add',
        '--scope', 'global',
        '--trigger', `Trigger ${i}`,
        '--rule', `Rule number ${i} stays short.`,
        dir
      ]);
      assert.equal(r.status, 0, r.stderr || r.stdout);
    }

    const overflow = runCli([
      'memory', 'add',
      '--scope', 'global',
      '--trigger', 'Trigger 31',
      '--rule', 'Should fail cap.',
      dir
    ]);
    assert.equal(overflow.status, 1);
    assert.match(overflow.stderr + overflow.stdout, /compact/i);

    const compactRes = runCli(['memory', 'compact', dir, '--json']);
    assert.equal(compactRes.status, 0, compactRes.stderr || compactRes.stdout);
  } finally {
    cleanupDir(dir);
  }
});

test('kobean mcp marketplace includes Design & UI connectors (figma-context, agentation, shadcn, 21st-dev)', () => {
  const res = runCli(['mcp', 'marketplace', 'design']);
  assert.equal(res.status, 0, res.stderr || res.stdout);
  for (const name of ['figma-context', 'agentation', 'shadcn', '21st-dev']) {
    assert.ok(res.stdout.includes(name), `expected ${name} in Design & UI marketplace`);
  }
});
