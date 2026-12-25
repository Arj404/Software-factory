---
name: diagnosing-bugs
description: Diagnose hard bugs and performance regressions by building a tight red-capable feedback loop before changing code. Use when the user reports something broken, throwing, failing, or slow.
---

# Diagnosing Bugs

A discipline for hard bugs. Do not skip phases unless you explicitly justify the skip to the user.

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

**Completion criterion:** you can run one command that fails on the exact reported symptom, deterministically and ideally in seconds. If you cannot build such a loop, stop and tell the user what you tried and what access or capture you need. Do not jump to a hypothesis without one.

## Phase 2 — Reproduce and Minimize

Run the loop and confirm it produces the user's failure mode. Then remove inputs, callers, and steps one at a time until only what is load-bearing remains.

## Phase 3 — Hypothesize and Instrument

List candidate causes and test them against the loop. Prefer the smallest experiment that can falsify a cause. Add temporary logging or traces only where they distinguish hypotheses; remove temporary instrumentation after use.

## Phase 4 — Fix and Verify

1. Fix the root cause at the shared function or owning boundary, not just the symptom path.
2. Make the regression test/loop stay green after the fix.
3. Run the broader relevant test and lint commands.
4. Check callers and sibling paths for the same defect.
5. Summarize the reproduction, root cause, fix, regression test, commands run, and residual risk.

Keep behavior changes separate from unrelated refactoring.
