const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { execFile } = require('child_process');
const { promisify } = require('util');
const path = require('path');
const { REPO_ROOT } = require('./helpers');

const execFileAsync = promisify(execFile);

test('kobean doctor --local --json detects running Ollama and LM Studio endpoints cleanly', async () => {
  const ollamaServer = http.createServer((req, res) => {
    if (req.url === '/api/tags') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(JSON.stringify({ models: [{ name: 'qwen2.5-coder:32b' }, { name: 'devstral:24b' }] }));
      return;
    }
    res.writeHead(404, { Connection: 'close' });
    res.end();
  });

  const lmServer = http.createServer((req, res) => {
    if (req.url === '/v1/models') {
      res.writeHead(200, { 'Content-Type': 'application/json', Connection: 'close' });
      res.end(JSON.stringify({ data: [{ id: 'qwen3-coder-30b' }] }));
      return;
    }
    res.writeHead(404, { Connection: 'close' });
    res.end();
  });

  await new Promise((resolve) => ollamaServer.listen(0, '127.0.0.1', resolve));
  await new Promise((resolve) => lmServer.listen(0, '127.0.0.1', resolve));

  try {
    const oPort = ollamaServer.address().port;
    const lPort = lmServer.address().port;
    const { stdout } = await execFileAsync(process.execPath, [path.join(REPO_ROOT, 'bin', 'kobean.js'), 'doctor', '--local', '--json'], {
      cwd: REPO_ROOT,
      env: {
        ...process.env,
        OLLAMA_HOST: `http://127.0.0.1:${oPort}`,
        LMSTUDIO_URL: `http://127.0.0.1:${lPort}`
      }
    });
    const data = JSON.parse(stdout);
    assert.equal(data.ollama.running, true);
    assert.deepEqual(data.ollama.models, ['qwen2.5-coder:32b', 'devstral:24b']);
    assert.equal(data.lmStudio.running, true);
    assert.deepEqual(data.lmStudio.models, ['qwen3-coder-30b']);
    assert.equal(data.guide, 'docs/local-models.md');
  } finally {
    ollamaServer.close();
    lmServer.close();
  }
});
