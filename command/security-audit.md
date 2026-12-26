---
description: Run a security review of the codebase or one change
agent: reviewer
---

Run a security review: `$ARGUMENTS`

- Load and follow the `security-audit` skill.
- Pick the mode from the request: codebase audit, one-change review, focused guidance, or threat-model draft.
- For a one-change review, pin the fixed point (commit, branch, tag, or merge-base); if it is not supplied, ask before continuing.
- Show the plan (scope, number of agents, approximate cost) and wait for approval before launching reviewers.
- Present the report in your reply. When the user asks or supplies a path, write only that one file, at the requested path or `artifact/<spec_id>/security-review.md` / `artifact/task/<task-name>/security-review.md`, using a shell write (edit is denied).
- Never modify source, tests, configuration, instructions, skills, or commands; never execute target code, never probe live services.
