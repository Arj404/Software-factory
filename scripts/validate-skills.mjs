#!/usr/bin/env node
// Validates every skills/<name>/SKILL.md in this repository.
//
// Zero dependencies. Checks:
//   - skills/<name>/SKILL.md exists for every directory under skills/
//   - YAML frontmatter is present and parses as simple key/value YAML
//   - `name` is a non-empty string and matches the skill directory name
//   - `description` is a non-empty string, contains a trigger/use sentence
//     ("Use when ...", "Use after ...", "Use whenever ...", "When ...")
//     and a negative trigger ("Not for ...")
//
// Exit codes: 0 = all clear, 1 = one or more errors

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS_DIR = path.join(ROOT, 'skills');

const TRIGGER_RE = /(?:^|[.!?]\s+)(?:use\s+(?:when|whenever|after|before|for)\b|when\b)/i;
const NEGATIVE_RE = /\bnot for\b/i;

// ---------- tiny YAML frontmatter parser (no dependencies) ----------

function unquote(raw, errors, key) {
  const value = raw.trim();
  if (value.startsWith('"')) {
    if (!value.endsWith('"') || value.length < 2) {
      errors.push(`${key}: unterminated double-quoted string`);
      return value;
    }
    return value
      .slice(1, -1)
      .replace(/\\(["\\nt])/g, (_, ch) => ({ n: '\n', t: '\t' }[ch] ?? ch));
  }
  if (value.startsWith("'")) {
    if (!value.endsWith("'") || value.length < 2) {
      errors.push(`${key}: unterminated single-quoted string`);
      return value;
    }
    return value.slice(1, -1).replace(/''/g, "'");
  }
  return value.replace(/\s+#.*$/, '').trim();
}

function parseFrontmatter(source) {
  const errors = [];
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    return { errors: ['missing YAML frontmatter block delimited by ---'], data: {} };
  }
  const lines = match[1].split(/\r?\n/);
  const data = {};
  let currentKey = null;
  let blockIndent = null;
  let blockLines = [];
  let blockStyle = null;

  const flushBlock = () => {
    if (currentKey && blockStyle) {
      data[currentKey] = blockStyle === '>'
        ? blockLines.join(' ').replace(/\s+/g, ' ').trim()
        : blockLines.join('\n').trim();
    }
    currentKey = null;
    blockIndent = null;
    blockLines = [];
    blockStyle = null;
  };

  const parseMapLines = (mapLines, prefix) => {
    // Handles one level of nested mappings (metadata:) as plain object.
    const nested = {};
    for (const rawLine of mapLines) {
      if (/^\t/.test(rawLine)) {
        errors.push(`${prefix}: tab indentation is not valid YAML`);
        continue;
      }
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const kv = trimmed.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
      if (!kv) {
        errors.push(`${prefix}: cannot parse YAML line "${trimmed}"`);
        continue;
      }
      nested[kv[1]] = unquote(kv[2], errors, `${prefix}.${kv[1]}`);
    }
    return nested;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\t/.test(line)) {
      errors.push(`line ${i + 1}: tab indentation is not valid YAML`);
      continue;
    }
    if (currentKey && blockStyle) {
      if (!line.trim()) {
        blockLines.push('');
        continue;
      }
      const indent = line.match(/^ */)[0].length;
      if (indent > 0) {
        blockLines.push(line.trim());
        continue;
      }
      flushBlock();
    }
    if (!line.trim() || /^\s*#/.test(line)) continue;

    if (/^\s+/.test(line)) {
      // Collect nested mapping lines for the current key.
      const nestedLines = [];
      let j = i;
      while (j < lines.length && (/^\s+/.test(lines[j]) || !lines[j].trim())) {
        nestedLines.push(lines[j]);
        j++;
      }
      if (currentKey) {
        data[currentKey] = parseMapLines(nestedLines, currentKey);
      } else {
        errors.push(`line ${i + 1}: unexpected indented line`);
      }
      i = j - 1;
      continue;
    }

    const kv = line.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
    if (!kv) {
      errors.push(`line ${i + 1}: cannot parse YAML line "${line.trim()}"`);
      continue;
    }
    const [, key, rest] = kv;
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      errors.push(`line ${i + 1}: duplicate key "${key}"`);
    }
    currentKey = key;
    const rawValue = rest.trim();

    if (/^[>|][+-]?$/.test(rawValue)) {
      blockStyle = rawValue[0];
      blockIndent = null;
      blockLines = [];
      continue;
    }
    if (rawValue.startsWith('[') && rawValue.endsWith(']')) {
      // Inline list: keep as array of trimmed strings.
      data[key] = rawValue
        .slice(1, -1)
        .split(',')
        .map((item) => unquote(item, errors, key))
        .filter(Boolean);
      currentKey = null;
      continue;
    }
    if (rawValue === '') {
      // Value may be a nested mapping on following lines, or empty/null.
      const next = lines.slice(i + 1).find((l) => l.trim() && !l.trim().startsWith('#'));
      if (!next || !/^\s+/.test(next)) {
        data[key] = '';
        currentKey = null;
      }
      continue;
    }
    data[key] = unquote(rawValue, errors, key);
    currentKey = null;
  }
  flushBlock();

  return { errors, data };
}

// ---------- validation ----------

function validateSkill(dirName, skillDir) {
  const file = path.join(skillDir, 'SKILL.md');
  const rel = path.relative(ROOT, file).split(path.sep).join('/');
  const errors = [];

  if (!fs.existsSync(file)) {
    return { rel, errors: ['missing SKILL.md'] };
  }
  const source = fs.readFileSync(file, 'utf8');
  const { errors: yamlErrors, data } = parseFrontmatter(source);
  errors.push(...yamlErrors);

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  if (!name) {
    errors.push('frontmatter: missing or empty `name`');
  } else if (name !== dirName) {
    errors.push(`frontmatter: name "${name}" does not match directory "${dirName}"`);
  }

  const description = typeof data.description === 'string' ? data.description.trim() : '';
  if (!description) {
    errors.push('frontmatter: missing or empty `description`');
  } else {
    if (!TRIGGER_RE.test(description)) {
      errors.push('description: missing a trigger sentence ("Use when ..." / "Use after ..." / "Use whenever ...")');
    }
    if (!NEGATIVE_RE.test(description)) {
      errors.push('description: missing a negative trigger ("Not for ...")');
    }
  }

  return { rel, errors };
}

function main() {
  if (!fs.existsSync(SKILLS_DIR)) {
    console.error(`ERROR: skills directory not found at ${SKILLS_DIR}`);
    process.exit(1);
  }

  const dirs = fs
    .readdirSync(SKILLS_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();

  console.log(`validate-skills: checking ${dirs.length} skills\n`);

  let totalErrors = 0;
  for (const dirName of dirs) {
    const { rel, errors } = validateSkill(dirName, path.join(SKILLS_DIR, dirName));
    if (errors.length === 0) {
      console.log(`  ✓  ${rel}`);
    } else {
      console.log(`  ✗  ${rel}`);
      for (const msg of errors) {
        console.log(`       ERROR: ${msg}`);
        totalErrors++;
      }
    }
  }

  const status = totalErrors > 0 ? 'FAILED' : 'PASSED';
  console.log(`\n${dirs.length} skills checked — ${totalErrors} error(s) — ${status}`);
  if (totalErrors > 0) process.exit(1);
}

main();
