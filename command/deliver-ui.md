---
description: Run the full UI spec-to-slice delivery pipeline in auto mode
---

Run the complete **UI slice plan → per-slice delivery → UI conformance review → app verification** pipeline for: `$ARGUMENTS`

This command runs in **auto mode** only: there are NO interactive approval gates between stages or slices. Do not route to the `product`, `planner`, or `developer` agents — execute in the current session. Task execution is **Native**: the session implements every task itself, task by task, walking plan checkboxes in order.

This command file is the binding specification for the pipeline's behavior.

## Stage 0 — Validate Input and Resolve Project Root (fail-closed, before ANY write)

1. **Argument validation.** `$ARGUMENTS` must be exactly one token matching `UISPEC-[0-9]{2}` (case-insensitive; normalize to uppercase, e.g. `uispec-03` → `UISPEC-03`). Reject and stop — naming the rejected argument — if it is empty, contains whitespace or multiple tokens, path separators (`/` or `\`), `..`, or anything else not matching the pattern. Never interpret the argument as a filesystem path.
2. **Project-root resolution.** The project root is the single directory — searched among the current directory, its ancestors, and the immediate child directories of each — that simultaneously contains all four markers: `docs-ui/specs/`, `docs-ui/slices/`, `artifact/prompts/`, `backend/`. `frontend/` is deliberately NOT a marker because the first run may create it. If zero or more than one such directory is found, stop and report exactly what was found. All further paths are relative to this root.
3. **Spec existence.** Require `docs-ui/specs/<UISPEC-NN>.md` (e.g. `UISPEC-03` → `docs-ui/specs/UISPEC-03.md`). If absent, stop and report the exact missing path. Never substitute a "closest" spec and never author a UI spec.

If any Stage 0 check fails: stop before creating or modifying any file.

## Stage 0b — Preflight Required Inputs (fail-closed, before ANY write)

Verify every path below exists (relative to the project root). Where a legacy fallback is named, use the canonical path when present and the fallback otherwise. If any required path is missing, record the blocking path in `artifact/<UISPEC_ID>/worklog.md` **only if that worklog already exists** (never create the worklog just to record a preflight failure), report the missing path, and stop. Do not produce partial output.

- **Prompt templates:** `artifact/prompts/UI-slice-plan-creation.md`, `artifact/prompts/UI-slice-creation.md`, `artifact/prompts/UI-code-review.md`
- **UI plan and docs:** `docs-ui/specs/ui-spec-plan.md`, `docs-ui/frontend-hld.md`, `docs-ui/frontend-lld.md`, `docs-ui/screen-specs/README.md`, `docs-ui/ui-component-catalog.md`, `docs-ui/ui-design-tokens.md`, `docs-ui/implementation-backlog.md`
- **Backend & domain:** `backend/docs/swagger.json`, `docs/glossary.md` (legacy fallback: `docs/ubiquitous-language-dictionary.md`), `docs/state-machines/01-overview.md`, `docs/requirements/requirements-catalog.md` (legacy fallback: `docs/PRD/00-README.md`)

`frontend/` may be absent. `../legacy-ui/` is an optional read-only reference; its absence is disclosed but not blocking.

## Stage 0c — Resolve Path Variables and Announce State

Resolve these once and reuse everywhere. When submitting a prompt template, substitute every `{{...}}` placeholder by exact string replacement — no unresolved `{{...}}` may ever reach generation.

| Variable | Value |
|---|---|
| `{{UI_SPEC_ID}}` | the validated argument (e.g. `UISPEC-03`) |
| `{{UI_SPEC_NUMBER}}` | the two-digit spec number (`UISPEC-03` → `03`) |
| `{{UI_SPEC_NAME}}` | the UI spec document's title (first `#` heading text, after the ID) |
| `{{UI_SPEC_PATH}}` | `docs-ui/specs/<UISPEC-NN>.md` |
| `{{UI_SPEC_PLAN_PATH}}` | `docs-ui/specs/ui-spec-plan.md` |
| `{{SLICE_PLAN_PATH}}` | `docs-ui/slices/<UISPEC_NN>/slice-plan.md` |
| `{{SLICE_DOCUMENTS_PATH}}` | `docs-ui/slices/<UISPEC_NN>/` |
| `{{IMPLEMENTATION_PLANS_PATH}}` | `artifact/<UISPEC_NN>/` |
| `{{FRONTEND_HLD_PATH}}` | `docs-ui/frontend-hld.md` |
| `{{FRONTEND_LLD_PATH}}` | `docs-ui/frontend-lld.md` |
| `{{SCREEN_SPECS_PATH}}` | `docs-ui/screen-specs/` |
| `{{SCREEN_SPEC_COVERAGE_PATH}}` | `docs-ui/screen-specs/README.md` |
| `{{COMPONENT_CATALOG_PATH}}` | `docs-ui/ui-component-catalog.md` |
| `{{DESIGN_TOKENS_PATH}}` | `docs-ui/ui-design-tokens.md` |
| `{{UI_BACKLOG_PATH}}` | `docs-ui/implementation-backlog.md` |
| `{{API_CONTRACT_PATH}}` | `backend/docs/swagger.json` |
| `{{REQUIREMENTS_PATH}}` | resolved requirements catalog (`docs/requirements/requirements-catalog.md`; legacy fallback `docs/PRD/00-README.md`) |
| `{{DOMAIN_DICTIONARY_PATH}}` | resolved domain glossary (`docs/glossary.md`; legacy fallback `docs/ubiquitous-language-dictionary.md`) |
| `{{STATE_MACHINE_OVERVIEW_PATH}}` | `docs/state-machines/01-overview.md` |
| `{{FRONTEND_REPO_PATH}}` | `frontend/` (may be absent on the first run) |
| `{{LEGACY_UI_PATH}}` | `../legacy-ui/` (read-only reference) |
| `{{REVIEW_OUTPUT_PATH}}` | `artifact/<UISPEC_ID>/ui-review.md` |
| `{{APP_VERIFICATION_OUTPUT_PATH}}` | `artifact/<UISPEC_ID>/app-verification.md` |

Per-slice variables (`{{UI_SLICE_ID}}`, `{{UI_SLICE_NAME}}`, `{{UI_SLICE_PLAN_ROW}}`, `{{UI_SLICE_OUTPUT_PATH}}`, `{{IMPLEMENTATION_PLAN_PATH}}`) are defined in Stage 2b.

Before any write, announce the **state summary**, containing exactly:

1. Resolved project root (absolute path) and the validated `{{UI_SPEC_ID}}` / `{{UI_SPEC_PATH}}` / `{{UI_SPEC_NAME}}`.
2. Whether `{{SLICE_PLAN_PATH}}` exists (reused) or will be generated (Stage 1).
3. Whether `frontend/package.json` exists (delivery) or the first slice must scaffold `frontend/`.
4. The validated execution order: each slice as `UISLICE-NN.M → slice-NN-K` with its stage status (slice document / implementation plan / tasks / completion).
5. The earliest incomplete stage and the exact next artifact path to be produced.
6. Verification readiness: whether the e2e harness (`frontend/e2e/`, `frontend/playwright.config.ts`, `tools/frontend-e2e.sh`, `tools/flows/`) is present, and whether the backend answers `/ping` (`200` = live, anything else = Stage 4 will attempt one bring-up).
7. Mode reminder: auto, Native execution, human-owned device demo, stop conditions active.

## Drift Controls (binding on every stage)

Long sessions erode fidelity to the spec and plan. These rules are mandatory at every stage; violating any of them is a **drift alarm** (see Stop Conditions).

1. **Re-anchor before acting.** Before implementing each task, re-read the task's section in the implementation plan file and the relevant slice-document/spec section from disk. Never implement from memory of an earlier read — the files are the only authority, and a fresh read is cheap.
2. **Cite the plan in every worklog entry.** Each task's worklog entry must name the plan file, task number, and the deliverable text it executed. If you cannot cite the exact plan text you are executing, you have drifted: STOP and report instead of continuing.
3. **Keep the context lean.** Read files with targeted, scoped reads (grep, line ranges) rather than whole-file dumps; never paste an entire spec, slice plan, or plan into conversation text; use template substitution rather than manual copying.
4. **Verify before ticking.** Tick a task's checkbox only after re-reading the task's expected deliverable in the plan and comparing it against what was actually done. A checkbox is a verified statement, not an intention. Never tick the human-owned device-demo DoD item.
5. **Respect the relay pattern.** Prefer ending the session at a worklog checkpoint over continuing with a bloated context. The pipeline is resumable by design: a fresh session re-running `/deliver-ui` continues exactly where the worklog says. Finish the current task before any session end or compaction.

## Stage 1 — UI Slice Plan (skip if present)

If `{{SLICE_PLAN_PATH}}` exists, report it as reused and skip to Stage 2. Otherwise:

1. Load `artifact/prompts/UI-slice-plan-creation.md`.
2. Substitute all Stage-1 variables (`{{UI_SPEC_ID}}`, `{{UI_SPEC_NAME}}`, `{{UI_SPEC_PATH}}`, `{{UI_SPEC_PLAN_PATH}}`, the UI doc paths, the backend/domain paths, and `{{UI_SLICE_PLAN_OUTPUT_PATH}}` = `{{SLICE_PLAN_PATH}}`).
3. Generate the slice plan from `{{UI_SPEC_PATH}}` plus the UI documentation set, following the template's three-phase process, decomposition rules, output structure (Parts 1–3), and sizing guardrails **verbatim**.
4. Save only to `{{SLICE_PLAN_PATH}}`.
5. Immediately apply Stage 2a's cross-checks to the freshly generated plan. If any fail, the generated plan is defective: stop as a spec gap, report the defect, and leave the file on disk for user inspection — do not regenerate silently and do not enter the slice loop.
6. Record the artifact in the worklog and registry (see State Updates).

## Stage 2 — Per-Slice Loop

### 2a. Execution order (deterministic)

Parse `{{SLICE_PLAN_PATH}}` and assign authority per part:

- **Part 3 "Recommended implementation sequence"** is the sole authority for ORDER.
- **Part 1 matrix** is the sole authority for slice IDs (`UISLICE-NN.M`), names, and ticket counts.
- **Part 2 detailed sections** are the sole authority for slice content.

Cross-checks before proceeding — all must hold:

1. Every matrix slice ID appears in the sequence **exactly once**.
2. Every ID named in the sequence exists as a matrix row **and** has a Part 2 detailed section.
3. Matrix row count == detailed-section count == sequence-entry count.

Follow the sequence in textual order; within a parallel group, keep the listed order. If any check fails — conflict, duplicate, or omission — STOP as a spec gap: quote the conflicting matrix/sequence/detailed lines with their headings, and wait for the user. Do not guess, renumber, or fall back to another ordering.

### 2b. Canonical slice identity

Keep the matrix's Slice ID as `{{UI_SLICE_ID}}` (e.g. `UISLICE-01.1`) in the document header for traceability only. Derive the canonical ordinal from the slice's **1-based position in the validated execution order**:

- `K` = position in the execution order, unpadded (first slice of `UISPEC-01` → `1`)
- `{{UI_SLICE_OUTPUT_PATH}}` = `docs-ui/slices/<UISPEC_NN>/slice-<NN>-<K>.md`
- `{{IMPLEMENTATION_PLAN_PATH}}` = `artifact/<UISPEC_ID>/plan-slice-<NN>-<K>.md`

Never use the matrix ID or its `M`-number in filenames — matrix numbering and sequence order may differ, and filenames must remain stable across regenerations of the slice plan. Record the mapping `{{UI_SLICE_ID}} → slice-<NN>-<K>` in the worklog for every slice.

### 2c. Earliest-incomplete-stage resolver (resume)

For each slice in order, the earliest incomplete stage wins:

1. Slice document missing → Stage 2d
2. Implementation plan missing → Stage 2e
3. Unchecked task in the plan, or unverified task completion → Stage 2f
4. No slice-completion worklog entry → Stage 2g

Task-completion rule (deterministic): a task is complete **only if** its checkboxes are ticked in the plan file **and** the worklog records its tests/lint passing. If a task's checkboxes are ticked but no worklog record exists, run that task's specified test/lint commands once: if they pass, append the missing worklog record and move on; if any fail, treat it as a failing gate under Stage 2f's bounded self-fix (the existing fix-round count from the worklog still applies).

Never advance to a later slice while an earlier slice is incomplete. Reuse existing documents/plans; never regenerate over an existing artifact. If a completed stage's artifact is corrupt or unusable, stop and report — do not silently regenerate.

### 2d. Slice document

Load `artifact/prompts/UI-slice-creation.md`, substitute `{{UI_SPEC_ID}}`, `{{UI_SPEC_NAME}}`, `{{UI_SPEC_PATH}}`, `{{UI_SLICE_ID}}`, `{{UI_SLICE_NAME}}`, `{{UI_SLICE_PLAN_ROW}}`, `{{UI_SLICE_PLAN_PATH}}`, `{{UI_SLICE_OUTPUT_PATH}}`, and all context variables, and follow the template's three-phase development process and 15-section final document structure exactly (including its Terms-to-Avoid and 3–8 ticket constraints). Save to `{{UI_SLICE_OUTPUT_PATH}}`.

Before recording completion of this stage, verify the saved document:

1. Its heading uses the canonical `{{UI_SLICE_ID}}` (never a bare ordinal).
2. All three development phases are present with their outputs displayed.
3. All 15 numbered sections of the template are present (Overview & User Goal through Definition of Done).
4. The work breakdown contains 3–8 candidate tickets.

If any check fails, fix the document once; if it still fails, stop and report. Then record the artifact in the worklog and registry, including the mapping `{{UI_SLICE_ID}} → slice-<NN>-<K>`.

### 2e. Implementation plan (writing-plans skill)

Announce: "I'm using the writing-plans skill to create the implementation plan." Load and follow `~/.config/opencode/skills/writing-plans/SKILL.md`: file-structure mapping under `{{FRONTEND_REPO_PATH}}`, bite-sized tasks with exact file paths/test steps, Review Focus section, and self-review checklist. Save to `{{IMPLEMENTATION_PLAN_PATH}}`.

**First-run scaffold:** if `frontend/package.json` does not exist, this first plan MUST include the scaffold as explicit tasks: Expo + TypeScript app, app identity from the HLD (iOS bundle ID, Android application ID, URL scheme, universal links), ESLint/Prettier/Jest, `tsc --noEmit` gate, and the `src/` skeleton (app, navigation, components, presentation, application, domain, infrastructure, features). Do not copy legacy source from `{{LEGACY_UI_PATH}}`; configuration and assets only, and never modify the legacy repository.

Auto mode: **pre-select Native** execution; do NOT ask the user to review the plan or choose an executor. After saving, record in the worklog: the plan path, the number of tasks it contains, and its Spec reference — these are the resume anchors for Stage 2c.

### 2f. Native task-by-task execution

Walk the plan's checkbox tasks in file order. For each unchecked task:

1. **Re-anchor (Drift Control 1):** re-read this task's section in the plan file from disk; quote its deliverable line in the announcement. Then announce the task and its deliverable.
2. Implement per the plan (exact file paths, code, tests) under `{{FRONTEND_REPO_PATH}}`, following `docs-ui/frontend-hld.md` layering, the project's coding/testing/security standards, and existing patterns.
3. Run the plan's automated gates; all must pass before proceeding. Default gate set when the plan does not narrow it: `tsc --noEmit`, the project lint command, and the unit/component test command; run token lint when configured.
4. Device execution is NOT a gate. Never attempt to launch a simulator, run Detox, or claim a device demo ran. Record the device demo as human-owned in the worklog.
5. Commit atomically at the plan's commit point with its conventional message — staging ONLY the paths the plan names. Inspect `git status --short` first; never `git add .`; never include unrelated staged changes; never commit this command file, prompt templates, or anything outside `frontend/` and the plan/worklog. Never create a branch, rewrite history, or push.
6. Tick the task's checkboxes in the plan file; append a dated worklog entry (files changed, gates run, commit, deviations, human-owned demo note).

**Bounded self-fix:** if a gate fails, diagnose and fix, then rerun the same gate. Persist the per-task fix-round count in the worklog so a resumed run cannot reset it. After **2 unsuccessful rounds total**: leave the task unchecked, record the failing command/output and repository state, and STOP.

**Spec-gap stop:** if the UI spec, slice plan, slice document, and code cannot resolve a requirement conflict, record the precise contradiction and source paths in the worklog, report it, and STOP (wait for the user). Never invent a business rule or backend behaviour.

**Destructive-operation stop:** before any destructive operation outside expected artifact outputs (force-push, deleting user data, modifying applied migrations), STOP and ask.

### 2g. Slice completion

A slice is complete only when every plan task is checked and all its automated gates passed. Append **completion evidence** to `artifact/<UISPEC_ID>/worklog.md`: the slice's `{{UI_SLICE_ID}} → slice-<NN>-<K>` mapping, the plan path, the number of tasks all checked, the gate commands run with their passing results, the commit list, and the human-owned device-demo note.

A slice that delivers or changes a user-facing screen is not complete until a `frontend/e2e` spec covers that screen's primary flow (or the worklog records the approved `Missing`/`Stub` backend dependency that blocks the only reachable path). Treat a missing spec as an unmet slice gate, not as a Stage 4 discovery. Update `artifact/registry.md`, then resolve the next slice via 2c. After the last slice, go to Stage 3.

## Stage 3 — UI Conformance Review (once per UI spec)

**Gate:** every slice in the validated order must have a completion worklog entry and passing gates; otherwise return to 2c. Never create the final review early.

Load `artifact/prompts/UI-code-review.md` and substitute `{{UI_SPEC_ID}}`, `{{UI_SPEC_NAME}}`, `{{UI_SPEC_PATH}}`, `{{UI_SPEC_PLAN_PATH}}`, `{{SLICE_PLAN_PATH}}`, `{{SLICE_DOCUMENTS_PATH}}`, `{{IMPLEMENTATION_PLANS_PATH}}`, the UI doc paths, the backend/domain paths, `{{FRONTEND_REPO_PATH}}`, `{{LEGACY_UI_PATH}}`, `{{REVIEW_OUTPUT_PATH}}`. The review must read repository files from disk — never request pasted snippets. Save the full report (all eight dimensions, verdict rules, and all five report sections) to `{{REVIEW_OUTPUT_PATH}}`.

**Verdict branch:**
- `Full UI Conformance` or `Minor Gaps` → review stage complete; record the recommendations checklist in the worklog, then go to Stage 4. The pipeline is **not** complete yet.
- `Critical Journey Missing` → record the verdict and report path in the worklog, STOP, and deliver the report. Fixes are a follow-up run chosen by the user; never auto-implement review recommendations.

**Freshness/idempotence:** a review counts as current only if the worklog records it after the last completed slice with no later implementation/task entry. If a later implementation entry exists, rerun the review rather than claiming completion from a stale report. On re-invocation of a fully delivered UI spec: report no incomplete slices, reuse the current review, and create no duplicate artifacts or commits.

## Stage 4 — App Verification (once per UI spec)

A delivered spec is not verified by its unit tests alone. This stage runs the delivered app and the live API before the pipeline may report completion.

**Gate:** Stage 3 must have a `Full UI Conformance` or `Minor Gaps` verdict. A `Critical Journey Missing` verdict stops the pipeline at Stage 3; never run Stage 4 to mask it.

1. **Harness preflight.** Require `frontend/package.json`, `frontend/playwright.config.ts`, `frontend/scripts/serve-web.mjs`, `frontend/scripts/e2e-build.mjs`, at least one `frontend/e2e/**/*.spec.ts`, `tools/frontend-e2e.sh`, and `tools/flows/`. If the harness is absent because this is the repository's first `frontend/` delivery, add it to the current slice plan as explicit tasks — `make frontend-ci`, `make frontend-e2e`, and `make flow-all` targets, the Playwright config, the static web server with its `/v1` proxy, and one spec per delivered boot gate or screen — deliver it under Stage 2f gates, then return here. If the harness is absent for any other reason, record the exact missing path and STOP as a spec gap; never invent a substitute harness or claim a check ran.
2. **Backend reachability.** Probe `<API_BASE>/ping` (`http://localhost:8080/ping` unless `FLOW_BASE_URL`/`E2E_API_URL` overrides it). `/ping` answering `200` means live. Any other result: attempt exactly one bring-up — `make dev-up`, `make migrate-up`, `make service-up` — then re-probe for up to 120 seconds. Still not `200`: record the blocker, report it, and STOP. Never evaluate `/health` for liveness; it can report dependencies that are intentionally unconfigured in a local environment, so treat it as advisory only.
3. **Run these commands in order.** Capture each exit code and the tail of its output. A check passes only on exit code `0`.
   - `make frontend-ci` — typecheck, lint, token lint, unit/component tests.
   - `make flow-all` — API journeys against the running service.
   - `make frontend-e2e` — exports the app for web and drives it in Chromium against live `/v1`.
   Never narrow, replace, or reorder these commands, and never mark a stage passed from a previous run's output.
4. **Screen coverage check.** For every user-facing screen this spec's slices added or changed, confirm a `frontend/e2e` spec exercises its primary flow, or that its only reachable path is blocked by a `Missing`/`Stub` backend capability the UI spec already approved (record that dependency instead). A delivered screen with no spec is a gap: write the spec, re-run `make frontend-e2e`, and record it as a deviation.
5. **Bounded self-fix.** Same rule as Stage 2f: diagnose, fix, rerun the same command. Persist the fix-round count per command in the worklog so a resumed run cannot reset it. After **2 unsuccessful rounds total**, record the failing command and output, leave the verification incomplete, and STOP.
6. **Record.** Write the report to `{{APP_VERIFICATION_OUTPUT_PATH}}` with: the resolved API base and project root, the harness paths used, each command with its exit code and output tail, the screen-to-spec coverage table, deviations (including any spec added at step 4), and the terminal status (`verified` / `blocked` / `failed`). Append a dated worklog entry and add the registry row.

**Idempotence:** on re-invocation, a verification report counts as current only if the worklog records it after the last implementation entry and no gate has been rerun with different results since. Otherwise rerun Stage 4 rather than citing a stale report. A re-run with unchanged inputs must not create a duplicate artifact — update the existing report instead.

**Device demo is still human-owned.** A passing Stage 4 never ticks the device-demo DoD item; simulators, Detox, and physical devices are outside this pipeline.

## State Updates (after every stage)

Append the artifact path and outcome to `artifact/<UISPEC_ID>/worklog.md` (create it before the first write if absent) and add/update its row in `artifact/registry.md`, preserving the existing table columns and rows exactly — never delete or reorder existing rows. Registry rows must exist for: the slice plan, **each** slice document, **each** implementation plan, the per-spec worklog, (after Stage 3) the UI conformance review, and (after Stage 4) the app verification report.

At pipeline end — any outcome (complete, stopped, or Critical verdict) — append a **final dated worklog entry** recording: stages run and skipped, tests written and results, the Stage 4 command results, commits made, deviations and assumptions, the human-owned device demo, and the terminal status. Report the pipeline as complete **only when the verdict permits it and Stage 4 reported `verified`**; a stopped, Critical-verdict, or unverified run is reported as incomplete with the exact stage/task where it stopped.

## Stop Conditions (always stop and wait — never skip, never decide)

(a) missing/absent UI spec, invalid argument, or unresolved project root; (b) automated gates red after 2 self-fix rounds; (c) spec gap or contradiction requiring a product/UX/backend decision — including an unapproved Missing/Stub backend dependency; (d) destructive-operation risk; (e) `Critical Journey Missing` review verdict; (f) **drift alarm** — any Drift Controls violation, e.g. a task whose plan text cannot be cited from a fresh read; (g) **app verification blocked** — the e2e harness is missing and cannot be delivered in this run, the backend is still not answering `/ping` after one bring-up attempt, or a Stage 4 command is red after 2 self-fix rounds.

## Final Report

Summarize: stages run and skipped, files changed, tests written and results, the Stage 4 app verification (each command with its exit code, the screen-to-spec coverage result, and the report path), commits made, deviations and assumptions, the human-owned device demo, and — if stopped — the exact stage/task where execution stopped and what is needed to resume. State "pipeline complete" only when the review verdict permits it and Stage 4 reported `verified`.
