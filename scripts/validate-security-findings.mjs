#!/usr/bin/env node
// Validates a security review findings report against findings-schema.json rules.

import fs from 'node:fs';

const SEVERITIES = ['critical', 'high', 'medium', 'low', 'informational'];
const CONFIDENCES = ['high', 'medium', 'low'];
const VERDICTS = ['confirmed', 'refuted', 'unclear'];

const REQUIRED_FINDING_STRINGS = [
  'title',
  'file',
  'attacker',
  'path',
  'missing_control',
  'impact',
  'fix',
];

const REQUIRED_VERDICT_STRINGS = ['id', 'reason', 'evidence'];

const USAGE = `Usage: node scripts/validate-security-findings.mjs --file <path>
       node scripts/validate-security-findings.mjs --stdin
       node scripts/validate-security-findings.mjs - < report.json

Validates a security review findings report against the findings schema rules.
Exit codes: 0 valid, 1 violations, 2 usage/read/parse error.`;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function hasOwn(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function checkRequiredString(object, field, path, errors) {
  if (!hasOwn(object, field)) {
    errors.push(`${path}.${field}: missing required field`);
    return;
  }
  const value = object[field];
  if (typeof value !== 'string' || value.trim() === '') {
    errors.push(`${path}.${field}: expected a non-empty string`);
  }
}

function checkOptionalString(object, field, path, errors) {
  if (!hasOwn(object, field)) return;
  if (typeof object[field] !== 'string') {
    errors.push(`${path}.${field}: expected a string`);
  }
}

function checkEnum(object, field, values, path, errors) {
  if (!hasOwn(object, field)) {
    errors.push(`${path}.${field}: missing required field`);
    return;
  }
  if (!values.includes(object[field])) {
    errors.push(`${path}.${field}: expected one of ${values.join(', ')}`);
  }
}

function validateFinding(finding, index, errors) {
  const path = `findings[${index}]`;
  if (!isPlainObject(finding)) {
    errors.push(`${path}: expected an object`);
    return;
  }

  for (const field of REQUIRED_FINDING_STRINGS) {
    checkRequiredString(finding, field, path, errors);
  }
  checkEnum(finding, 'severity', SEVERITIES, path, errors);
  checkEnum(finding, 'confidence', CONFIDENCES, path, errors);

  checkOptionalString(finding, 'category', path, errors);
  checkOptionalString(finding, 'cwe', path, errors);
  checkOptionalString(finding, 'holds_if', path, errors);

  if (hasOwn(finding, 'line')) {
    const line = finding.line;
    if (!Number.isInteger(line) || line < 1) {
      errors.push(`${path}.line: expected an integer >= 1`);
    }
  }
  if (hasOwn(finding, 'tracked') && typeof finding.tracked !== 'boolean') {
    errors.push(`${path}.tracked: expected a boolean`);
  }
  if (hasOwn(finding, 'threat_model_refs')) {
    const refs = finding.threat_model_refs;
    if (!Array.isArray(refs) || refs.some((ref) => typeof ref !== 'string')) {
      errors.push(`${path}.threat_model_refs: expected an array of strings`);
    }
  }
}

function validateVerdict(verdict, index, errors) {
  const path = `verdicts[${index}]`;
  if (!isPlainObject(verdict)) {
    errors.push(`${path}: expected an object`);
    return;
  }

  for (const field of REQUIRED_VERDICT_STRINGS) {
    checkRequiredString(verdict, field, path, errors);
  }
  checkEnum(verdict, 'verdict', VERDICTS, path, errors);
  checkEnum(verdict, 'severity', SEVERITIES, path, errors);
}

function validateReport(report) {
  const errors = [];
  if (!isPlainObject(report)) {
    errors.push('root: expected an object');
    return errors;
  }

  const hasFindings = hasOwn(report, 'findings');
  const hasVerdicts = hasOwn(report, 'verdicts');
  if (!hasFindings && !hasVerdicts) {
    errors.push('root: expected a findings array and/or verdicts array');
  }

  if (hasFindings) {
    if (!Array.isArray(report.findings)) {
      errors.push('findings: expected an array');
    } else {
      report.findings.forEach((finding, index) => validateFinding(finding, index, errors));
    }
  }

  if (hasVerdicts) {
    if (!Array.isArray(report.verdicts)) {
      errors.push('verdicts: expected an array');
    } else {
      report.verdicts.forEach((verdict, index) => validateVerdict(verdict, index, errors));
    }
  }

  if (hasOwn(report, 'known')) {
    if (
      !Array.isArray(report.known) ||
      report.known.some((item) => typeof item !== 'string')
    ) {
      errors.push('known: expected an array of strings');
    }
  }
  if (hasOwn(report, 'notes') && typeof report.notes !== 'string') {
    errors.push('notes: expected a string');
  }

  return errors;
}

function failUsage(message) {
  console.error(`validate-security-findings: ${message}`);
  console.error(USAGE);
  process.exit(2);
}

function parseArgs(argv) {
  let help = false;
  let stdin = false;
  let file = null;
  let error = null;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--stdin' || arg === '-') {
      stdin = true;
    } else if (arg === '--file') {
      const next = argv[i + 1];
      if (next === undefined) {
        error = '--file requires a path';
        break;
      }
      i++;
      if (next === '-') {
        stdin = true;
      } else if (file !== null) {
        error = 'multiple --file paths supplied';
        break;
      } else {
        file = next;
      }
    } else if (arg.startsWith('--file=')) {
      const next = arg.slice('--file='.length);
      if (!next) {
        error = '--file requires a path';
        break;
      }
      if (file !== null) {
        error = 'multiple --file paths supplied';
        break;
      }
      file = next;
    } else {
      error = `unknown argument: ${arg}`;
      break;
    }
  }

  return { help, stdin, file, error };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    process.exit(0);
  }
  if (options.error) {
    failUsage(options.error);
  }
  if (options.stdin && options.file !== null) {
    failUsage('specify either --file <path> or stdin, not both');
  }
  if (!options.stdin && options.file === null) {
    failUsage('missing --file <path> (or --stdin / -)');
  }

  const source = options.stdin ? 'stdin' : options.file;
  let text;
  try {
    text = options.stdin ? fs.readFileSync(0, 'utf8') : fs.readFileSync(options.file, 'utf8');
  } catch (err) {
    console.error(`validate-security-findings: cannot read ${source}: ${err.message}`);
    process.exit(2);
  }

  let report;
  try {
    report = JSON.parse(text);
  } catch (err) {
    console.error(`validate-security-findings: invalid JSON in ${source}: ${err.message}`);
    process.exit(2);
  }

  const errors = validateReport(report);
  if (errors.length > 0) {
    for (const error of errors) {
      console.log(error);
    }
    process.exit(1);
  }

  const findings = Array.isArray(report.findings) ? report.findings.length : 0;
  const verdicts = Array.isArray(report.verdicts) ? report.verdicts.length : 0;
  console.log(
    `validate-security-findings: OK (${findings} finding(s), ${verdicts} verdict(s))`,
  );
}

main();
