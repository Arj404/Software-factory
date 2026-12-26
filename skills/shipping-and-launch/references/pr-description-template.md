# PR Description Template

Use this structure for the PR body. Keep prose brief, skip preambles, and use the domain language from `docs/glossary.md`.

```markdown
## Summary

<diagram, diff sketch, or tree>

## Evidence

- **Before:** <screenshot/output/failing test run>
  **After:** <screenshot/output/passing test run>

## Rollback

<how to reverse the change, flags to disable, migration down path, data considerations>

## Merge Danger

**Door:** <one-way or two-way>

<optional: why>

**Blast Radius:** <one-word description>

<optional: potential ramifications of merge>
```

## Summary

Pick the smallest view that makes the key point clear. Use one or a few of these, not all of them:

- **Pseudocode** for logic or an algorithm:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- **Call tree** for runtime control flow:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- **Component tree** for UI structure, with state and module boundaries that matter:

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- **File tree** for responsibility or layout changes:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- **Mermaid** for component interaction, control flow, or data flow.
- **Diff** when the surrounding shape already exists and the change is the point:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- **Whole block** when most of it is new or omitted context would hide ownership or order.

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to explain the change.

## Evidence

Show concrete before and after evidence:

- **Screenshots** are strongest when the change is visual and the environment supports capturing them.
- **Execution output** is strong for behavior changes: the failing test or failing command before, the passing run after.
- Do not claim a result you did not observe on the current commit.

## Rollback

State how to reverse the change and how long it takes:

- Feature flag to disable, or commit to revert.
- Migration down path and whether data is preserved.
- Any manual step or runbook link.

## Merge Danger

- **Door** — one-way changes are hard or impossible to reverse (drops, destructive migrations, external contracts, data deletion). Two-way changes are cheap to roll back.
- **Blast Radius** — the potential impact or scope: layout shift, consumer breakage, traffic path, affected services, mobile responsiveness.
