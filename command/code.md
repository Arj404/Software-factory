---
description: Implement a feature or bug fix with unit tests
agent: developer
---

The **spec_id** is: `$ARGUMENTS`

**Implement** this feature/fix with unit tests alongside every change.

- Use a one-time artifact path explicitly supplied by the user for this request; otherwise read `artifact/$ARGUMENTS/spec.md`.
- Read `artifact/$ARGUMENTS/plan.md`, or use the plan path supplied in the conversation.
- Read canonical `artifact/$ARGUMENTS/research.md` and `recommendation.md`.
- Follow existing project patterns — don't invent new conventions.
- Run unit tests and linters before presenting. Fix any failures.
- Summarize: files changed, tests written, pass/fail status, deviations from plan.

Follow the Developer agent workflow: gate check, understand the task, implement with unit tests, self-verify, and present.
