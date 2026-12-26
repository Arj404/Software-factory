---
---

# Floor Guard Reference

Every numbered dimension in `docs/constraints.md` maps to a de facto tool. The **floor** does not: it is a diff-scoped check for the cheap moves agents make to reach green. The shipped `scripts/floor-guard.mjs` is the reference implementation. Keep its contract identical when you adapt patterns for a stack.

## Contract

- **Input:** the diff between the merge base and the working tree — added *and* removed lines, plus staged and untracked files. A guard that reads only `git diff` misses new files and staged-but-uncommitted work.
- **Exit codes:** `0` clean, `1` at least one floor violation (block the change), `2` the guard could not run (not a git work tree, no merge base, diff failed, bad config). Never let a `2` read as `0`.
- **Reports:** rule name and location (`file:line`, or `file (file deleted)`, or base line for removed lines). Never the matched line's text or a secret value — reports end up in terminals, summaries, and logs.
- **Tightening is silent, loosening is loud.** Adding a rule, tightening a threshold, raising a maximum, removing an exception, or adding assertions produces no finding. The reverse does.

## Rules

| Rule | Fires when |
|------|------------|
| `silenced-checker` | An added line matches `rules.silenced-checker` (suppression comments, ignore directives). |
| `unfinished-work` | An added line matches `rules.unfinished-work` (stub throws, empty `catch`, `TODO`, `FIXME`). |
| `test-made-easier` | An added line in a file matching `testFilePattern` matches `rules.test-made-easier` (`.skip`, `xit`, `pytest.mark.skip`, ...). |
| `secret-in-source` | An added line matches `rules.secret-in-source` (narrow built-in patterns for private keys and common tokens). |
| `test-deleted` | A file matching `testFilePattern` is deleted. |
| `assertion-removed` | A line containing `expect`, `assert`, or `should` is removed from a surviving test file. |
| `new-exception` | An added line in the constraints file matches `exceptionPattern` (new or edited exception row). |
| `rule-removed` | A constraint line disappears without a same-key replacement. Removing an exception row is silent. |
| `threshold-loosened` | A constraint's number moves in its loosening direction: a minimum goes down, a maximum goes up. |
| `threshold-removed` | A threshold number or its direction word disappears (for example `>= 80%` becomes `80%`). |
| `threshold-changed` | A number changed and its direction could not be read, so the guard cannot tell tightening from loosening. |

## Config: docs/constraints.json

All keys are optional. When the file is absent the built-in defaults apply. An unknown top-level key or rule name exits `2` rather than being silently ignored.

```json
{
  "constraintsFile": "docs/constraints.md",
  "base": "origin/main",
  "ignoreFile": ".constraintsignore",
  "ignore": ["generated/**"],
  "testFilePattern": "\\.(test|spec)\\.|_test\\.|(^|/)tests?/",
  "exceptionPattern": "^\\|\\s*[A-Z]+\\d+\\s*\\|",
  "rules": {
    "silenced-checker": ["@ts-ignore", "eslint-disable", "#\\s*noqa"],
    "unfinished-work": ["\\bTODO\\b", "throw new (Error|NotImplemented).*[Nn]ot implemented"],
    "test-made-easier": ["\\.(skip|todo)\\b", "@pytest\\.mark\\.skip"],
    "secret-in-source": ["-----BEGIN [A-Z ]*PRIVATE KEY-----"]
  }
}
```

- `constraintsFile` is the repo-relative markdown file the guard checks for removals, threshold changes, and exception rows. Default `docs/constraints.md`.
- `base` is the git ref used for the merge base. Default `origin/main`. The CLI flag `--base <ref>` overrides it.
- `rules.<name>` arrays **replace** the built-in list for that rule; copy the defaults from `scripts/floor-guard.mjs` and extend them for your stack. An empty array disables that rule. Regexes are compiled case-sensitive with no flags.
- `testFilePattern` decides which files count as tests for `test-made-easier`, `test-deleted`, and `assertion-removed`.
- `exceptionPattern` identifies exception table rows by an ID-first first cell such as `| E1 |` or `| W2 |`. Any added line matching it is `new-exception`.
- `ignore` holds globs like `.constraintsignore`. The guard script itself and the config file are always exempt so adding them cannot self-trigger.

## .constraintsignore

One glob per line; blank lines and `#` comments are skipped. `*` matches within a path segment, `**` matches across directories, `?` matches one character.

```
src/legacy/**
generated/**
```

Use it for tracked exemptions you are willing to defend in review. It does not weaken the rules for the rest of the repo. Do not list the constraints file or a test directory to make the guard quiet.

## Running

Copy the script into the project's `scripts/` directory (it is standalone Node ESM with no npm dependencies):

```sh
cp skills/quality-constraints/scripts/floor-guard.mjs scripts/floor-guard.mjs
node scripts/floor-guard.mjs --base origin/main
```

- Run from anywhere inside the work tree; the guard moves to the repository root before diffing.
- `node scripts/floor-guard.mjs --help` prints usage.
- If the repository has no `origin/main`, pass `--base main` (or set `"base"` in `docs/constraints.json`).
- Wire it into the project's own scripts, for example `"check:floor": "node scripts/floor-guard.mjs --base origin/main"` or a Makefile target beside `check:fast`, `check:task`, and `check:full`. Diff-scoped, so it is cheap enough for the edit loop when the diff is small.

## constraints.md shapes the guard reads

- A rule is a table row (its first cell is the key) or a bullet (`- label: detail`, key before the first colon). Prose, headings, dates, and table separator rows are ignored.
- Changing a rule compares old and new lines with the same key. A number's direction is read from nearby words:
  - **minimum:** `>=`, `>`, `≥`, `at least`, `minimum`, `min`, `no less than`, `not fall`, `not drop` before the number; `or more`, `or higher`, `must not fall`, `must not drop` after.
  - **maximum:** `<=`, `<`, `≤`, `at most`, `maximum`, `max`, `no more than`, `under`, `below`, `not grow`, `not exceed` before; `or less`, `or lower`, `must not grow`, `must not exceed` after.
  - If no direction is readable, any number change is `threshold-changed`. Staying quiet is the wrong default.
- Exception rows are ID-first (`| E1 | ... |`). Adding or editing one is `new-exception`; deleting one is silent tightening.
- Renaming a rule looks like `rule-removed`. Change a label and its threshold in separate commits, or accept the review flag.

## Scanner report gates

Upstream also ships `quality-gate.mjs`, a small adapter for scanners that exit `0` on findings (semgrep, axe). Its contract is worth keeping for any report-reading gate:

- Parse the report; missing arrays, scan errors, zero scanned paths, a non-HTTP axe URL, or an unknown severity means the gate could not evaluate — exit `2`.
- Count only agreed blocking severities (`ERROR`/`HIGH`/`CRITICAL` for semgrep, `serious`/`critical` for axe); exit `1` if any, `0` otherwise.
- Print counts, never matched values.

## Adapting and limits

- Patterns are the only stack-specific part. Add your language's suppression, stub, and skip forms in `docs/constraints.json`; keep the diff plumbing and exit codes.
- This is deliberately regex-shallow: it catches the cheap road to green, not a determined human hiding a change.
- Secret patterns are a narrow backstop, not a replacement for `gitleaks` or `trufflehog`.
- A shallow or rootless clone has no merge base; the guard exits `2` rather than reporting clean.

---
