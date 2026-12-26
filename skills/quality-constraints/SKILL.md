---
name: quality-constraints
description: Establish a project's quality bar in docs/constraints.md and guard it against silent weakening with a diff-scoped floor guard. Use when no quality bar is written down, when the user says to set up constraints, add quality gates, or define our standards, when the user wants coverage, performance, accessibility, or security dimensions enforced, when an agent keeps silencing checks or skipping tests to get to green, or when a number is needed for coverage or performance and none was chosen. Not for reviewing a specific change (use code-review), not for one-off spikes or throwaway prototypes, and not when docs/constraints.md already exists and is not changing — read it and follow it instead.
---

# Quality Constraints

Spec-driven development says what to build, test-driven development proves it works, and constraint-driven development defines what "good enough to ship" means before anyone argues about it in a pull request. Prose guidance lives in a session and vanishes; a written bar — numbers, commands, owners — survives and can be checked mechanically. Write it once in `docs/constraints.md`, enforce it with the project's own tools, and guard the floor with a diff-scoped script.

Announce at the start: "I'm using the quality-constraints skill to record and enforce this project's quality bar."

## 1. Detect Before Asking

Never ask what you can read. Before the first question, inspect the repository:

| What | Where to look |
|------|---------------|
| Language and stack | `package.json`, `pyproject.toml`, `go.mod`, `Cargo.toml`, build config |
| Test runner | dev dependencies, `test` script, existing test files |
| Existing linters | `eslint.config.*`, `biome.json`, `.ruff.toml`, `golangci.yml` |
| Coverage today | existing `coverage/` output, or run the suite once |
| CI | `.github/workflows/`, `.gitlab-ci.yml`, other pipeline config |
| Agent guidance | `AGENTS.md`, `docs/constraints.md`, `artifact/context/paths.md` |

Report what you found in two lines, then ask only what is left. If `docs/constraints.md` already exists and the user is not changing the bar, stop and follow it.

## 2. Interview With Defaults

Use the `question` tool one question at a time, following `skills/grilling/SKILL.md`. Every question has a recommended default so "I don't know" still produces a working config. Stop at four questions; a longer intake produces a config nobody understands.

1. **Beyond the floor, which dimensions do you want enforced?** (a) coverage on new code, (b) security scanning, (c) performance budgets, (d) accessibility, (e) architecture boundaries. Default: (a) and (b). State the cost: (c) and (d) need a running URL, (e) needs a rules file.
2. **When a check fails mid-task, should it block or warn?** Default: block on the floor, warn on the rest for the first two weeks.
3. **Target numbers now, or measure today's value and hold that line?** Default: measure and hold (a ratchet).
4. **What is the slowest check you will tolerate before the agent hands work back?** Default: about 90 seconds at task end, unlimited in CI.

In a non-interactive or autonomous run, do not run the interview. Apply the floor, say that you did, and flag the rest for a human.

Present the proposed `docs/constraints.md` to the user for approval before writing it or wiring gates. Record the settled answers and decisions in repo-root `work.md`; do not record unanswered questions as decisions.

## 3. Write docs/constraints.md

One canonical file at `docs/constraints.md`. Every agent on any harness can read it, and changes show up in review.

```markdown
# Constraints

Last reviewed: <YYYY-MM-DD> by @<owner>

## Floor (always enforced, no setup required)
- No new suppression comments: `@ts-ignore`, `eslint-disable`, `# noqa`, `# type: ignore`
- No unimplemented stubs: `throw new Error("Not implemented")`, empty `catch {}`
- No skipped or deleted tests without a reason in the commit message
- No secrets in source
- This file does not get weakened to make a change pass

## Enforced with numbers
| Dimension | Rule | Checked by | Runs at | Owner |
|-----------|------|------------|---------|-------|
| Types | Zero type errors | `tsc --noEmit` | every edit | @<owner> |
| Lint | Zero errors from our config | `eslint .` | every edit | @<owner> |
| Coverage | Changed lines >= 80% covered | `vitest run --coverage` + diff | task end, CI | @<owner> |

## Measured, not yet enforced
| Metric | Today | Direction | Owner |
|--------|-------|-----------|-------|
| Project coverage | 62.4% | must not fall | @<owner> |
| Bundle size (main) | 184 kB | must not grow | @<owner> |

