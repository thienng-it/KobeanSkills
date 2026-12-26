const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const CLI_BIN = path.join(REPO_ROOT, 'bin', 'kobean.js');
const TEST_KOBEAN_HOME = fs.mkdtempSync(path.join(os.tmpdir(), 'kobean-test-home-'));
process.on('exit', () => {
  try { fs.rmSync(TEST_KOBEAN_HOME, { recursive: true, force: true }); } catch {}
});

function makeTempDir(prefix = 'kobean-test-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function cleanupDir(dir) {
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch {}
}

function runCli(args, cwd = REPO_ROOT) {
  const res = spawnSync(process.execPath, [CLI_BIN, ...args], {
    cwd,
    encoding: 'utf-8',
    env: { ...process.env, NO_COLOR: '1', KOBEAN_HOME: process.env.KOBEAN_HOME || TEST_KOBEAN_HOME }
  });
  return {
    status: res.status,
    stdout: res.stdout || '',
    stderr: res.stderr || ''
  };
}

function initGitRepo(dir) {
  const git = (cmdArgs) =>
    spawnSync('git', cmdArgs, {
      cwd: dir,
      encoding: 'utf-8',
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: 'Test Bot',
        GIT_AUTHOR_EMAIL: 'test@kobean.local',
        GIT_COMMITTER_NAME: 'Test Bot',
        GIT_COMMITTER_EMAIL: 'test@kobean.local'
      }
    });
  git(['init', '-b', 'main']);
  git(['config', 'user.name', 'Test Bot']);
  git(['config', 'user.email', 'test@kobean.local']);
  return git;
}

module.exports = {
  REPO_ROOT,
  CLI_BIN,
  makeTempDir,
  cleanupDir,
  runCli,
  initGitRepo
};
