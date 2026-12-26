#!/usr/bin/env node
// Validates relative file references from skills/, command/, agent/, instructions/.
//
// Zero dependencies. Checks:
//   - Markdown links/images [text](relative/path.md) resolve from the file's dir
//   - Backtick-quoted repo-relative paths under skills/, command/, agent/,
//     instructions/, prompts/ ending in .md resolve from the repository root
//
// Skips fenced code blocks, external URLs, anchors, and placeholder paths.
//
// Exit codes: 0 = all clear, 1 = one or more broken references

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCAN_DIRS = ['skills', 'command', 'agent', 'instructions', 'prompts'];
const REPO_PATH_ROOTS = ['skills', 'command', 'agent', 'instructions', 'prompts'];

function walkMarkdown(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkMarkdown(full));
    else if (entry.isFile() && entry.name.endsWith('.md')) out.push(full);
  }
  return out.sort();
}

function stripFences(lines) {
  let inFence = false;
  return lines.map((line) => {
    if (/^\s*(```|~~~)/.test(line)) {
      inFence = !inFence;
      return '';
    }
    return inFence ? '' : line;
  });
}

function cleanLinkTarget(raw) {
  let target = raw.trim();
  if (target.startsWith('<') && target.includes('>')) {
    target = target.slice(1, target.indexOf('>'));
  } else {
    // Drop optional markdown title: path "title"
    target = target.replace(/\s+["'][^"']*["']\s*$/, '').trim();
  }
  return target;
}

function isExemptTarget(target) {
  if (!target) return true;
  if (target.startsWith('#')) return true;
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return true; // http:, https:, mailto:, ...
  if (target.startsWith('/')) return true;
  if (target.includes('<') || target.includes('>') || target.includes('{{') || target.includes('${')) {
    return true;
  }
  return false;
}

const MD_LINK_RE = /!?\[[^\]]*\]\(([^)]+)\)/g;
const BACKTICK_REPO_RE = new RegExp(
  '`((?:' + REPO_PATH_ROOTS.join('|') + ')/[^`\\s]+\\.md)`',
  'g',
);

function toPosix(rel) {
  return rel.split(path.sep).join('/');
}

function main() {
  const files = SCAN_DIRS.flatMap((dir) => walkMarkdown(path.join(ROOT, dir)));
  console.log(`validate-links: checking ${files.length} markdown files\n`);

  let errors = 0;

  for (const file of files) {
    const rel = toPosix(path.relative(ROOT, file));
    const lines = stripFences(fs.readFileSync(file, 'utf8').split(/\r?\n/));
    const violations = [];

    lines.forEach((line, index) => {
      for (const match of line.matchAll(MD_LINK_RE)) {
        const raw = cleanLinkTarget(match[1]);
        if (isExemptTarget(raw)) continue;
        const targetPath = raw.split('#')[0].split('?')[0];
        if (!targetPath) continue;
        const resolved = path.resolve(path.dirname(file), targetPath);
        if (!fs.existsSync(resolved)) {
          violations.push({ line: index + 1, raw, resolved: toPosix(path.relative(ROOT, resolved)), kind: 'link' });
        }
      }
      for (const match of line.matchAll(BACKTICK_REPO_RE)) {
        const raw = match[1];
        if (raw.includes('<') || raw.includes('{{') || raw.includes('*')) continue;
        const resolved = path.resolve(ROOT, raw);
        if (!fs.existsSync(resolved)) {
          violations.push({ line: index + 1, raw, resolved: raw, kind: 'path' });
        }
      }
    });

    if (violations.length === 0) {
      console.log(`  ✓  ${rel}`);
    } else {
      console.log(`  ✗  ${rel}`);
      for (const { line, raw, resolved, kind } of violations) {
        console.log(`       L${line}: ${raw} — ${kind === 'link' ? `resolves to ${resolved}` : 'repo path'}, which does not exist`);
        errors++;
      }
    }
  }

  const status = errors > 0 ? 'FAILED' : 'PASSED';
  console.log(`\n${files.length} files checked — ${errors} error(s) — ${status}`);
  if (errors > 0) process.exit(1);
}

main();
