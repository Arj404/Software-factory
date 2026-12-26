#!/usr/bin/env node
// Deterministic, zero-dependency eval runner for the Software Factory.
//
// Checks:
//   - evals/cases/<skill>.json trigger cases against live SKILL.md descriptions
//     (positive prompts must rank the skill in top_k; negative prompts must not
//     rank it #1 and any declared owner must outrank it)
//   - routing collisions between skill descriptions
//   - command routing cases against command/*.md descriptions, plus command
//     frontmatter validation (description present, agent resolves)
//   - pressure cases (`kind: "pressure"`) against live SKILL.md text: each
//     check requires and/or forbids terms in a named skill's SKILL.md
//   - schema and coverage warnings
//
// Usage: node scripts/evals/run-evals.mjs [--min-rank1 <pct>]
// Exit codes: 0 = pass (warnings allowed), 1 = one or more errors

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SKILLS_DIR = path.join(ROOT, 'skills');
const COMMANDS_DIR = path.join(ROOT, 'command');
const AGENTS_DIR = path.join(ROOT, 'agent');
const CASES_DIR = path.join(ROOT, 'evals', 'cases');

const MIN_POSITIVE = 2;
const MIN_NEGATIVE = 1;
const COLLISION_WARN = 0.5;
const COLLISION_ERROR = 0.75;

// ---------- frontmatter ----------

function loadFrontmatter(file) {
  const src = fs.readFileSync(file, 'utf8');
  const match = src.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) return {};
  const data = {};
  let currentKey = null;
  let blockStyle = null;
  let blockLines = [];

  const flush = () => {
    if (currentKey && blockStyle) {
      data[currentKey] = blockStyle === '>'
        ? blockLines.join(' ').replace(/\s+/g, ' ').trim()
        : blockLines.join('\n').trim();
    }
    currentKey = null;
    blockStyle = null;
    blockLines = [];
  };

  for (const line of match[1].split(/\r?\n/)) {
    if (currentKey && blockStyle) {
      if (!line.trim()) {
        blockLines.push('');
        continue;
      }
      if (/^\s+/.test(line)) {
        blockLines.push(line.trim());
        continue;
      }
      flush();
    }
    if (!line.trim() || /^\s*#/.test(line) || /^\s+/.test(line)) continue;
    const kv = line.match(/^([A-Za-z0-9_.-]+):\s*(.*)$/);
    if (!kv) continue;
    const [, key, rest] = kv;
    const value = rest.trim();
    if (/^[>|][+-]?$/.test(value)) {
      currentKey = key;
      blockStyle = value[0];
      blockLines = [];
      continue;
    }
    if (value === '') {
      currentKey = null;
      data[key] = '';
      continue;
    }
    currentKey = null;
    const unquoted = value.startsWith('"') || value.startsWith("'")
      ? value.slice(1, -1).replace(/''/g, "'")
      : value;
    data[key] = unquoted;
  }
  flush();
  return data;
}

// ---------- tokenizer / TF-IDF ranking ----------

const STOP = new Set([
  'a', 'an', 'and', 'any', 'are', 'as', 'at', 'be', 'before', 'by', 'for',
  'from', 'in', 'into', 'is', 'it', 'its', 'my', 'need', 'needs', 'of', 'on',
  'or', 'our', 'so', 'that', 'the', 'them', 'this', 'to', 'use', 'want',
  'we', 'when', 'with', 'you', 'your', 'help', 'me', 'i',
]);

function stem(t) {
  if (t.length > 10 && /ifications?$/.test(t)) t = t.replace(/ications?$/, 'i');
  for (const suf of ['ally', 'ing', 'ations', 'ation', 'ed', 'es', 'al']) {
    if (t.length > suf.length + 3 && t.endsWith(suf)) {
      t = t.slice(0, -suf.length);
      break;
    }
  }
  if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss')) t = t.slice(0, -1);
  if (t.length > 4 && t.endsWith('e')) t = t.slice(0, -1);
  if (t.length > 4 && t[t.length - 1] === t[t.length - 2] && !'aeiou'.includes(t[t.length - 1])) {
    t = t.slice(0, -1);
  }
  if (t.length > 3 && t.endsWith('y')) t = t.slice(0, -1) + 'i';
  return t;
}

const TOKEN_ALIASES = new Map(Object.entries({
  doc: 'document',
  docs: 'document',
  config: 'configuration',
  configs: 'configuration',
  repo: 'repository',
  repos: 'repository',
  dep: 'dependency',
  deps: 'dependency',
}));

const SHORT_TERMS = new Set(['ui', 'ux', 'ci', 'cd', 'pr', 'db', 'qa']);

function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/[\s-]+/)
    .filter((t) => (t.length > 2 || SHORT_TERMS.has(t)) && !STOP.has(t))
    .map((t) => stem(TOKEN_ALIASES.get(t) || t));
}

