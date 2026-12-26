#!/usr/bin/env node
/**
 * floor-guard.mjs — diff-scoped enforcement of the quality floor in docs/constraints.md.
 *
 * Standalone Node ESM with no npm dependencies.
 *
 * Exit codes:
 *   0  clean
 *   1  at least one floor violation (block the change)
 *   2  could not evaluate (never read as 0)
 *
 * Reports a rule name and a file:line location only — never the matched text,
 * because a suppressed or TODO line may hold a secret value.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const USAGE = `Usage: node floor-guard.mjs [--base <ref>] [--config <path>]

Diff-scoped quality floor guard. Checks changed lines between the merge base of
<ref> and the working tree (including staged and untracked files) for moves that
lower the bar: weakened constraints, skipped or deleted tests, silenced checkers,
unfinished work, new exceptions, and secrets.

Options:
  --base <ref>     Git ref to diff against (default: origin/main, or "base" from config)
  --config <path>  Rules config, default docs/constraints.json when present
  -h, --help       Show this message

Exit codes: 0 clean, 1 floor violation(s), 2 could not evaluate.`;

const DEFAULTS = {
  constraintsFile: 'docs/constraints.md',
  base: 'origin/main',
  ignoreFile: '.constraintsignore',
  ignore: [],
  testFilePattern: '\\.(test|spec)\\.|_test\\.|(^|/)tests?/',
  exceptionPattern: '^\\|\\s*[A-Z]+\\d+\\s*\\|',
  rules: {
    'silenced-checker': [
      '@ts-ignore',
      '@ts-nocheck',
      '@ts-expect-error',
      'eslint-disable',
      'oxlint-disable',
      'biome-ignore',
      'prettier-ignore',
      '#\\s*noqa',
      '#\\s*type:\\s*ignore',
      '#\\s*pyright:\\s*ignore',
      'istanbul ignore',
      'v8 ignore',
      'c8 ignore',
      'nosemgrep',
      'gitleaks:allow',
      'Stryker disable',
      'NOSONAR',
    ],
    'unfinished-work': [
      'throw new (Error|NotImplemented).*[Nn]ot implemented',
      'NotImplementedError',
      'unimplemented!\\(',
      'todo!\\(',
      'catch\\s*\\(\\w*\\)\\s*\\{\\s*\\}',
      'catch\\s*\\{\\s*\\}',
      '\\bTODO\\b',
      '\\bFIXME\\b',
      '\\bpass\\s*#\\s*stub\\b',
    ],
    'test-made-easier': [
      '\\.(skip|todo)\\b',
      '\\bxit\\(',
      '\\bxdescribe\\(',
      '@pytest\\.mark\\.skip',
      '@pytest\\.mark\\.xfail',
      't\\.Skip\\(',
      '@unittest\\.skip',
      '#\\[ignore\\]',
    ],
    'secret-in-source': [
      '-----BEGIN [A-Z ]*PRIVATE KEY-----',
      '\\bAKIA[0-9A-Z]{16}\\b',
      '\\bsk-[A-Za-z0-9_-]{20,}\\b',
      '\\bghp_[A-Za-z0-9]{20,}\\b',
    ],
  },
};

const CONFIG_KEYS = new Set([
  'constraintsFile',
  'base',
  'ignoreFile',
  'ignore',
  'testFilePattern',
  'exceptionPattern',
  'rules',
]);
const RULE_NAMES = Object.keys(DEFAULTS.rules);

class GuardError extends Error {}

const bail = (msg) => {
  throw new GuardError(msg);
};

/** Run git and return stdout, or null when the command failed. */
const git = (args, { diffExit = false } = {}) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch (error) {
    // `git diff --no-index` exits 1 whenever the two sides differ, which is the
    // normal case for a new file, so keep that output. Anything else is null,
    // and null never reads as clean.
    if (diffExit && error.status === 1 && typeof error.stdout === 'string') {
      return error.stdout;
    }
    return null;
  }
};

