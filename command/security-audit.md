---
description: Run a security review of the codebase or one change
agent: reviewer
---

Run a security review: `$ARGUMENTS`

- Load and follow `skills/security-audit/SKILL.md`.
- Pick the mode from the request: codebase audit, one-change review, focused guidance, or threat-model draft.
- For a one-change review, pin the fixed point (commit, branch, tag, or merge-base); if it is not supplied, ask before continuing.
- Show the plan (scope, number of agents, approximate cost) and wait for approval before launching reviewers.
- Write a report only when the user asks or supplies a path; use `artifact/<spec_id>/security-review.md` or `artifact/task/<task-name>/security-review.md`.
- Read-only: never edit source, never execute target code, never probe live services.