function termFreq(tokens) {
  const tf = new Map();
  for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
  return tf;
}

function buildCorpus(items, field) {
  const docs = new Map();
  for (const item of items) {
    const nameTokens = tokenize(item.name.replace(/[-_]/g, ' '));
    const tokens = [...nameTokens, ...nameTokens, ...tokenize(item[field] || '')];
    docs.set(item.name, termFreq(tokens));
  }
  const df = new Map();
  for (const tf of docs.values()) {
    for (const term of tf.keys()) df.set(term, (df.get(term) || 0) + 1);
  }
  const n = docs.size;
  const idf = (term) => Math.log(1 + n / (1 + (df.get(term) || 0)));
  return { docs, idf };
}

function vec(tf, idf) {
  const v = new Map();
  for (const [term, f] of tf) v.set(term, f * idf(term));
  return v;
}

function cosine(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [t, w] of a) {
    na += w * w;
    const bw = b.get(t);
    if (bw) dot += w * bw;
  }
  for (const w of b.values()) nb += w * w;
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

function rankText(prompt, corpus) {
  const pv = vec(termFreq(tokenize(prompt)), corpus.idf);
  const scores = [];
  for (const [name, tf] of corpus.docs) {
    scores.push({ name, score: cosine(pv, vec(tf, corpus.idf)) });
  }
  scores.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return scores;
}

// ---------- loading ----------

