import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const GUARD_SRC = path.join(REPO_ROOT, 'skills/quality-constraints/scripts/floor-guard.mjs');
const tmpDirs = [];

after(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

function git(cwd, args) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`git ${args.join(' ')} failed: ${result.stderr}`);
  }
  return result.stdout;
}

function makeGitRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-guard-'));
  tmpDirs.push(root);
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.copyFileSync(GUARD_SRC, path.join(root, 'scripts/floor-guard.mjs'));
  git(root, ['init', '-q']);
  git(root, ['config', 'user.email', 'test@example.com']);
  git(root, ['config', 'user.name', 'Test']);
  fs.writeFileSync(path.join(root, 'README.md'), '# Fixture\n');
  git(root, ['add', '.']);
  git(root, ['commit', '-qm', 'init']);
  return { root, base: git(root, ['rev-parse', 'HEAD']).trim() };
}

function runGuard(root, args) {
  return spawnSync(process.execPath, ['scripts/floor-guard.mjs', ...args], {
    cwd: root,
    encoding: 'utf8',
  });
}

test('--help exits 0', () => {
  const { root } = makeGitRepo();
  const result = runGuard(root, ['--help']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: node floor-guard\.mjs/);
});

test('missing base exits 2', () => {
  const { root } = makeGitRepo();
  const result = runGuard(root, ['--base', 'no-such-ref']);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /merge base/);
});

test('bad config exits 2', () => {
  const { root } = makeGitRepo();
  fs.writeFileSync(path.join(root, 'bad.json'), '{ not json');
  const result = runGuard(root, ['--config', 'bad.json']);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /invalid JSON/);
});

test('clean diff exits 0', () => {
  const { root, base } = makeGitRepo();
  fs.writeFileSync(path.join(root, 'src.js'), 'export const value = 1;\n');
  const result = runGuard(root, ['--base', base]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /floor-guard: clean/);
});

test('diff adding a skipped test exits 1', () => {
  const { root, base } = makeGitRepo();
  fs.mkdirSync(path.join(root, 'tests'), { recursive: true });
  fs.writeFileSync(
    path.join(root, 'tests/demo.test.js'),
    "it.skip('works', () => { expect(1).toBe(1); });\n",
  );
  const result = runGuard(root, ['--base', base]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /\[test-made-easier\]/);
});
