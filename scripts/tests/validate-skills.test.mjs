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

function makeFixture(skills) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'validate-skills-'));
  tmpDirs.push(root);
  fs.mkdirSync(path.join(root, 'scripts'), { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, 'scripts/validate-skills.mjs'),
    path.join(root, 'scripts/validate-skills.mjs'),
  );
  for (const [name, content] of Object.entries(skills)) {
    const dir = path.join(root, 'skills', name);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'SKILL.md'), content);
  }
  return root;
}

function runSkillValidator(root) {
  return spawnSync(process.execPath, ['scripts/validate-skills.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
}

const validSkill = `---
name: demo-skill
description: Use when reviewing pull requests for standards. Not for deployment work.
---

# Demo
`;

test('valid skill passes', () => {
  const root = makeFixture({ 'demo-skill': validSkill });
  const result = runSkillValidator(root);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /PASSED/);
  assert.match(result.stdout, /✓\s+skills\/demo-skill\/SKILL\.md/);
});

test('missing description fails', () => {
  const root = makeFixture({
    'demo-skill': `---\nname: demo-skill\n---\n\n# Demo\n`,
  });
  const result = runSkillValidator(root);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /missing or empty `description`/);
});

test('mismatched name fails', () => {
  const root = makeFixture({
    'demo-skill': `---\nname: other-skill\ndescription: Use when reviewing code. Not for deployment work.\n---\n`,
  });
  const result = runSkillValidator(root);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /does not match directory "demo-skill"/);
});

test('missing negative trigger fails', () => {
  const root = makeFixture({
    'demo-skill': `---\nname: demo-skill\ndescription: Use when reviewing code for standards.\n---\n`,
  });
  const result = runSkillValidator(root);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /negative trigger/);
});
