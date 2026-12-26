import { test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function runAudit(args) {
  return spawnSync(process.execPath, ['scripts/harness-audit.mjs', ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
}

test('--format json prints valid JSON on the real repo', () => {
  const result = runAudit(['--format', 'json']);
  assert.equal(result.status, 0, result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(typeof report.overall_score, 'number');
  assert.ok(Array.isArray(report.checks));
  assert.ok(report.checks.length > 0);
  assert.ok(Array.isArray(report.top_actions));
});

test('--min-score 999 exits 1', () => {
  const result = runAudit(['--format', 'json', '--min-score', '999']);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /below --min-score 999/);
});

test('--help exits 0', () => {
  const result = runAudit(['--help']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /Usage: node scripts\/harness-audit\.mjs/);
});
