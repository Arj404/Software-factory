#!/usr/bin/env node
// Slim repo-readiness scorecard for the Software Factory configuration pack.
//
// Zero dependencies. Runs deterministic checks over the repository:
//   - skills frontmatter and command frontmatter
//   - quality gates present (validators, eval harness, Makefile targets, CI, script tests)
//   - validators and evals currently passing
//   - learning ledger present (artifact/retros records)
//
// Usage:
//   node scripts/harness-audit.mjs [--format text|json] [--report [path]]
//                                  [--root path] [--min-score N]
//
// Exit codes: 0 = report produced, 1 = bad arguments or --min-score not met

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUBRIC_VERSION = '2026-12-26';

function loadFrontmatter(file) {
  const src = fs.readFileSync(file, 'utf8');
  const match = src.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return null;
  const data = {};
  const stack = [data];
  let blockKey = null;
  let blockIndent = 0;
  for (const line of match[1].split(/\r?\n/)) {
    if (!line.trim() || /^\s*#/.test(line)) continue;
    if (blockKey) {
      const indent = line.match(/^ */)[0].length;
      if (indent > blockIndent) {
        stack[stack.length - 1][blockKey] += (stack[stack.length - 1][blockKey] ? '\n' : '') + line.trim();
        continue;
      }
      blockKey = null;
    }
    const indent = line.match(/^ */)[0].length;
    const trimmed = line.trim();
    const kv = trimmed.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rawValue] = kv;
    let value = rawValue.trim();
    if (/^[>|][+-]?$/.test(value)) {
      const parent = indent === 0 ? data : stack[stack.length - 1];
      parent[key] = '';
      blockKey = key;
      blockIndent = indent;
      continue;
    }
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    else if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1).replace(/''/g, "'");
    if (indent === 0) {
      if (value === '') {
        data[key] = {};
        stack.length = 1;
        stack.push(data[key]);
      } else {
        data[key] = value;
        stack.length = 1;
      }
    } else if (stack.length > 1) {
      stack[stack.length - 1][key] = value;
    }
  }
  return data;
}

function walkFiles(dir, filter) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full, filter));
    else if (entry.isFile() && filter(full)) out.push(full);
  }
  return out.sort();
}

function toPosix(rel) {
  return rel.split(path.sep).join('/');
}

function runNode(rootDir, script, args = []) {
  const scriptPath = path.join(rootDir, script);
  if (!fs.existsSync(scriptPath)) {
    return { status: 1, stdout: '', stderr: `missing ${script}`, missing: true };
  }
  const result = spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: rootDir,
    encoding: 'utf8',
  });
  return {
    status: result.status,
    stdout: result.stdout || '',
    stderr: result.stderr || '',
    missing: false,
  };
}

function summarize(result, label) {
  const combined = `${result.stdout}\n${result.stderr}`;
  const lines = combined.split(/\r?\n/).filter(Boolean);
  const failLines = lines.filter((line) => line.includes('✗') || line.includes('ERROR')).map((line) => line.trim());
  if (result.status === 0) return 'PASS';
  if (result.missing) return `missing ${label}`;
  const summaryMatches = [...combined.matchAll(/(\d+) error\(s\)/g)];
  if (summaryMatches.length) {
    const count = summaryMatches[summaryMatches.length - 1][1];
    return `${count} error(s)${failLines.length ? `: ${failLines[0].slice(0, 70)}` : ''}`;
  }
  return failLines.length ? `${failLines.length} failure line(s): ${failLines[0].slice(0, 80)}` : `exit ${result.status}`;
}

function countPassed(result) {
  const match = result.stdout.match(/(\d+) skills checked — (\d+) error/);
  if (!match) return null;
  const total = Number(match[1]);
  const errors = Number(match[2]);
  return { total, errors };
}