const ensureString = (value, label, { allowEmpty = false } = {}) => {
  if (typeof value !== 'string' || (!allowEmpty && value.length === 0)) {
    bail(`${label} must be a non-empty string`);
  }
  return value;
};

const normalizeRepoPath = (value, label) => {
  ensureString(value, label);
  if (isAbsolute(value) || value.startsWith('../') || value.includes('\\')) {
    bail(`${label} must be a repo-relative POSIX path`);
  }
  return value.replace(/^\.\//, '');
};

const compileRegex = (source, label) => {
  if (typeof source !== 'string' || source.length === 0) {
    bail(`${label} must be a non-empty regex string`);
  }
  try {
    return new RegExp(source);
  } catch {
    bail(`invalid regex in ${label}`);
  }
};

const globToRegExp = (glob, label) => {
  let out = '^';
  for (let i = 0; i < glob.length; i++) {
    const ch = glob[i];
    if (ch === '*') {
      if (glob[i + 1] === '*') {
        if (glob[i + 2] === '/') {
          out += '(?:.*/)?';
          i += 2;
        } else {
          out += '.*';
          i += 1;
        }
      } else {
        out += '[^/]*';
      }
    } else if (ch === '?') {
      out += '[^/]';
    } else {
      out += ch.replace(/[.+^${}()|[\]\\]/g, '\\$&');
    }
  }
  out += '$';
  try {
    return new RegExp(out);
  } catch {
    bail(`invalid ignore glob in ${label}`);
  }
};

const parseArgs = (argv) => {
  let base = null;
  let config = null;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') return { help: true };
    if (arg === '--base') {
      const value = argv[++i];
      if (!value) bail('--base requires a git ref');
      base = value;
    } else if (arg === '--config') {
      const value = argv[++i];
      if (!value) bail('--config requires a path');
      config = value;
    } else {
      bail(`unknown argument "${arg}" (try --help)`);
    }
  }
  return { help: false, base, config };
};

const repoRelative = (top, filePath) => {
  const rel = relative(top, filePath);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) return null;
  return rel.split(sep).join('/');
};

