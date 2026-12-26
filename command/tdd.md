---
description: Implement a feature or bug fix test-first
agent: developer
---

Implement the spec or task test-first: `$ARGUMENTS`

- Read the canonical spec from `docs/specs/Spec-<NN>.md` (or from `docs/slices/standalone/SLICE-<NN>.md` for a standalone slice, or the spec/slice path supplied in the conversation) and the implementation plan from `artifact/<spec_id>/plan.md` (or `artifact/SLICE-<NN>/plan.md`) or the plan supplied in the conversation.
- Load and follow `skills/tdd/SKILL.md`.
- Confirm the test seams with the user when they are not already explicit in the spec or plan.
- For each vertical slice: write one failing test, run it to confirm the red state, implement the smallest change that makes it pass, and rerun the test.
- Do not write a batch of tests before the implementation. Do not fold behavior-preserving refactoring into the TDD loop; leave it to review or `/restore-futures`.
- Run the relevant test/linter commands before presenting. Summarize the files changed, tests added, red-green evidence, and any deviations from the plan.
- Before claiming the work is complete, load and follow `skills/verification-before-completion/SKILL.md`: report PASS/FAIL/BLOCKED from fresh command output.
