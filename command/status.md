---
description: Show the current status of a spec and its artifacts
agent: product
---

The **spec_id** is: `$ARGUMENTS`

Show the current status of the specification or standalone slice and its artifacts.

1. **Read the Spec or Slice**: Read `docs/specs/Spec-<NN>.md` for a `SPEC-<NN>` ID (e.g. `SPEC-03` → `docs/specs/Spec-03.md`); for other IDs use `docs/specs/<spec_id>.md`. For a standalone slice (`SLICE-<NN>`), read `docs/slices/standalone/SLICE-<NN>.md` instead and label the progress line **Slice**. Extract `status` from the selected file's YAML frontmatter and report which path was used.
2. **Check Artifacts**: Check canonical named files under `artifact/$ARGUMENTS/`:
   - `research.md`
   - `recommendation.md` (read its `Status` if present)
   - `plan.md`
   - `worklog.md`
   - `handoff.md` (optional context-switch note with goal, scope, decisions, files, checks, and next action; if present, read it and flag any claim that no longer matches the repository)
   - For a standalone slice, also check `artifact/task/<task-name>/intake.md` when the intake record names the slice.

3. **Determine Code/Tests Status**: Look at the plan and check if the code and tests mentioned there have been created in the repository. If a handoff exists, use it as a pointer, not proof; verify checks and files against the current repository state.

4. **Output Dashboard**: Display a dashboard-style summary exactly like this:

```markdown
# Status: $ARGUMENTS

## Progress
- [ ] **Spec**: {status} — {selected canonical or legacy path}
- [ ] **Research**: {status and selected path, or not started}
- [ ] **Recommendation**: {status and selected path, or not started}
- [ ] **Plan**: {status and selected path, or not started}
- [ ] **Worklog**: {selected path, or not started}
- [ ] **Handoff**: {selected path, or not started}
- [ ] **Code**: {status} (e.g., in-progress, not started)
- [ ] **Tests**: {status}

## Next Steps
{Recommend the next agent to run based on what is missing or in-progress. E.g., "Run /code $ARGUMENTS to implement the plan."}
```

Use ✅ for completed/approved, 🔄 for in-progress/draft, and ❌ for not started. Mention that an optional handoff file at `artifact/<spec_id>/handoff.md` should be written before a context switch.
