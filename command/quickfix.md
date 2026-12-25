---
description: Quick implementation for trivial changes — combines plan, code, and test in one step
agent: developer
---

The **spec_id or task name** is: `$ARGUMENTS`

This is a **quick fix** — combine plan, code, and test in one step.

- If `$ARGUMENTS` identifies a spec, read the canonical spec from `docs/specs/` (`Spec-<NN>.md` for `SPEC-<NN>` IDs; `<spec_id>.md` for other IDs). Treat the canonical spec as authoritative when both exist.
- Create a minimal inline plan (no separate file needed).
- Implement the change with unit tests.
- Run the test suite and report results.
- Log spec-associated work to `artifact/$ARGUMENTS/worklog.md`. For an unassociated quickfix, use the supplied task name or derive a concise kebab-case name and log to `artifact/task/<task-name>/worklog.md`. Honor a one-time requested worklog path only for that request and report the actual path.

**Use this ONLY for changes that are:**
- Under 50 lines of code diff.
- No new API surfaces.
- No architectural decisions.
