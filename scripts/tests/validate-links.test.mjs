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

function makeFixture(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'validate-links-'));
  tmpDirs.push(root);
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, 'scripts/validate-links.mjs'),
    path.join(root, 'scripts/validate-links.mjs'),
  );
  for (const [rel, content] of Object.entries(files)) {
    const full = path.join(root, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }
  return root;
}

function runLinkValidator(root) {
  return spawnSync(process.execPath, ['scripts/validate-links.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
}

test('valid relative link and prompts repo path pass', () => {
  const root = makeFixture({
    'skills/demo/SKILL.md': 'See [guide](references/guide.md) and `prompts/guide.md`.\n',
    'skills/demo/references/guide.md': '# Guide\n',
    'prompts/guide.md': '# Prompt\n',
  });
  const result = runLinkValidator(root);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /PASSED/);
  assert.match(result.stdout, /✓\s+skills\/demo\/SKILL\.md/);
});

test('broken relative link fails', () => {
  const root = makeFixture({
    'skills/demo/SKILL.md': 'See [missing](references/missing.md).\n',
  });
  const result = runLinkValidator(root);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /references\/missing\.md/);
  assert.match(result.stdout, /does not exist/);
});

test('broken prompts repo path reference fails', () => {
  const root = makeFixture({
    'skills/demo/SKILL.md': 'See `prompts/missing.md`.\n',
  });
  const result = runLinkValidator(root);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /prompts\/missing\.md/);
});
