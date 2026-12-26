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

const skill = `---
name: demo-skill
description: Use when reviewing pull requests for code quality and standards. Not for writing documentation.
---

# Demo
`;

function makeFixture(cases) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'run-evals-'));
  tmpDirs.push(root);
  fs.mkdirSync(path.join(root, 'scripts/evals'), { recursive: true });
  fs.copyFileSync(
    path.join(REPO_ROOT, 'scripts/evals/run-evals.mjs'),
    path.join(root, 'scripts/evals/run-evals.mjs'),
  );
  fs.mkdirSync(path.join(root, 'skills/demo-skill'), { recursive: true });
  fs.writeFileSync(path.join(root, 'skills/demo-skill/SKILL.md'), skill);
  fs.mkdirSync(path.join(root, 'command'), { recursive: true });
  fs.mkdirSync(path.join(root, 'evals/cases'), { recursive: true });
  for (const [file, data] of Object.entries(cases)) {
    fs.writeFileSync(path.join(root, 'evals/cases', file), JSON.stringify(data, null, 2));
  }
  return root;
}

function runEvals(root) {
  return spawnSync(process.execPath, ['scripts/evals/run-evals.mjs'], {
    cwd: root,
    encoding: 'utf8',
  });
}

const passingCase = {
  'demo-skill.json': {
    skill_name: 'demo-skill',
    trigger: {
      positive: [
        { prompt: 'review pull request code quality', top_k: 3 },
        { prompt: 'check code standards during review', top_k: 3 },
      ],
      negative: [
        { prompt: 'deployment release pipeline' },
      ],
    },
  },
};

test('minimal skill and case pass', () => {
  const root = makeFixture(passingCase);
  const result = runEvals(root);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /PASSED/);
  assert.match(result.stdout, /checks passed — 0 error\(s\)/);
});

test('failing case exits 1', () => {
  const root = makeFixture({
    'demo-skill.json': {
      skill_name: 'demo-skill',
      trigger: {
        positive: [
          { prompt: 'zzzz qqqq', top_k: 3 },
          { prompt: 'review pull request code quality', top_k: 3 },
        ],
        negative: [
          { prompt: 'deployment release pipeline' },
        ],
      },
    },
  });
  const result = runEvals(root);
  assert.equal(result.status, 1);
  assert.match(result.stdout, /shares no vocabulary/);
  assert.match(result.stdout, /FAILED/);
});
