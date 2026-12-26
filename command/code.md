---
description: Implement a feature or bug fix with unit tests
agent: developer
---

The **spec_id** is: `$ARGUMENTS`

**Implement** this feature/fix with unit tests alongside every change.

- Load and follow `skills/tdd/SKILL.md` for behavioral changes: write the failing test first, then the smallest implementation that passes it. Use `skills/diagnosing-bugs/SKILL.md` when fixing a bug.
- Use a one-time artifact path explicitly supplied by the user for this request; otherwise read the canonical spec from `docs/specs/` (`Spec-<NN>.md` for `SPEC-<NN>` IDs; `<spec_id>.md` for other IDs), or the standalone slice from `docs/slices/standalone/SLICE-<NN>.md` for a `SLICE-<NN>` ID.
- Read `artifact/$ARGUMENTS/plan.md`, or use the plan path supplied in the conversation.
- Read canonical `artifact/$ARGUMENTS/research.md` and `recommendation.md`.
- Follow existing project patterns — don't invent new conventions.
- Run unit tests and linters before presenting. Fix any failures.
- Before claiming the work is complete, load and follow `skills/verification-before-completion/SKILL.md`: report PASS/FAIL/BLOCKED from fresh command output, never from memory.
- Summarize: files changed, tests written, pass/fail status, deviations from plan.

Follow the Developer agent workflow: gate check, understand the task, implement with TDD, self-verify, and present.
