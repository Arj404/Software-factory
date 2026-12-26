---
description: Run the full delivery pipeline for one unit of work — spec (if missing) → implementation plan → implement tasks one by one
agent: developer
---

Run the full **spec → plan → implement** pipeline for: `$ARGUMENTS`

## Argument Parsing

`$ARGUMENTS` format: `<spec_id> [source reference...] [--auto]`

- `<spec_id>` — e.g. `SPEC-03-SLICE-04` or any spec identifier.
- `source reference` (optional) — where requirements come from when the spec does not exist yet. May be a slice-plan path plus slice/ticket ID (e.g. `docs/slices/SPEC-03/slice-plan.md SLICE-04`), a ticket ID, or a free description.
- `--auto` (optional flag) — fully autonomous mode: skip interactive gates, auto-approve, execute all tasks.

If no source reference is given and no spec exists, STOP and ask the user for the requirements source.

## Mode Semantics

- **Gated mode (default):** stop at the spec-approval gate and the plan-review gate and ask the user via the `question` tool before proceeding. This mirrors the Product/Planner/Developer agent contracts.
- **`--auto` mode:** do not stop for approval. Record every skipped gate explicitly:
  - Spec frontmatter: `status: approved`, `approved_by: auto-pipeline (--auto)`, `approved_date: <today>`, plus a Changelog entry noting auto-approval and the source reference used.
  - Announce plan auto-approval in the conversation and in the plan document header.
  - STILL STOP on: test/lint failures you cannot fix, spec gaps (per the Developer agent's spec feedback loop), or any destructive git operation.

## Stage 0 — Resolve State

1. Resolve the upstream document. For a `SPEC-<NN>` or other spec ID, check `docs/specs/Spec-<NN>.md`; for a standalone slice (`SLICE-<NN>`), check `docs/slices/standalone/SLICE-<NN>.md`. Record which path was used and whether it exists and its `status`. Never create a spec for a `SLICE-<NN>` ID and never treat a slice as a spec.
2. Check `artifact/<spec_id>/plan.md` (or any `artifact/<spec_id>/plan-*.md` — if several exist, ask the user which one in gated mode; in `--auto` use the latest).
3. Check `artifact/<spec_id>/worklog.md` for prior execution state to support resume.
4. Announce the resolved plan: which stages will run, which will be skipped, which mode is active.

## Stage 1 — Spec (only if spec missing or still `draft` without approval)

**Standalone slice:** when the ID is `SLICE-<NN>`, Stage 1 does not create a spec. Use the existing slice document as the upstream artifact: in gated mode require `status: approved` (or run its approval gate per `skills/writing-slice/SKILL.md`); in `--auto` mode record auto-approval in the slice document header when it is still `draft`. Then continue to Stage 2 with the slice document in place of the spec.

**Spec IDs:** load and follow `skills/writing-spec/SKILL.md` as the single source of truth for discovery inputs, template, and completeness review:

- Discover context: `artifact/context/overview.md`, `artifact/context/paths.md`, project-root `/docs`, and the supplied source reference (read the referenced slice plan / ticket and extract exactly that slice's requirements — not the whole epic).
- Write the spec to `docs/specs/Spec-<NN>.md` with `status: draft`.
- In **gated mode**: grill per `skills/grilling/SKILL.md`, then run the formal approval gate. Do not proceed without approval.
- In **`--auto` mode**: do NOT grill the user. Instead, resolve open questions from the source reference and project context where possible; for anything genuinely unresolvable, document it as an explicit assumption in the spec's Assumptions section (never invent business requirements). Then set approval metadata as described under Mode Semantics.

## Stage 2 — Implementation Plan

Announce: "I'm using the writing-plans skill to create the implementation plan." Load and follow `skills/writing-plans/SKILL.md`:

- Plan location: `artifact/<spec_id>/plan.md`, or `artifact/<spec_id>/plan-<slice-or-ticket-ref>.md` when the user supplied a slice/ticket reference (matching the existing `plan-slice-XXX-XX.md` convention). For a standalone slice, use `artifact/SLICE-<NN>/plan.md`.
- Research the codebase first (read-only) before writing tasks. Tasks must be bite-sized, independently testable, with exact file paths, test steps, and commit points.
- In **gated mode**: present the plan and wait for user review/confirmation before implementation.
- In **`--auto` mode**: self-review the plan against the skill's quality checklist, then proceed.

## Stage 3 — Implement Tasks One by One

For each task in the plan, in order:

1. **Task checkpoint:** state which task you are starting and what its deliverable is.
2. **Implement** the task per the plan, following existing project patterns, the shared coding/testing/security standards, and `skills/tdd/SKILL.md`. Write the failing test first and then the smallest implementation that passes it.
3. **Verify:** run the relevant test suite and linters for touched files. All must pass before moving on.
4. **Commit** atomically with a conventional message (`feat:`, `fix:`, `refactor:`) referencing the task.
5. **Record progress:** mark the task complete in the plan file (checkbox) and append a dated entry to `artifact/<spec_id>/worklog.md` (files changed, tests, status, deviations).
6. **On failure:** retry once after diagnosing; if still failing, STOP, report the failing task, what was tried, and the current repo state. Do not leave the tree dirty — stash or commit a `wip:` marker commit and say so.

## Stage 4 — Wrap-up

1. Update `artifact/registry.md`: add or update the row for the plan artifact with status and date (match the existing table format exactly).
2. Summarize: stages executed, files changed, tests written and results, commits made, deviations and assumptions (especially any made under `--auto`), and any remaining tasks or failed gates.
