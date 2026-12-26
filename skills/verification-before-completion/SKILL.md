---
name: verification-before-completion
description: Use when about to claim work is complete, fixed, passing, or ready to commit, push, or hand off — requires fresh verification evidence from commands you ran against the current tree. Not for defining quality thresholds, setting up gates, or running the diff-scoped floor guard (use quality-constraints).
---

# Verification Before Completion

Evidence before claims, always. If you did not run the check against the current state of the work, you cannot say it passes.

Announce at the start: "I'm using the verification-before-completion skill before claiming this is done."

## The Gate

Before any status claim, satisfaction, commit, push, PR, or handoff:

1. **Identify** the claim: "tests pass", "bug fixed", "build works".
2. **Find** the project's own command that proves it.
3. **Run** the full command fresh against the current working tree. Do not reuse an earlier run or a partial subset.
4. **Read** the whole output and the actual exit code.
5. **State** the claim with the evidence. If the check failed or did not run, say so.

Skipping a step is not verification.

## Evidence Vocabulary

Use exactly one label per check:

| Label | Meaning |
|-------|---------|
| `PASS` | Ran now, observed exit code 0, output confirms the claim. |
| `FAIL` | Ran now, observed non-zero exit code or failing output. |
| `BLOCKED` | Could not run: missing dependency, no access, environment not ready. |
| `NOT APPLICABLE` | The check cannot be affected by this change, with the reason. |
| `unverified` | Not run yet. Never use as a success label. |

- A required check that is `FAIL` or `BLOCKED` means not ready. `BLOCKED` is not a pass; name the missing prerequisite and the next permitted step.
- Never report an unexecuted check as `PASS`. Do not infer one check from another: "lint passed" is not "build passed".
- Read the exit code from the command itself, not from a log summary, a piped wrapper, or an assumption. Make sure pipelines preserve the real status.
- Report what the output showed: counts, errors, warnings, coverage. Summarize only after capturing the status.
- When a subagent or another agent reports success, check the diff and rerun the verification yourself.

## Checks Any Change Needs

Use the project's own recorded commands (`docs/constraints.md`, `AGENTS.md`, `README.md`, build config). Do not invent commands. If none is recorded, find the project's configured script; if none exists, report `BLOCKED` and name the gap.

| Check | Proves |
|-------|--------|
| Tests | Behavior still works and the change is covered. Run the related suite at minimum; run the full suite before handoff. |
| Lint / typecheck | The code satisfies the project's rules and types. |
| Build | The artifact compiles and bundles. |

Only mark a check `NOT APPLICABLE` when the change genuinely cannot affect it, and say why. "Nothing to check" is not a reason.

- For a bug fix, rerun the reproduction that failed before the fix and confirm it passes now.
- For a new test, confirm it fails without the fix (red-green) when the environment allows it; see `skills/tdd/SKILL.md`.
- For a report-reading gate, a scanner error or unreadable report is `FAIL` or `BLOCKED`, never `PASS`.

## Report Format

End with a short report naming each check, label, command, and evidence:

```
Tests:      PASS     npm test            (42/42 passed)
Typecheck:  PASS     npm run typecheck   (exit 0)
Lint:       FAIL     npm run lint        (2 errors in src/a.ts)
Build:      BLOCKED  not run             (missing node_modules)
Overall:    NOT READY
```

Say overall `READY` only when every required check is `PASS` or a justified `NOT APPLICABLE`. Do not call work "done", "complete", "fixed", "working", or "good" before that point.

## Target Acceptance

If the task requires a deployed or external environment, report it separately from local checks: environment, installed version, evidence. Local `PASS` does not prove the target works. Do not touch production or external systems without authorization; if access is missing, report `BLOCKED` and the next permitted step.

## Rationalization Prevention

| Excuse | Reality |
|--------|---------|
| "Should work now" | Run the check; confidence is not evidence. |
| "I'm confident" | Confidence is not evidence. |
| "Linter passed" | Lint is not build or tests. |
| "I ran it earlier" | Earlier is stale; the tree changed since. |
| "Partial check is enough" | Partial proves one slice, not the claim. |
| "The subagent said it passed" | Verify the diff and rerun the check. |
| "Just this once" | No exceptions. |
| "The output looked clean" | Read the exit code; logs can look clean on failure. |
| "Different wording, so the rule doesn't apply" | Paraphrases count. Spirit over letter. |

## Red Flags

Stop and run the check when you catch yourself:

- Using "should", "probably", "seems to", "looks right".
- Saying "Done", "Perfect", "Great", "Fixed" before verification.
- About to commit, push, open a PR, or hand off.
- Reporting a result from memory, another tool, or an earlier tree state.
- Treating `BLOCKED` or `unverified` as good enough to move on.

---