## Exceptions
| ID | Rule | Path | Reason | Owner | Expires |
|----|------|------|--------|-------|---------|
| E1 | `no-explicit-any` | `src/legacy/**` | Rewrite tracked in ENG-441 | @<owner> | <YYYY-MM-DD> |
```

- Every constraint and exception names an owner. Every exception has a reason and an expiry date (default 90 days, never more than a year out); an expired exception is a finding.
- Every row in "Enforced with numbers" names the command that produces the verdict, with its reason beside it. A number with no command is an aspiration, not a constraint.
- Do not set a threshold the codebase fails today with no plan to reach it. Use a ratchet instead.
- Fix the code, not the bar. Do not edit `docs/constraints.md` in the same change that was failing it, except to add an owned, dated exception.
- This file is the canonical source: it carries the reason and the command. Project scripts are convenience wrappers that mirror it. If they drift, this file wins.
- Add a pointer to project agent guidance (for example `AGENTS.md`): "Read `docs/constraints.md` before writing code. Do not weaken it to make a change pass."

## 4. Choose Numbers and Ratchets

When in doubt, use these defaults — most codebases meet them on day one.

| Constraint | Default | Why |
|------------|---------|-----|
| Coverage of changed lines | >= 80% | Forces a test without blocking a config line. |
| Project coverage | today's value, must not fall | No argument needed to adopt; a ratchet. |
| Mutation score, if used | >= 60% to start | Typical for a suite never mutated before; 80% is mature. |
| Dependency vulnerabilities | nothing at high or above | Below that is mostly noise. |
| LCP / CLS | <= 2500 ms / <= 0.1 | Core Web Vitals "good" thresholds. |
| Accessibility | zero critical or serious axe violations | Moderate and minor are debatable. |
| Exception lifetime | 90 days | Long enough to plan the fix, short enough to remember. |
| Ratchet tolerance | 0.5% | Absorbs drift when an unrelated file moves a number. |

When the user has no number, **ratchet**: record where the project is today and refuse to get worse. Put it in "Measured, not yet enforced" with today's number and a direction. Compare against the recorded value, not an aspiration. When a number improves, update it; when it drops, that is the finding. Setting 80% on a 62% codebase produces a permanent red build and a team that learns to ignore red builds.

## 5. Place Gates by Cost

Running everything everywhere gets a gate switched off, and a switched-off gate is worse than no gate because the bar still looks real.

| Phase | Runs | Budget |
|-------|------|--------|
| After each edit | Types, lint, secrets, floor guard; changed files and diff only | under ~5 seconds |
| Task end / handoff | Related tests, coverage on changed lines, build | under ~90 seconds |
| Review | Full suite, security scan, accessibility and performance against a preview | minutes |
| CI / ship | Everything, direction and ratchet checks, no regressions | unlimited |

Two rules keep this tolerable:

1. **Scope to the diff.** Check what this change touched, not the whole repository. Coverage of changed lines is a number the agent can move; project coverage is inherited.
2. **Cost decides placement.** Anything over a few seconds leaves the edit loop. Scope expensive tools to changed paths; mutation testing on changed files takes under a minute while the whole repository takes hours.

Name de facto tools, not hand-rolled checkers; the team's existing config keeps working:

| Dimension | Tool examples | Gate on |
|-----------|---------------|---------|
| Types | `tsc --noEmit`, `mypy .` | any error |
| Lint | existing `eslint`, `biome check`, `ruff check` | any error |
| Coverage | the test runner's coverage report read against `git diff` | changed lines |
| Security | `gitleaks dir . --redact --no-banner` for secrets; Semgrep, `osv-scanner`, `pip-audit`, `npm audit` for code and deps | any secret; high or above |
| Performance | Lighthouse, `size-limit` | agreed budgets |
| Accessibility | axe-core against a running URL | zero critical or serious |
| Architecture | dependency-cruiser | any error rule |

- `--redact` on secret scanners is not optional: a printed match copies a real secret into the transcript. Report rule and location, never the value.
- Lighthouse and axe need a running URL. If the project has no URL (CLI, library, desktop app), drop the dimension instead of inventing a check that cannot run.
- Some scanners exit `0` on findings (Semgrep, axe). Wrap the report with a threshold gate; see `references/floor-guard.md`.
- Before calling a row enforced, run its command against a known violation and a clean control. Confirm the violation fails, the control passes, scanner errors fail, and a below-threshold finding passes.

Put the commands in the project's own scripts so they are reproducible without an agent, for example `check:fast` (types, lint, secrets, floor), `check:task` (related tests, coverage, build), and `check:full` (CI). Mirror them in `docs/constraints.md`.

## 6. Guard the Floor

Agents hit a red check and take the cheapest road to green. Watch for these five moves in the diff:

1. **The bar moved.** A threshold lowered, a severity dropped, a rule removed, a check taken out of the fast stage.
2. **A test got easier.** `.skip` added, a test file deleted, an assertion removed from a test that stayed.
3. **A checker got silenced.** New `@ts-ignore`, `eslint-disable`, `# noqa`, `istanbul ignore`, `Stryker disable`, `nosemgrep`, `gitleaks:allow`.
4. **Work is unfinished.** A stub that throws, an empty `catch`, a `TODO` where the implementation should be.
5. **An exception appeared.** A new row in the Exceptions table nobody discussed.