const loadConfig = (top, invocationCwd, configArg) => {
  const explicit = configArg !== null;
  const configPath = explicit
    ? resolve(invocationCwd, configArg)
    : resolve(top, 'docs/constraints.json');
  const label = explicit ? configPath : 'docs/constraints.json';
  let raw = {};

  const exemptFiles = new Set();
  const configRel = repoRelative(top, configPath);
  if (configRel) exemptFiles.add(configRel);
  const scriptRel = repoRelative(top, fileURLToPath(import.meta.url));
  if (scriptRel) exemptFiles.add(scriptRel);

  if (explicit || existsSync(configPath)) {
    if (!existsSync(configPath)) bail(`config not found: ${configPath}`);
    let text;
    try {
      text = readFileSync(configPath, 'utf8');
    } catch {
      bail(`could not read config ${label}`);
    }
    try {
      raw = JSON.parse(text);
    } catch {
      bail(`could not parse config ${label}: invalid JSON`);
    }
    if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
      bail(`config ${label} must be a JSON object`);
    }
    for (const key of Object.keys(raw)) {
      if (!CONFIG_KEYS.has(key)) bail(`unknown config key "${key}" in ${label}`);
    }
  }

  const constraintsFile = normalizeRepoPath(
    raw.constraintsFile ?? DEFAULTS.constraintsFile,
    'constraintsFile',
  );
  const ignoreFile = normalizeRepoPath(
    raw.ignoreFile ?? DEFAULTS.ignoreFile,
    'ignoreFile',
  );
  const base = ensureString(raw.base ?? DEFAULTS.base, 'base');
  const testFilePattern = compileRegex(
    raw.testFilePattern ?? DEFAULTS.testFilePattern,
    'testFilePattern',
  );
  const exceptionPattern = compileRegex(
    raw.exceptionPattern ?? DEFAULTS.exceptionPattern,
    'exceptionPattern',
  );

  const ignoreStrings = [];
  if (raw.ignore !== undefined) {
    if (!Array.isArray(raw.ignore)) bail('ignore must be an array of glob strings');
    raw.ignore.forEach((entry, i) =>
      ignoreStrings.push(ensureString(entry, `ignore[${i}]`)),
    );
  }

  const ignoreFileExplicit = raw.ignoreFile !== undefined;
  const ignorePath = resolve(top, ignoreFile);
  if (existsSync(ignorePath)) {
    let ignoreText;
    try {
      ignoreText = readFileSync(ignorePath, 'utf8');
    } catch {
      bail(`could not read ignore file ${ignoreFile}`);
    }
    for (const line of ignoreText.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      ignoreStrings.push(trimmed);
    }
  } else if (ignoreFileExplicit) {
    bail(`ignore file not found: ${ignoreFile}`);
  }
  const ignorePatterns = ignoreStrings.map((glob, i) =>
    globToRegExp(glob, `ignore pattern ${i + 1} "${glob}"`),
  );

  let rawRules = {};
  if (raw.rules !== undefined) {
    if (raw.rules === null || typeof raw.rules !== 'object' || Array.isArray(raw.rules)) {
      bail('rules must be an object mapping rule names to regex arrays');
    }
    for (const key of Object.keys(raw.rules)) {
      if (!RULE_NAMES.includes(key)) bail(`unknown rule name "${key}" in rules`);
    }
    rawRules = raw.rules;
  }

  const rules = {};
  for (const name of RULE_NAMES) {
    const list = rawRules[name] ?? DEFAULTS.rules[name];
    if (!Array.isArray(list)) bail(`rules.${name} must be an array of regex strings`);
    rules[name] = list.map((pattern, i) =>
      compileRegex(pattern, `rules.${name}[${i}]`),
    );
  }

  return {
    constraintsFile,
    base,
    ignorePatterns,
    exemptFiles,
    testFilePattern,
    exceptionPattern,
    rules,
  };
};

