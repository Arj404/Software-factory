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

function listFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full));
    else out.push(full);
  }
  return out;
}

test('dry run lists directories and copies no files', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-opencode-'));
  const dest = fs.mkdtempSync(path.join(os.tmpdir(), 'sync-opencode-dest-'));
  tmpDirs.push(root, dest);
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, 'scripts/sync-opencode.sh'),
    path.join(root, 'scripts/sync-opencode.sh'),
  );
  fs.chmodSync(path.join(root, 'scripts/sync-opencode.sh'), 0o755);
  for (const dir of ['agent', 'command', 'skills', 'instructions', 'prompts']) {
    fs.mkdirSync(path.join(root, dir), { recursive: true });
    fs.writeFileSync(path.join(root, dir, 'sample.md'), '# Sample\n');
  }

  const result = spawnSync(
    path.join(root, 'scripts/sync-opencode.sh'),
    ['--dry-run'],
    {
      cwd: root,
      encoding: 'utf8',
      env: { ...process.env, OPENCODE_CONFIG_DIR: dest },
    },
  );

  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /agent\/ -> agents\//);
  assert.match(result.stdout, /Dry run complete; no files were changed/);
  assert.deepEqual(listFiles(dest), []);
});
