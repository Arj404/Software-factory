---
name: diagnosing-bugs
description: Diagnose hard bugs and performance regressions by building a tight red-capable feedback loop before changing code. Use when the user reports something broken, throwing, failing, or slow. Not for implementing features, speculative refactors, or applying a fix before the failure is reproduced.
---

# Diagnosing Bugs

A discipline for hard bugs. Do not skip phases unless you explicitly justify the skip to the user.

## The Iron Law

**No fixes without reproduction and root-cause investigation first.** A fix applied before the failure is reproduced and the cause is understood is a guess-fix. Complete the four phases in order — reproduce, minimize, fix the root cause, keep a regression test — and never guess-fix. This holds under time pressure and for "one quick fix" cases; simple bugs have root causes too.

## Redact Before Sharing

Show commands and outputs, but redact every secret first: tokens, passwords, API keys, personal data, and auth headers. Build loops against environment variables so credentials stay in the environment.

## Phase 1 — Build a Feedback Loop

Everything else is easier once you have a tight pass/fail signal that goes red on this bug.

Prefer, in order:

1. A failing test at the boundary that reaches the bug.
2. A curl/HTTP script against a running dev server.
3. A CLI invocation with a fixture, diffing stdout against a known-good value.
4. A headless browser script (Playwright/Puppeteer) asserting on DOM, console, or network.
5. A replay of a captured request, event, or log through the isolated code path.
6. A throwaway harness that boots the smallest subset of the system.
7. Property/fuzz testing when the bug is “sometimes wrong output.”
8. Bisection when the bug appeared between two known states.
9. A differential loop comparing old vs new or two configs.

Tighten the loop: make it faster, sharper, and deterministic where possible. For a non-deterministic bug, raise the reproduction rate (repeat, parallelize, stress) until it is debuggable.

Wait on **conditions, not time**: poll or await the state you need (process ready, file present, predicate true) with a timeout. Never paper over a race with a fixed `sleep`; sleep-based loops are slower and hide ordering bugs.

**Completion criterion:** you can run one command that fails on the exact reported symptom, deterministically and ideally in seconds. If you cannot build such a loop, stop and tell the user what you tried and what access or capture you need. Do not jump to a hypothesis without one.

## Phase 2 — Reproduce and Minimize

Run the loop and confirm it produces the user's failure mode. Then remove inputs, callers, and steps one at a time until only what is load-bearing remains.

## Phase 3 — Hypothesize and Instrument

List candidate causes and test them against the loop. Prefer the smallest experiment that can falsify a cause. Add temporary logging or traces only where they distinguish hypotheses; remove temporary instrumentation after use.

**Boundary instrumentation:** when the failure crosses multiple components or layers, instrument each boundary before proposing a fix. Log what enters and exits each component, verify environment and config propagation, and check state at each layer. Run once to see where the value or state first goes wrong, then investigate that component specifically instead of guessing from the top.

## Phase 4 — Fix and Verify

1. Fix the root cause at the shared function or owning boundary, not just the symptom path.
2. Make the regression test/loop stay green after the fix.
3. Run the broader relevant test and lint commands.
4. Check callers and sibling paths for the same defect.
5. Summarize the reproduction, root cause, fix, regression test, commands run, and residual risk.

If a fix fails, return to a new hypothesis instead of stacking more fixes. After three failed fixes, stop and question the design or architecture rather than attempting a fourth guess.

Keep behavior changes separate from unrelated refactoring.

## Agent-Run Failures

When an agent run loops on the same tools, retries without progress, or drifts from the task, debug it with the same discipline instead of retrying blindly:

1. **Capture before retrying:** the goal in progress, error or tool failure, last successful step, repeated pattern, and environment assumptions (cwd, branch, expected files).
2. **Diagnose the pattern:** repeated command or loop limit, context overflow or duplicated plans/logs, connection refused or timeout, rate limit or retry storm, missing file or stale diff, tests still failing after a "fix".
3. **Recover with the smallest contained action:** restate the objective, verify world state instead of trusting memory, shrink the failing scope, run one discriminating check, then retry. Do not claim recovery actions you did not actually perform.
4. **Report:** end with a structured introspection report rather than "I fixed it":

```markdown
## Agent Self-Debug Report
- Session / task:
- Failure:
- Root cause:
- Recovery action:
- Result: success | partial | blocked
- Evidence:
- Follow-up / preventive change:
```