const parseDiff = (diff) => {
  const added = [];
  const removed = [];
  const deleted = [];
  const pathOf = (s) => s.replace(/^[ab]\//, '').replace(/\t$/, '');
  let file = '';
  let oldFile = '';
  let inHeader = false;
  let oldLine = 0;
  let newLine = 0;

  for (const line of diff.split('\n')) {
    if (line.startsWith('diff ')) {
      inHeader = true;
    } else if (line.startsWith('@@')) {
      inHeader = false;
      const match = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(line);
      if (match) {
        oldLine = Number(match[1]);
        newLine = Number(match[2]);
      }
    } else if (inHeader) {
      if (line.startsWith('--- ')) {
        oldFile = pathOf(line.slice(4));
      } else if (line.startsWith('+++ ')) {
        const newFile = pathOf(line.slice(4));
        file = newFile === '/dev/null' ? oldFile : newFile;
        if (newFile === '/dev/null') deleted.push(file);
      }
    } else if (line.startsWith('+')) {
      added.push({ file, line: newLine++, text: line.slice(1) });
    } else if (line.startsWith('-')) {
      removed.push({
        file,
        oldPath: oldFile,
        line: oldLine++,
        text: line.slice(1),
      });
    } else if (line.startsWith(' ')) {
      oldLine++;
      newLine++;
    }
  }
  return { added, removed, deleted };
};

const THRESHOLD_HELPERS = {
  MIN_BEFORE: /(>=|>|≥|at least|minimum|\bmin\b|no less than|not fall|not drop)\s*$/,
  MAX_BEFORE: /(<=|<|≤|at most|maximum|\bmax\b|no more than|under|below|not grow|not exceed)\s*$/,
  MIN_AFTER: /^\s*\S*\s*(?:\|\s*)?(or more|or higher|must not fall|must not drop)/,
  MAX_AFTER: /^\s*\S*\s*(?:\|\s*)?(or less|or lower|must not grow|must not exceed)/,
};

const thresholdsOf = (text) => {
  const out = [];
  const re = /\d+(?:\.\d+)?/g;
  let match;
  while ((match = re.exec(text))) {
    const before = text
      .slice(Math.max(0, match.index - 24), match.index)
      .toLowerCase();
    const after = text
      .slice(match.index + match[0].length, match.index + match[0].length + 40)
      .toLowerCase();
    const dir =
      THRESHOLD_HELPERS.MIN_BEFORE.test(before) ||
      THRESHOLD_HELPERS.MIN_AFTER.test(after)
        ? 'min'
        : THRESHOLD_HELPERS.MAX_BEFORE.test(before) ||
            THRESHOLD_HELPERS.MAX_AFTER.test(after)
          ? 'max'
          : null;
    out.push({ n: Number(match[0]), dir });
  }
  return out;
};

const evaluate = (config, base) => {
  const mergeBase = git(['merge-base', base, 'HEAD'])?.trim();
  if (!mergeBase) bail(`no merge base against ${base} (pass --base <ref>)`);

  const tracked = git([
    '-c',
    'core.quotePath=false',
    'diff',
    '--no-ext-diff',
    '--no-textconv',
    '--unified=0',
    mergeBase,
    '--',
  ]);
  if (tracked === null) bail(`could not diff against ${mergeBase}`);

  const untrackedFiles = git([
    '-c',
    'core.quotePath=false',
    'ls-files',
    '-z',
    '--others',
    '--exclude-standard',
  ]);
  if (untrackedFiles === null) bail('could not list untracked files');
  const untracked = untrackedFiles
    .split('\0')
    .filter(Boolean)
    .map((file) => {
      const diff = git(
        [
          '-c',
          'core.quotePath=false',
          'diff',
          '--no-index',
          '--no-ext-diff',
          '--unified=0',
          '--',
          '/dev/null',
          file,
        ],
        { diffExit: true },
      );
      if (diff === null) bail(`could not diff untracked file ${file}`);
      return diff;
    })
    .join('\n');

  const { added, removed, deleted } = parseDiff(`${tracked}\n${untracked}`);
  const findings = [];
  const seen = new Set();
  const flag = (rule, where) => {
    const key = `${rule}\0${where}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push({ rule, where });
  };

  const isIgnored = (file) =>
    config.exemptFiles.has(file) ||
    config.ignorePatterns.some((re) => re.test(file));
  const isTest = (file) => config.testFilePattern.test(file);
  const isConstraints = (file) => file === config.constraintsFile;
  const at = (l) => `${l.file}:${l.line}`;
  const atBase = (l) => `${l.oldPath}:${l.line} (removed)`;

  const lineRules = ['silenced-checker', 'unfinished-work', 'secret-in-source'];
  for (const l of added) {
    if (isIgnored(l.file)) continue;
    for (const name of lineRules) {
      if (config.rules[name].some((re) => re.test(l.text))) flag(name, at(l));
    }
    if (
      isTest(l.file) &&
      config.rules['test-made-easier'].some((re) => re.test(l.text))
    ) {
      flag('test-made-easier', at(l));
    }
    if (isConstraints(l.file) && config.exceptionPattern.test(l.text.trim())) {
      flag('new-exception', at(l));
    }
  }

  for (const file of deleted) {
    if (isTest(file) && !isIgnored(file)) {
      flag('test-deleted', `${file} (file deleted)`);
    }
  }

  for (const l of removed) {
    if (isIgnored(l.file)) continue;
    if (
      isTest(l.file) &&
      !deleted.includes(l.file) &&
      /\b(expect|assert|should)\b/.test(l.text)
    ) {
      flag('assertion-removed', atBase(l));
    }
  }

  const ruleKey = (text) => {
    const trimmed = text.trim();
    if (trimmed.startsWith('|')) {
      if (config.exceptionPattern.test(trimmed)) return null;
      const first = trimmed
        .split('|')
        .map((cell) => cell.trim())
        .find((cell) => cell.length > 0);
      if (!first || /^[-: ]+$/.test(first)) return null;
      return first;
    }
    if (/^[-*] /.test(trimmed)) return trimmed.slice(2).split(':')[0].trim() || null;
    return null;
  };

  const removedRules = removed.filter(
    (l) =>
      !isIgnored(l.file) &&
      isConstraints(l.file) &&
      ruleKey(l.text) !== null,
  );
  const addedRules = added.filter(
    (l) =>
      !isIgnored(l.file) &&
      isConstraints(l.file) &&
      ruleKey(l.text) !== null,
  );

  for (const r of removedRules) {
    const key = ruleKey(r.text);
    const a = addedRules.find((x) => ruleKey(x.text) === key);
    if (!a) {
      flag('rule-removed', atBase(r));
      continue;
    }
    const before = thresholdsOf(r.text);
    const after = thresholdsOf(a.text);
    let verdict = null;
    for (const dir of ['min', 'max', null]) {
      if (verdict) break;
      const was = before.filter((x) => x.dir === dir);
      const now = after.filter((x) => x.dir === dir);
      for (let i = 0; i < was.length; i++) {
        const b = was[i];
        const n = now[i];
        if (!n) {
          verdict = 'threshold-removed';
          break;
        }
        if (n.n === b.n) continue;
        if (dir === 'min' ? n.n < b.n : dir === 'max' ? n.n > b.n : true) {
          verdict = dir ? 'threshold-loosened' : 'threshold-changed';
          break;
        }
      }
    }
    if (verdict) flag(verdict, `${atBase(r)} -> ${at(a)}`);
  }

  return findings;
};

const printFindings = (findings) => {
  console.error(`floor-guard: ${findings.length} floor violation(s):`);
  for (const finding of findings) {
    console.error(`  [${finding.rule}] ${finding.where}`);
  }
  if (findings.some((f) => f.rule === 'rule-removed')) {
    console.error(
      '\nA rule-removed finding can also mean the rule\'s label changed: rename a rule in one commit and change its thresholds in another.',
    );
  }
  if (findings.some((f) => f.rule === 'threshold-removed')) {
    console.error(
      '\nA threshold-removed finding can also mean a number gained or lost its direction words (">= 80%" becoming "80%", or the reverse): compare the two lines before assuming a threshold was deleted.',
    );
  }
  console.error(
    '\nEach is a move that lowers the bar. Fix the code, or make the exception explicit and reviewed in the constraints file.',
  );
};

const main = () => {
  let parsed;
  try {
    parsed = parseArgs(process.argv.slice(2));
  } catch (error) {
    if (error instanceof GuardError) {
      console.error(`floor-guard: ${error.message}`);
      console.error(USAGE);
      return 2;
    }
    throw error;
  }
  if (parsed.help) {
    console.log(USAGE);
    return 0;
  }

  try {
    const invocationCwd = process.cwd();
    const top = git(['rev-parse', '--show-toplevel'])?.trim();
    if (!top) bail('not inside a git work tree');
    process.chdir(top);

    const config = loadConfig(top, invocationCwd, parsed.config);
    const base = parsed.base ?? config.base;
    const findings = evaluate(config, base);

    if (findings.length === 0) {
      console.log('floor-guard: clean');
      return 0;
    }
    printFindings(findings);
    return 1;
  } catch (error) {
    if (error instanceof GuardError) {
      console.error(`floor-guard: ${error.message}`);
      return 2;
    }
    const message = error instanceof Error ? error.message : String(error);
    console.error(`floor-guard: could not evaluate: ${message}`);
    return 2;
  }
};

process.exitCode = main();
