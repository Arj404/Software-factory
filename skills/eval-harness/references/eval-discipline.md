---
---

# Eval Discipline Checklist

Use this checklist before trusting a benchmark or eval result.

## Per-case

- [ ] Capability or regression is stated explicitly.
- [ ] Positive prompts paraphrase real user language, not the description.
- [ ] Negative prompt names an owner skill that should win instead.
- [ ] Grader is the cheapest deterministic check that can decide the case.
- [ ] Grader has a good reference that passes and a bad reference that fails.
- [ ] Grading assertions stay hidden from the agent under test.
- [ ] Expected output and threshold are recorded before the change.

## Per-run

- [ ] Baseline and candidate use the same fixtures, rubric, and trial budget.
- [ ] Baseline is the same agent harness without the skill, not a chat reply.
- [ ] Each run happens in an isolated workspace without user memory or hooks.
- [ ] Raw outputs are preserved for offline rescore.
- [ ] Pass/fail counts, pass@k/pass^k, and rank-1 rate are reported.
- [ ] Skipped checks and missing evidence are named.

## Per-change

- [ ] Eval cases are committed with the skill or command change.
- [ ] Rejected candidates and their regression scores are recorded in the
      rejected-changes ledger.
- [ ] Thresholds are raised when routing improves and never lowered to hide a
      regression.