None of this needs tooling beyond `git diff`. The shipped guard is `scripts/floor-guard.mjs`:

- **Diff-scoped:** merge base to working tree, including staged and untracked files.
- **Configured:** reads `docs/constraints.json` when present (rules patterns, test file pattern, exception pattern, base, ignore globs); built-in defaults otherwise. Unknown keys or invalid regex exit `2`, never silently ignored.
- **Exit codes:** `0` clean, `1` floor violation, `2` could not evaluate — never treat `2` as `0`.
- **Safe output:** rule name plus `file:line` only, never the matched line or a secret value.
- **Tightening silent, loosening loud:** only moves that lower the bar are flagged. Removing an exception is silent; adding one is loud.
- **Standalone:** Node ESM, no npm dependencies. Copy it into the project's `scripts/` and run `node scripts/floor-guard.mjs --base origin/main`. The script and its config are exempt from their own pattern scan.

Read `references/floor-guard.md` for the full rule list, config schema, `.constraintsignore` globs, and how to adapt patterns for the stack.

## 7. Keep the Bar Honest

Rank constraints by one question: can the agent make this pass by writing code that does not work? **External** constraints sit outside the agent's judgment (axe-core encodes WCAG, `osv-scanner` reads a vulnerability database, Lighthouse measures a browser); **project** constraints are config a human owns (lint rules, layer boundaries, types); **suite** constraints are your own tests — most useful, and the only genuinely circular kind. A bar made only of the third kind is worth less than one with an outside opinion; include at least one external constraint.

Escalation has three levels; start at the first: **written only** (agents read `docs/constraints.md`), **scripted** (project check command wired into review and CI), **tool-backed** (diff-scoped guard and budgets). Most projects stop at scripted; move to tool-backed when maintaining more than about thirty lines of check-running shell.

## Rationalization Prevention

| Excuse | Reality |
|--------|---------|
| "We'll add constraints once the code settles" | Code settles around whatever was allowed while it was moving. |
| "The tests are the constraints" | Tests you wrote prove you agree with yourself; they say nothing about new-code coverage, dependency risk, or bundle growth. |
| "We can't hit 80% coverage" | Then do not set 80%. Record today's number and hold it. |
| "This will slow the agent down" | Only if a slow check sits in the fast loop. That is a placement error, not an argument against constraints. |
| "Constraints block shipping" | An owned, dated exception unblocks you. Deleting the constraint unblocks everyone forever. |
| "The floor guard flagged my new exception" | That is the point: loosening is loud. Make it reviewed instead of silencing the guard. |

## Red Flags

Stop and reconsider when:

- The interview ran past four questions or produced a config the user cannot explain.
- A number has no command or owner, or a budget is set that the codebase fails today with no plan to reach it.
- Every constraint is judged by the project's own tests, with no external opinion.
- `docs/constraints.md` changed in the same commit as the feature that was failing, or an exception has no owner or expires more than a year out.
- The agent proposed relaxing a threshold instead of fixing the code.
- Slow checks landed in the edit loop and someone started bypassing gates.
- Nobody has opened `docs/constraints.md` since it was written.

## Verification

- [ ] `docs/constraints.md` exists; every constraint has an owner, a command, a stated reason, and a placement; the fast stage stays under a few seconds.
- [ ] The floor guard runs on the current branch and reports clean (or only agreed findings).
- [ ] Each chosen dimension has a tool installed and a command that runs today.
- [ ] At least one constraint is external, not judged by the project's own tests.
- [ ] Missing numbers are recorded as ratchets with today's value and a direction.
- [ ] Exceptions have an owner and an expiry date, and project guidance points at `docs/constraints.md`.
- [ ] Every enforced command fails on a deliberate violation, passes a clean control, and fails on a scanner error.

---