function loadSkills() {
  const skills = [];
  for (const entry of fs.readdirSync(SKILLS_DIR, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(SKILLS_DIR, entry.name, 'SKILL.md');
    if (!fs.existsSync(file)) continue;
    const fm = loadFrontmatter(file);
    skills.push({
      name: entry.name,
      frontmatterName: (fm.name || '').trim(),
      description: (fm.description || '').trim(),
    });
  }
  return skills.sort((a, b) => a.name.localeCompare(b.name));
}

function loadCommands() {
  const commands = [];
  for (const file of fs.readdirSync(COMMANDS_DIR).filter((f) => f.endsWith('.md')).sort()) {
    const fm = loadFrontmatter(path.join(COMMANDS_DIR, file));
    commands.push({
      name: path.basename(file, '.md'),
      description: (fm.description || '').trim(),
      agent: (fm.agent || '').trim(),
    });
  }
  return commands;
}

function loadCases() {
  if (!fs.existsSync(CASES_DIR)) return [];
  return fs.readdirSync(CASES_DIR).filter((f) => f.endsWith('.json')).sort().map((file) => {
    try {
      return { file, data: JSON.parse(fs.readFileSync(path.join(CASES_DIR, file), 'utf8')) };
    } catch (err) {
      return { file, parseError: err.message };
    }
  });
}

// ---------- main ----------

function parseArgs(argv) {
  let minRank1 = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--min-rank1') {
      minRank1 = Number(argv[++i]);
      if (!Number.isFinite(minRank1)) throw new Error('--min-rank1 requires a number');
    } else if (argv[i] === '--help' || argv[i] === '-h') {
      console.log('Usage: node scripts/evals/run-evals.mjs [--min-rank1 <pct>]');
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${argv[i]}`);
    }
  }
  return { minRank1 };
}

function main() {
  const { minRank1 } = parseArgs(process.argv.slice(2));
  const skills = loadSkills();
  const commands = loadCommands();
  const cases = loadCases();
  const skillCorpus = buildCorpus(skills, 'description');
  const commandCorpus = buildCorpus(commands, 'description');

  const skillNames = new Set(skills.map((s) => s.name));
  const commandNames = new Set(commands.map((c) => c.name));
  const agentNames = new Set(
    fs.existsSync(AGENTS_DIR)
      ? fs.readdirSync(AGENTS_DIR).filter((f) => f.endsWith('.md')).map((f) => path.basename(f, '.md'))
      : [],
  );

  let errors = 0;
  let warnings = 0;
  let passed = 0;
  let rank1 = 0;
  let positives = 0;
  const covered = new Set();

  console.log(`Running deterministic evals across ${skills.length} skills and ${commands.length} commands, ${cases.length} case files\n`);

  // Command frontmatter validation
  for (const command of commands) {
    if (!command.description) {
      console.log(`  ✗  command/${command.name}.md: missing or empty description`);
      errors++;
    }
    if (command.agent && !agentNames.has(command.agent)) {
      console.log(`  ✗  command/${command.name}.md: agent "${command.agent}" does not exist in agent/`);
      errors++;
    }
  }

  for (const c of cases) {
    if (c.parseError) {
      console.log(`  ✗  evals/cases/${c.file}: invalid JSON — ${c.parseError}`);
      errors++;
      continue;
    }
    const d = c.data;

    if (d.kind === 'command-routing' || c.file === 'command-routing.json') {
      const routes = Array.isArray(d.routes) ? d.routes : [];
      if (routes.length === 0) {
        console.log(`  ✗  evals/cases/${c.file}: no routes defined`);
        errors++;
        continue;
      }
      for (const route of routes) {
        const label = route.prompt || '(missing prompt)';
        if (typeof route.command !== 'string' || !commandNames.has(route.command)) {
          console.log(`  ✗  command-routing: "${label}" → unknown command "${route.command}"`);
          errors++;
          continue;
        }
        const topK = route.top_k || 3;
        const ranking = rankText(route.prompt, commandCorpus);
        const idx = ranking.findIndex((r) => r.name === route.command);
        const hit = ranking[idx];
        const ok = idx >= 0 && idx < topK && hit.score > 0;
        if (!ok) {
          console.log(`  ✗  command-routing: "${label}" → expected command "${route.command}"`);
          console.log(`       ranked #${idx + 1} (${hit ? hit.score.toFixed(3) : 'n/a'}); top 3: ${ranking.slice(0, 3).map((r) => `${r.name} (${r.score.toFixed(2)})`).join(', ')}`);
          errors++;
        } else {
          passed++;
        }
        const command = commands.find((cmd) => cmd.name === route.command);
        if (route.agent && command.agent !== route.agent) {
          console.log(`  ✗  command-routing: command "${route.command}" agent is "${command.agent || '(none)'}" but route expects "${route.agent}"`);
          errors++;
        }
        if (route.skill) {
          if (!skillNames.has(route.skill)) {
            console.log(`  ✗  command-routing: command "${route.command}" references unknown skill "${route.skill}"`);
            errors++;
          } else {
            const skillRanking = rankText(route.prompt, skillCorpus);
            const skillTopK = route.skill_top_k || 5;
            const skillIdx = skillRanking.findIndex((r) => r.name === route.skill);
            if (skillIdx < 0 || skillIdx >= skillTopK || skillRanking[skillIdx].score <= 0) {
              console.log(`  ✗  command-routing: "${label}" → expected skill "${route.skill}" in top ${skillTopK}`);
              console.log(`       top 3 skills: ${skillRanking.slice(0, 3).map((r) => `${r.name} (${r.score.toFixed(2)})`).join(', ')}`);
              errors++;
            }
          }
        }
      }
      continue;
    }

    if (d.kind === 'pressure') {
      const checks = Array.isArray(d.checks) ? d.checks : [];
      if (checks.length === 0) {
        console.log(`  ✗  evals/cases/${c.file}: no pressure checks defined`);
        errors++;
        continue;
      }
      for (const check of checks) {
        const skill = check.skill;
        if (typeof skill !== 'string' || !skillNames.has(skill)) {
          console.log(`  ✗  pressure: unknown skill "${skill ?? '(missing)'}"`);
          errors++;
          continue;
        }
        const text = fs.readFileSync(path.join(SKILLS_DIR, skill, 'SKILL.md'), 'utf8').toLowerCase();
        const require = Array.isArray(check.require) ? check.require : [];
        const forbid = Array.isArray(check.forbid) ? check.forbid : [];
        if (require.length === 0 && forbid.length === 0) {
          console.log(`  ✗  pressure: ${skill}: check has neither require nor forbid terms`);
          errors++;
          continue;
        }
        const why = check.why ? ` (${check.why})` : '';
        let ok = true;
        for (const term of require) {
          if (!text.includes(String(term).toLowerCase())) {
            console.log(`  ✗  pressure: ${skill}: missing required term "${term}"${why}`);
            errors++;
            ok = false;
          }
        }
        for (const term of forbid) {
          if (text.includes(String(term).toLowerCase())) {
            console.log(`  ✗  pressure: ${skill}: forbidden term "${term}" present${why}`);
            errors++;
            ok = false;
          }
        }
        if (ok) passed++;
      }
      continue;
    }

    if (d.kind) {
      console.log(`  ✗  evals/cases/${c.file}: unknown case kind "${d.kind}"`);
      errors++;
      continue;
    }

    const expected = c.file.replace(/\.json$/, '');
    covered.add(expected);
    if (d.skill_name !== expected) {
      console.log(`  ✗  evals/cases/${c.file}: skill_name "${d.skill_name}" does not match filename`);
      errors++;
    }
    if (!skillNames.has(expected)) {
      console.log(`  ✗  evals/cases/${c.file}: no such skill directory skills/${expected}/`);
      errors++;
      continue;
    }

    const positive = d.trigger?.positive || [];
    const negative = d.trigger?.negative || [];
    if (positive.length < MIN_POSITIVE || negative.length < MIN_NEGATIVE) {
      console.log(`  ✗  ${expected}: needs at least ${MIN_POSITIVE} positive and ${MIN_NEGATIVE} negative triggers (has ${positive.length}/${negative.length})`);
      errors++;
    }

    for (const t of positive) {
      if (typeof t.prompt !== 'string' || !t.prompt.trim()) {
        console.log(`  ✗  ${expected}: positive trigger is missing a prompt`);
        errors++;
        continue;
      }
      positives++;
      const topK = t.top_k || 3;
      const ranking = rankText(t.prompt, skillCorpus);
      const idx = ranking.findIndex((r) => r.name === expected);
      const hit = ranking[idx];
      if (idx === 0 && hit?.score > 0) rank1++;
      if (idx >= 0 && idx < topK && hit.score > 0) {
        passed++;
        if (idx > 0) {
          console.log(`  ·  ${expected}: positive prompt ranked #${idx + 1} (inside top ${topK})`);
          console.log(`       "${t.prompt}"`);
          console.log(`       #1: ${ranking[0].name} (${ranking[0].score.toFixed(3)}) vs ${hit.score.toFixed(3)}`);
        }
      } else if (!hit || hit.score === 0) {
        console.log(`  ✗  ${expected}: description shares no vocabulary with prompt "${t.prompt}"`);
        errors++;
      } else {
        console.log(`  ✗  ${expected}: positive prompt "${t.prompt}" ranked #${idx + 1} (need top ${topK})`);
        console.log(`       top 3: ${ranking.slice(0, 3).map((r) => `${r.name} (${r.score.toFixed(2)})`).join(', ')}`);
        errors++;
      }
    }

    for (const t of negative) {
      if (typeof t.prompt !== 'string' || !t.prompt.trim()) {
        console.log(`  ✗  ${expected}: negative trigger is missing a prompt`);
        errors++;
        continue;
      }
      const ranking = rankText(t.prompt, skillCorpus);
      const selfIdx = ranking.findIndex((r) => r.name === expected);
      const selfScore = ranking[selfIdx]?.score || 0;
      let ok = true;
      if (selfIdx === 0 && selfScore > 0) {
        console.log(`  ✗  ${expected}: ranked #1 for negative prompt "${t.prompt}" (over-broad description)`);
        errors++;
        ok = false;
      }
      if (t.owner) {
        if (!skillNames.has(t.owner)) {
          console.log(`  ✗  ${expected}: negative declares unknown owner "${t.owner}"`);
          errors++;
          ok = false;
        } else {
          const ownerIdx = ranking.findIndex((r) => r.name === t.owner);
          const ownerScore = ranking[ownerIdx]?.score || 0;
          if (ownerScore === 0 || ownerScore < selfScore || ownerIdx > selfIdx) {
            console.log(`  ✗  ${expected}: declared owner ${t.owner} does not outrank it for "${t.prompt}"`);
            console.log(`       owner #${ownerIdx + 1} @ ${ownerScore.toFixed(3)}, self #${selfIdx + 1} @ ${selfScore.toFixed(3)}`);
            errors++;
            ok = false;
          }
        }
      }
      if (ok) passed++;
    }
  }

  // Coverage warnings (not errors: existing skills are covered incrementally)
  for (const skill of skills) {
    if (!covered.has(skill.name)) {
      console.log(`  ⚠  ${skill.name}: no eval case file evals/cases/${skill.name}.json`);
      warnings++;
    }
  }

  // Collision check across the catalog
  const names = [...skillCorpus.docs.keys()];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const sim = cosine(
        vec(skillCorpus.docs.get(names[i]), skillCorpus.idf),
        vec(skillCorpus.docs.get(names[j]), skillCorpus.idf),
      );
      if (sim >= COLLISION_ERROR) {
        console.log(`  ✗  collision: ${names[i]} ↔ ${names[j]} descriptions ${(sim * 100).toFixed(0)}% similar`);
        errors++;
      } else if (sim >= COLLISION_WARN) {
        console.log(`  ⚠  overlap: ${names[i]} ↔ ${names[j]} descriptions ${(sim * 100).toFixed(0)}% similar`);
        warnings++;
      }
    }
  }

  const rank1Rate = positives ? (rank1 / positives) * 100 : 0;
  if (minRank1 !== null && (!positives || rank1Rate < minRank1)) {
    console.log(`  ✗  trigger rank-1 rate ${rank1Rate.toFixed(0)}% is below required ${minRank1}%`);
    errors++;
  }

  console.log(`\n${passed} checks passed — ${errors} error(s), ${warnings} warning(s)`);
  console.log(`trigger rank-1 rate: ${positives ? rank1Rate.toFixed(0) : 'n/a'}% (${rank1}/${positives} positive prompts rank their skill first)`);
  console.log(errors ? 'FAILED' : 'PASSED');
  process.exit(errors ? 1 : 0);
}

try {
  main();
} catch (err) {
  console.error(`ERROR: run-evals failed: ${err.message}`);
  process.exit(1);
}
