---
description: Resume an interrupted session by finding the next logical step
agent: product
---

The **spec_id** is: `$ARGUMENTS`

Resume the workflow for the given specification by determining where the process left off.

1. **Scan Artifacts**: Check the existence and status of the following for `$ARGUMENTS`:
   - Spec (`docs/specs/Spec-<NN>.md`.
   - Research and recommendation (`artifact/<spec_id>/research.md` and `recommendation.md`
   - Plan (`artifact/<spec_id>/plan.md`
   - Worklog (`artifact/<spec_id>/worklog.md`)
   - Handoff (`artifact/<spec_id>/handoff.md`) if present — the optional note written before a context switch with goal, scope, decisions, files, checks, and next action
   - Code (check repository for files mentioned in the plan)
   - Tests (check repository)

   If a handoff file exists, read it and verify its claims against the current repository state (branches, files, checks) before relying on them; its claims were true when written and may have moved on. Reference other artifacts by path rather than duplicating them.

2. **Determine the Next Logical Step**:
   - If Spec is `draft` → Continue with `@product`
   - If Spec is `approved` but there is no substantive research or approved recommendation → Run `/research $ARGUMENTS`
   - If an approved recommendation exists but no Plan → Run `/plan $ARGUMENTS`
   - If Plan exists but Code is incomplete → Run `/code $ARGUMENTS`
   - If Code and tests are complete → Workflow complete

   Prefer the handoff's next action when it agrees with the current state; when they disagree, trust the repository state and explain the difference.

3. **Report to User**:
   - Briefly summarize what has been completed.
   - State exactly which command to run next.
   - Provide a copy-pasteable command (e.g., `/code $ARGUMENTS`).
   - Mention that a handoff at `artifact/<spec_id>/handoff.md` is optional and should be written before the next context switch if work will pause mid-stream.
