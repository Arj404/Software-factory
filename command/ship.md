---
description: Prepare a release for a spec or slice, run the pre-launch checklist, and draft the PR with evidence
agent: developer
---

Prepare a release for: `$ARGUMENTS`

- Resolve `$ARGUMENTS` to the work being shipped:
  - `SPEC-<NN>` → `docs/specs/Spec-<NN>.md`, plans and worklog under `artifact/<spec_id>/`
  - spec slice id or path → `docs/slices/<SPEC_ID>/slice-<NNN>-<0N>.md`, with its plan under `artifact/<spec_id>/`
  - standalone slice `SLICE-<NN>` → `docs/slices/standalone/SLICE-<NN>.md`, plans and worklog under `artifact/SLICE-<NN>/`
  - task name → `artifact/task/<task-name>/worklog.md`
  If none matches or the argument is empty, ask the user which spec, slice, or task to ship and stop.
- Read the spec or slice, its implementation plan, and its worklog. Collect the commits, tests, and verification evidence already recorded. Then inspect the repository state: current branch, `git status --short`, and commits ahead of the default branch.
- Load and follow the `shipping-and-launch` skill.
- Re-run the repository's test, lint, type-check, and build commands on the current commit. Record each exact command with its exit code and output summary. Do not reuse an earlier result as current evidence.
- Run every item in the `shipping-and-launch` skill's `references/pre-launch-checklist.md` against repository evidence. Mark unverifiable items as not verified with the reason. Never check an item you did not confirm. Apply `instructions/testing.instructions.md`, `instructions/security.instructions.md`, `instructions/observability.instructions.md`, and `instructions/devops.instructions.md`.
- Check the error budget and write the staged rollout plan and rollback plan for this release.
- Draft the PR description from the `shipping-and-launch` skill's `references/pr-description-template.md`: Summary, Evidence with concrete before/after, Rollback note, and Merge Danger (one-way or two-way door, blast radius).
- Present the checklist result, rollout plan, rollback plan, and drafted PR body. Ask for explicit approval with the `question` tool before any push, PR creation, remote comment, or deploy action. Wait for the answer.
- Never merge the PR, never enable auto-merge, and never force-push. Leave the PR open for a human to merge.
- Report the files changed, commands run with results, checklist gaps, and the final PR body or the location where it was saved.
