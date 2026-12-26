import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCRIPT = path.join(REPO_ROOT, 'scripts', 'validate-security-findings.mjs');
const tmpDirs = [];

after(() => {
  for (const dir of tmpDirs) fs.rmSync(dir, { recursive: true, force: true });
});

function writeJson(data) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sec-findings-'));
  tmpDirs.push(dir);
  const file = path.join(dir, 'findings.json');
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
  return file;
}

function run(args, input) {
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: 'utf8', input });
}

const validFinding = {
  title: 'Missing ownership check on invoice export',
  severity: 'high',
  confidence: 'high',
  file: 'src/invoices/export.ts',
  line: 42,
  attacker: 'authenticated tenant user',
  path: 'GET /invoices/:id/export -> handler -> query without tenant filter',
  missing_control: 'tenant ownership check on the invoice id',
  impact: 'reads another tenant invoice data',
  fix: 'scope the query by tenant id before export',
};

test('valid findings report passes', () => {
  const file = writeJson({ findings: [validFinding], verdicts: [{ id: 'F1', verdict: 'confirmed', severity: 'high', reason: 'path read at head', evidence: 'src/invoices/export.ts:42' }] });
  const result = run(['--file', file]);
  assert.equal(result.status, 0, result.stdout + result.stderr);
  assert.match(result.stdout, /OK/);
});

test('invalid severity fails with field path', () => {
  const file = writeJson({ findings: [{ ...validFinding, severity: 'urgent' }] });
  const result = run(['--file', file]);
  assert.equal(result.status, 1);
  assert.match(result.stdout + result.stderr, /findings\[0\]\.severity/);
});

test('missing required finding field fails', () => {
  const { impact, ...rest } = validFinding;
  const file = writeJson({ findings: [rest] });
  const result = run(['--file', file]);
  assert.equal(result.status, 1);
  assert.match(result.stdout + result.stderr, /findings\[0\]\.impact/);
});

test('invalid verdict fails', () => {
  const file = writeJson({ findings: [validFinding], verdicts: [{ id: 'F1', verdict: 'maybe', severity: 'high', reason: 'x', evidence: 'a:1' }] });
  const result = run(['--file', file]);
  assert.equal(result.status, 1);
  assert.match(result.stdout + result.stderr, /verdicts\[0\]\.verdict/);
});

test('stdin input is accepted', () => {
  const result = run(['--stdin'], JSON.stringify({ findings: [validFinding] }));
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test('missing file exits 2', () => {
  const result = run(['--file', '/nonexistent/findings.json']);
  assert.equal(result.status, 2);
});

test('help exits 0', () => {
  const result = run(['--help']);
  assert.equal(result.status, 0);
});