function buildChecks(rootDir) {
  const checks = [];
  const add = (id, category, points, description, pass, detail) =>
    checks.push({ id, category, points, description, pass: Boolean(pass), detail });

  const skillsDir = path.join(rootDir, 'skills');
  const commandsDir = path.join(rootDir, 'command');
  const agentsDir = path.join(rootDir, 'agent');

  const skillDirs = fs.existsSync(skillsDir)
    ? fs.readdirSync(skillsDir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
    : [];
  const skillFiles = skillDirs
    .map((d) => path.join(skillsDir, d, 'SKILL.md'))
    .filter((f) => fs.existsSync(f));
  const commandFiles = walkFiles(commandsDir, (f) => f.endsWith('.md'));
  const agentNames = new Set(
    walkFiles(agentsDir, (f) => f.endsWith('.md')).map((f) => path.basename(f, '.md')),
  );

  // --- Structure ---
  add('skills-count', 'Structure', 1, 'At least 10 skills exist', skillDirs.length >= 10, `${skillDirs.length} skill directories`);
  add('commands-description', 'Structure', 2, 'Every command/*.md has a description', commandFiles.length > 0 && commandFiles.every((f) => {
    const fm = loadFrontmatter(f);
    return fm && typeof fm.description === 'string' && fm.description.trim();
  }), `${commandFiles.length} command files`);
  add('commands-agent', 'Structure', 2, 'Every command agent resolves to agent/<name>.md', commandFiles.every((f) => {
    const fm = loadFrontmatter(f) || {};
    return !fm.agent || agentNames.has(String(fm.agent).trim());
  }), `${agentNames.size} agents`);

  const skillsResult = runNode(rootDir, 'scripts/validate-skills.mjs');
  const skillsCounts = countPassed(skillsResult);
  add(
    'skills-frontmatter',
    'Structure',
    4,
    'All skills pass frontmatter validation',
    skillsResult.status === 0,
    skillsCounts ? `${skillsCounts.total - skillsCounts.errors}/${skillsCounts.total} skills clean` : summarize(skillsResult, 'validate-skills'),
  );

  const linksResult = runNode(rootDir, 'scripts/validate-links.mjs');
  add(
    'links-valid',
    'Structure',
    2,
    'All relative links from skills/command/agent/instructions resolve',
    linksResult.status === 0,
    linksResult.status === 0 ? 'all links resolve' : summarize(linksResult, 'validate-links'),
  );

  const linksScript = path.join(rootDir, 'scripts/validate-links.mjs');
  const promptsScanned = fs.existsSync(linksScript) && /SCAN_DIRS\s*=\s*\[[^\]]*['"]prompts['"]/.test(fs.readFileSync(linksScript, 'utf8'));
  add('prompts-validated', 'Structure', 1, 'Link validation scans prompts/', promptsScanned, promptsScanned ? 'prompts included' : 'prompts not scanned');

  // --- Quality gates ---
  const hasValidatorSkills = fs.existsSync(path.join(rootDir, 'scripts/validate-skills.mjs'));
  const hasValidatorLinks = fs.existsSync(path.join(rootDir, 'scripts/validate-links.mjs'));
  add('validators-present', 'Quality Gates', 2, 'Validator scripts are present', hasValidatorSkills && hasValidatorLinks, [hasValidatorSkills ? 'skills' : 'skills MISSING', hasValidatorLinks ? 'links' : 'links MISSING'].join(', '));

  const evalRunner = fs.existsSync(path.join(rootDir, 'scripts/evals/run-evals.mjs'));
  const evalCasesDir = path.join(rootDir, 'evals/cases');
  const evalCases = fs.existsSync(evalCasesDir) ? fs.readdirSync(evalCasesDir).filter((f) => f.endsWith('.json')) : [];
  const evalSkill = fs.existsSync(path.join(rootDir, 'skills/eval-harness/SKILL.md'));
  add('eval-harness-present', 'Quality Gates', 2, 'Eval runner, cases, and eval-harness skill are present', evalRunner && evalCases.length > 0 && evalSkill, `${evalCases.length} case files`);

  const validatorsPass = skillsResult.status === 0 && linksResult.status === 0;
  add('validators-passing', 'Quality Gates', 4, 'Both validators pass on this repo', validatorsPass, validatorsPass ? '2/2 passing' : `${skillsResult.status === 0 ? 1 : 0} skills, ${linksResult.status === 0 ? 1 : 0} links passing`);

  const evalsResult = runNode(rootDir, 'scripts/evals/run-evals.mjs');
  add(
    'evals-passing',
    'Quality Gates',
    3,
    'Deterministic evals pass on this repo',
    evalsResult.status === 0,
    evalsResult.status === 0
      ? (evalsResult.stdout.match(/trigger rank-1 rate: [^\n]+/) || ['passing'])[0]
      : summarize(evalsResult, 'run-evals'),
  );

  const ciDir = path.join(rootDir, '.github/workflows');
  const ciFiles = fs.existsSync(ciDir) ? fs.readdirSync(ciDir).filter((f) => /\.ya?ml$/.test(f)) : [];
  const ciRunsChecks = ciFiles.some((f) => {
    const text = fs.readFileSync(path.join(ciDir, f), 'utf8');
    return /make\s+validate/.test(text) && /make\s+evals/.test(text) && /make\s+test/.test(text);
  });
  add('ci-workflow', 'Quality Gates', 2, 'A CI workflow runs validate, evals, and test', ciRunsChecks, ciFiles.length ? ciFiles.join(', ') : 'no workflow files');

  const testsDir = path.join(rootDir, 'scripts/tests');
  const testFiles = fs.existsSync(testsDir) ? fs.readdirSync(testsDir).filter((f) => /\.test\.(mjs|js)$/.test(f)) : [];
  add('script-tests-present', 'Quality Gates', 2, 'Script tests exist under scripts/tests', testFiles.length > 0, `${testFiles.length} test files`);

  const retrosDir = path.join(rootDir, 'artifact/retros');
  const retroFiles = fs.existsSync(retrosDir) ? fs.readdirSync(retrosDir).filter((f) => f.endsWith('.md')) : [];
  add('retro-ledger', 'Quality Gates', 1, 'At least one retro record exists in artifact/retros', retroFiles.length > 0, `${retroFiles.length} records`);

  // --- Makefile ---
  const makefilePath = path.join(rootDir, 'Makefile');
  const makefile = fs.existsSync(makefilePath) ? fs.readFileSync(makefilePath, 'utf8') : '';
  const targets = ['validate', 'evals', 'test', 'check', 'audit', 'sync', 'sync-dry-run'];
  const missingTargets = targets.filter((target) => !new RegExp(`^${target}:`, 'm').test(makefile));
  add('makefile-targets', 'Makefile', 3, 'Makefile defines validate, evals, test, check, audit, sync, sync-dry-run', makefile.length > 0 && missingTargets.length === 0, missingTargets.length ? `missing: ${missingTargets.join(', ')}` : 'all targets present');
  const helpMissing = ['validate', 'evals', 'test', 'check', 'audit'].filter((target) => !new RegExp(`make ${target}\\b`).test(makefile));
  add('makefile-help', 'Makefile', 1, 'Help lists validate, evals, test, check, audit targets', makefile.length > 0 && helpMissing.length === 0, helpMissing.length ? `not in help: ${helpMissing.join(', ')}` : 'listed in help');

  return checks;
}

function buildReport(rootDir) {
  const checks = buildChecks(rootDir);
  const categories = {};
  for (const check of checks) {
    if (!categories[check.category]) categories[check.category] = { earned: 0, max: 0, score: 0 };
    categories[check.category].max += check.points;
    if (check.pass) categories[check.category].earned += check.points;
  }
  for (const data of Object.values(categories)) {
    data.score = data.max === 0 ? 0 : Math.round((data.earned / data.max) * 10);
  }
  const maxScore = checks.reduce((sum, c) => sum + c.points, 0);
  const overallScore = checks.filter((c) => c.pass).reduce((sum, c) => sum + c.points, 0);
  const topActions = checks
    .filter((c) => !c.pass)
    .sort((a, b) => b.points - a.points)
    .slice(0, 3)
    .map((c) => ({ id: c.id, category: c.category, points: c.points, detail: c.detail }));
  return {
    target_mode: 'repo',
    deterministic: true,
    rubric_version: RUBRIC_VERSION,
    overall_score: overallScore,
    max_score: maxScore,
    categories,
    checks: checks.map((c) => ({ ...c, path: '' })),
    top_actions: topActions,
  };
}

function printText(report, rootDir) {
  console.log(`Harness Audit (repo): ${report.overall_score}/${report.max_score}\n`);
  console.log(`Root: ${rootDir}\n`);
  for (const [category, data] of Object.entries(report.categories)) {
    console.log(`- ${category}: ${data.score}/10 (${data.earned}/${data.max} pts)`);
  }
  console.log('');
  const idWidth = Math.max(...report.checks.map((c) => c.id.length), 4);
  const descWidth = Math.max(...report.checks.map((c) => c.description.length), 10);
  console.log(`${'Check'.padEnd(idWidth)}  ${'Status'.padEnd(6)}  ${'Pts'.padEnd(3)}  ${'Description'.padEnd(descWidth)}  Detail`);
  console.log(`${'-'.repeat(idWidth)}  ${'-'.repeat(6)}  ${'-'.repeat(3)}  ${'-'.repeat(descWidth)}  ${'-'.repeat(6)}`);
  for (const check of report.checks) {
    console.log(`${check.id.padEnd(idWidth)}  ${(check.pass ? 'PASS' : 'FAIL').padEnd(6)}  ${String(check.points).padEnd(3)}  ${check.description.padEnd(descWidth)}  ${check.detail}`);
  }
  const failed = report.checks.filter((c) => !c.pass);
  console.log(`\nChecks: ${report.checks.length} total, ${failed.length} failing`);
  if (report.top_actions.length > 0) {
    console.log('\nTop actions:');
    report.top_actions.forEach((action, i) => {
      console.log(`  ${i + 1}) [${action.category}] ${action.id} — ${action.detail}`);
    });
  }
}

function parseArgs(argv) {
  const parsed = {
    root: DEFAULT_ROOT,
    format: 'text',
    reportPath: null,
    minScore: null,
    help: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') parsed.help = true;
    else if (arg === '--format') parsed.format = (argv[++i] || '').toLowerCase();
    else if (arg.startsWith('--format=')) parsed.format = arg.slice('--format='.length).toLowerCase();
    else if (arg === '--root') parsed.root = path.resolve(argv[++i] || process.cwd());
    else if (arg.startsWith('--root=')) parsed.root = path.resolve(arg.slice('--root='.length));
    else if (arg === '--report') {
      const next = argv[i + 1];
      if (next && !next.startsWith('-')) {
        parsed.reportPath = path.resolve(next);
        i++;
      } else {
        parsed.reportPath = path.join(parsed.root, 'artifact/task/harness-audit/report.json');
      }
    } else if (arg.startsWith('--report=')) {
      parsed.reportPath = path.resolve(arg.slice('--report='.length));
    } else if (arg === '--min-score') parsed.minScore = Number(argv[++i]);
    else if (arg.startsWith('--min-score=')) parsed.minScore = Number(arg.slice('--min-score='.length));
    else throw new Error(`Unknown argument: ${arg}`);
  }
  if (!['text', 'json'].includes(parsed.format)) throw new Error(`Invalid format: ${parsed.format}`);
  if (parsed.minScore !== null && !Number.isFinite(parsed.minScore)) throw new Error('--min-score requires a number');
  return parsed;
}

function main() {
  try {
    const args = parseArgs(process.argv.slice(2));
    if (args.help) {
      console.log('Usage: node scripts/harness-audit.mjs [--format text|json] [--report [path]] [--root path] [--min-score N]');
      return;
    }
    const report = buildReport(args.root);
    if (args.format === 'json') console.log(JSON.stringify(report, null, 2));
    else printText(report, args.root);

    if (args.reportPath) {
      fs.mkdirSync(path.dirname(args.reportPath), { recursive: true });
      fs.writeFileSync(args.reportPath, `${JSON.stringify({ ...report, root_dir: args.root }, null, 2)}\n`);
      if (args.format !== 'json') console.log(`\nReport written to ${toPosix(path.relative(args.root, args.reportPath))}`);
    }
    if (args.minScore !== null && report.overall_score < args.minScore) {
      console.error(`Score ${report.overall_score} is below --min-score ${args.minScore}`);
      process.exit(1);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

main();
