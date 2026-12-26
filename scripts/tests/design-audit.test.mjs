import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const tmpDirs = [];

after(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

function makeFixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'design-audit-'));
  tmpDirs.push(root);
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, 'scripts/design-audit.mjs'),
    path.join(root, 'scripts/design-audit.mjs'),
  );
  return root;
}

function runDesignAudit(root, args) {
  return spawnSync(process.execPath, ['scripts/design-audit.mjs', ...args], {
    cwd: root,
    encoding: 'utf8',
  });
}

test('--help exits 0', () => {
  const root = makeFixture();
  const result = runDesignAudit(root, ['--help']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: node scripts\/design-audit\.mjs/);
});

test('missing target exits 1 with usage', () => {
  const root = makeFixture();
  const result = runDesignAudit(root, []);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Provide a URL/);
  assert.match(result.stderr, /Usage: node scripts\/design-audit\.mjs/);
});
