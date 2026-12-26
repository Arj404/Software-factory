---
description: Run the full spec-to-slice delivery pipeline in auto mode
---

Run the complete **spec → slice plan → per-slice delivery → comparative review → runtime verification** pipeline for: `$ARGUMENTS`

This command runs in **auto mode** only: there are NO interactive approval gates between stages or slices. Do not route to the `product`, `planner`, or `developer` agents — execute in the current session. Task execution is **Native**: the session implements every task itself, task by task, walking plan checkboxes in order.

This command file is the binding specification for the pipeline's behavior.

## Stage 0 — Validate Input and Resolve Project Root (fail-closed, before ANY write)

1. **Argument validation.** `$ARGUMENTS` must be exactly one token matching `SPEC-[0-9]{2}` (case-insensitive; normalize to uppercase, e.g. `spec-03` → `SPEC-03`). Reject and stop — naming the rejected argument — if it is empty, contains whitespace or multiple tokens, path separators (`/` or `\`), `..`, or anything else not matching the pattern. Never interpret the argument as a filesystem path.
2. **Project-root resolution.** The project root is the single directory — searched among the current directory, its ancestors, and the immediate child directories of each — that simultaneously contains all four markers: `docs/specs/`, `docs/slices/`, `artifact/prompts/`, `backend/`. If zero or more than one such directory is found, stop and report exactly what was found. All further paths are relative to this root.
3. **Spec existence.** Require `docs/specs/Spec-<NN>.md` (e.g. `SPEC-03` → `docs/specs/Spec-03.md`). If absent, stop and report the exact missing path. Never substitute a "closest" spec.

If any Stage 0 check fails: stop before creating or modifying any file.

## Stage 0b — Preflight Required Inputs (fail-closed, before ANY write)

Verify every path below exists (relative to the project root). Where a legacy fallback is named, use the canonical path when present and the fallback otherwise. If any required path is missing, record the blocking path in `artifact/<SPEC_ID>/worklog.md` **only if that worklog already exists** (never create the worklog just to record a preflight failure), report the missing path, and stop. Do not produce partial output.

- **Prompt templates:** `artifact/prompts/Slice-plan-creation.md`, `artifact/prompts/Slice-creation.md`, `artifact/prompts/Spec-code-review.md`
- **Upstream context:** `docs/requirements/requirements-catalog.md` (legacy fallback: `docs/PRD/00-README.md`), `docs/architecture/high-level-design.md`, `docs/architecture/low-level-design.md`, `docs/adr/README.md`, `docs/state-machines/01-overview.md`, `docs/glossary.md` (legacy fallback: `docs/ubiquitous-language-dictionary.md`), `docs/event-storming.md`
- **Codebases:** `../legacy-app/` (legacy codebase, read-only reference) and `backend/` (greenfield codebase, Go module declared in `backend/go.mod`)

## Stage 0c — Resolve Path Variables and Announce State

Resolve these once and reuse everywhere. When submitting a prompt template, substitute every `{{...}}` placeholder by exact string replacement — no unresolved `{{...}}` may ever reach generation.

| Variable | Value |
|---|---|
| `{{SPEC_ID}}` | the validated argument (e.g. `SPEC-03`) |
| `{{SPEC_NUMBER_PADDED}}` | zero-padded 3-digit spec number (`SPEC-03` → `002`) |
| `{{SPEC_PATH}}` | `docs/specs/Spec-<NN>.md` |
| `{{SPEC_TITLE}}` | the spec document's title (first `#` heading text) |
| `{{SLICE_PLAN_PATH}}` | `docs/slices/<SPEC_ID>/slice-plan.md` |
| `{{SLICE_DOCUMENTS_PATH}}` | `docs/slices/<SPEC_ID>/` |
| `{{REQUIREMENTS_PATH}}` | resolved requirements catalog (`docs/requirements/requirements-catalog.md`; legacy fallback `docs/PRD/00-README.md`) |
| `{{HIGH_LEVEL_DESIGN_PATH}}` | `docs/architecture/high-level-design.md` |
| `{{LOW_LEVEL_DESIGN_PATH}}` | `docs/architecture/low-level-design.md` |
| `{{ADR_INDEX_PATH}}` | `docs/adr/README.md` |
| `{{STATE_MACHINE_OVERVIEW_PATH}}` | `docs/state-machines/01-overview.md` |
| `{{DOMAIN_DICTIONARY_PATH}}` | resolved domain glossary (`docs/glossary.md`; legacy fallback `docs/ubiquitous-language-dictionary.md`) |
| `{{EVENT_STORMING_PATH}}` | `docs/event-storming.md` |
| `{{LEGACY_REPO_PATH}}` | `../legacy-app/` |
| `{{GREENFIELD_REPO_PATH}}` | `backend/` |
| `{{REVIEW_OUTPUT_PATH}}` | `artifact/<SPEC_ID>/comparative-review.md` |
| `{{RUNTIME_VERIFICATION_OUTPUT_PATH}}` | `artifact/<SPEC_ID>/runtime-verification.md` |

Per-slice variables (`{{SLICE_PLAN_ID}}`, `{{SLICE_ID}}`, `{{SLICE_DOCUMENT_PATH}}`, `{{IMPLEMENTATION_PLAN_PATH}}`) are defined in Stage 2b. If the slice plan does not exist yet, only Stage-1 variables are resolved at this point.

Before any write, announce the **state summary**, containing exactly:

1. Resolved project root (absolute path) and the validated `{{SPEC_ID}}` / `{{SPEC_PATH}}` / `{{SPEC_TITLE}}`.
2. Whether `{{SLICE_PLAN_PATH}}` exists (reused) or will be generated (Stage 1).
3. The validated execution order: each slice as `{{SLICE_PLAN_ID}} → {{SLICE_ID}}` with its stage status (slice document / implementation plan / tasks / completion).
4. The earliest incomplete stage and the exact next artifact path to be produced.
5. Verification readiness: whether the Go dev container answers (`docker compose exec dev true`), whether the backend answers `/ping`, and whether `tools/flows/` and the `backend-ci` / `backend-e2e` / `backend-swagger` / `flow-all` targets exist.
6. Mode reminder: auto, Native execution, stop conditions active.

## Drift Controls (binding on every stage)

Long sessions erode fidelity to the spec and plan. These rules are mandatory at every stage; violating any of them is a **drift alarm** (see Stop Conditions).

1. **Re-anchor before acting.** Before implementing each task, re-read the task's section in the implementation plan file and the relevant slice-document/spec section from disk. Never implement from memory of an earlier read — the files are the only authority, and a fresh read is cheap.
2. **Cite the plan in every worklog entry.** Each task's worklog entry must name the plan file, task number, and the deliverable text it executed. If you cannot cite the exact plan text you are executing, you have drifted: STOP and report instead of continuing.
3. **Keep the context lean.** Read files with targeted, scoped reads (grep, line ranges) rather than whole-file dumps; never paste an entire spec, slice plan, or plan into conversation text; use template substitution rather than manual copying. Large tool outputs are the main source of context rot — produce summaries, not dumps.
4. **Verify before ticking.** Tick a task's checkbox only after re-reading the task's expected deliverable in the plan and comparing it against what was actually done. A checkbox is a verified statement, not an intention.
5. **Respect the relay pattern.** Prefer ending the session at a worklog checkpoint over continuing with a bloated context. The pipeline is resumable by design: a fresh session re-running `/deliver` continues exactly where the worklog says. Never resist stopping to preserve "momentum" — the state is on disk, not in the conversation. Finish the current task before any session end or compaction.

## Stage 1 — Slice Plan (skip if present)

If `{{SLICE_PLAN_PATH}}` exists, report it as reused and skip to Stage 2. Otherwise:

1. Load `artifact/prompts/Slice-plan-creation.md`.
2. Substitute all Stage-1 variables.
3. Generate the slice plan from `{{SPEC_PATH}}` plus the seven upstream context files, following the template's decomposition rules, output structure (Parts 1–3), and sizing guardrails **verbatim**.
4. Save only to `{{SLICE_PLAN_PATH}}`.
5. Immediately apply Stage 2a's cross-checks to the freshly generated plan. If any fail, the generated plan is defective: stop as a spec gap, report the defect, and leave the file on disk for user inspection — do not regenerate silently and do not enter the slice loop.
6. Record the artifact in the worklog and registry (see State Updates).

## Stage 2 — Per-Slice Loop

### 2a. Execution order (deterministic)

Parse `{{SLICE_PLAN_PATH}}` and assign authority per part:

- **Part 3 "Recommended Implementation Sequence"** is the sole authority for ORDER.
- **Part 1 matrix** is the sole authority for Slice IDs (`{{SLICE_PLAN_ID}}`), names, and ticket counts.
- **Part 2 detailed sections** are the sole authority for slice content.

Cross-checks before proceeding — all must hold:

1. Every matrix Slice ID appears in the sequence **exactly once**.
2. Every ID named in the sequence exists as a matrix row **and** has a Part 2 detailed section.
3. Matrix row count == detailed-section count == sequence-entry count.

Follow the sequence in textual order; within a parallel group, keep the listed order. If any check fails — conflict, duplicate, or omission — STOP as a spec gap: quote the conflicting matrix/sequence/detailed lines with their headings, and wait for the user. Do not guess, renumber, or fall back to another ordering.

### 2b. Canonical slice identity

Keep the matrix's Slice ID as `{{SLICE_PLAN_ID}}` (e.g. `SPEC02-S1`) for traceability only. Derive the canonical identity from the slice's **1-based position in the validated execution order**:

- `{{SLICE_ID}}` = `SLICE-<SPEC_NUMBER_PADDED>-<0N>` (first slice of SPEC-02 → `SLICE-002-01`)
- `{{SLICE_DOCUMENT_PATH}}` = `docs/slices/<SPEC_ID>/slice-<NNN>-<0N>.md`
- `{{IMPLEMENTATION_PLAN_PATH}}` = `artifact/<SPEC_ID>/plan-slice-<NNN>-<0N>.md`

The ordinal `<0N>` is always the **position in the execution order**, zero-padded to two digits. Never use the matrix ID, its `S`-number, or its name in filenames — matrix numbering and sequence order may differ, and filenames must remain stable across regenerations of the slice plan. Record the mapping `{{SLICE_PLAN_ID}} → {{SLICE_ID}}` in the worklog for every slice.

**SPEC-01 compatibility alias:** for SPEC-01's first slice, if `artifact/SPEC-01/plan-slice-001-01.md` is absent but `artifact/SPEC-01/plan.md` exists and identifies SLICE-001-01, treat `plan.md` as that slice's implementation plan; never overwrite it or create a duplicate. If the registry lists `artifact/SPEC-01/plan.md` but neither plan file exists, stop and report the registry/artifact mismatch.

### 2c. Earliest-incomplete-stage resolver (resume)

For each slice in order, the earliest incomplete stage wins:

1. Slice document missing → Stage 2d
2. Implementation plan missing → Stage 2e
3. Unchecked task in the plan, or unverified task completion → Stage 2f
4. No slice-completion worklog entry → Stage 2g

Task-completion rule (deterministic): a task is complete **only if** its checkboxes are ticked in the plan file **and** the worklog records its tests/lint passing. If a task's checkboxes are ticked but no worklog record exists, run that task's specified test/lint commands once: if they pass, append the missing worklog record and move on; if any fail, treat it as a failing gate under Stage 2f's bounded self-fix (the existing fix-round count from the worklog still applies).

Never advance to a later slice while an earlier slice is incomplete. Reuse existing documents/plans; never regenerate over an existing artifact. If a completed stage's artifact is corrupt or unusable, stop and report — do not silently regenerate.

### 2d. Slice document

Load `artifact/prompts/Slice-creation.md`, substitute `{{SLICE_ID}}`, `{{SPEC_PATH}}`, `{{SLICE_PLAN_PATH}}` and the context variables, and follow the template's three-phase development process and final document structure exactly (including its Terms-to-Avoid and ticket-sizing constraints). Save to `{{SLICE_DOCUMENT_PATH}}`.

Before recording completion of this stage, verify the saved document:

1. Its heading/Term line uses the canonical `{{SLICE_ID}}` (never the matrix ID).
2. All three development phases are present with their outputs displayed.
3. The final structure contains all 8 template sections (Overview, Scope Boundaries, Dependencies & Affected Modules, Architecture & Technical Details, High-Level Work Breakdown with 3–8 tickets, Demo Scenario & Test Strategy, Risks & Mitigation, Definition of Done).

If any check fails, fix the document once; if it still fails, stop and report. Then record the artifact in the worklog and registry, including the mapping `{{SLICE_PLAN_ID}} → {{SLICE_ID}}`.

### 2e. Implementation plan (writing-plans skill)

Announce: "I'm using the writing-plans skill to create the implementation plan." Load and follow `~/.config/opencode/skills/writing-plans/SKILL.md`: file-structure mapping, bite-sized tasks with exact file paths/test steps/commit points, Review Focus section, self-review checklist. Save to `{{IMPLEMENTATION_PLAN_PATH}}` (SPEC-01 alias excepted). Auto mode: **pre-select Native** execution; do NOT ask the user to review the plan or choose an executor. After saving, record in the worklog: the plan path, the number of tasks it contains, and its Spec reference — these are the resume anchors for Stage 2c.

### 2f. Native task-by-task execution

Walk the plan's checkbox tasks in file order. For each unchecked task:

1. **Re-anchor (Drift Control 1):** re-read this task's section in the plan file from disk; quote its deliverable line in the announcement. Then announce the task and its deliverable.
2. Implement per the plan (exact file paths, code, tests), following the project's coding/testing/security standards and existing patterns.
3. Run the plan's test/lint commands; all must pass before proceeding.
4. Commit atomically at the plan's commit point with its conventional message — staging ONLY the paths the plan names. Inspect `git status --short` first; never `git add .`; never include unrelated staged changes; never commit this command file. When unrelated staged changes exist, use a pathspec-limited commit (`git commit -m "..." -- <paths>`).
5. Tick the task's checkboxes in the plan file; append a dated worklog entry (files changed, tests, commit, deviations).

**Bounded self-fix:** if a test/lint gate fails, diagnose and fix, then rerun the same gate. Persist the per-task fix-round count in the worklog so a resumed run cannot reset it. After **2 unsuccessful rounds total**: leave the task unchecked, record the failing command/output and repository state, and STOP.

**Spec-gap stop:** if the spec, slice plan, and code cannot resolve a requirement conflict, record the precise contradiction and source paths in the worklog, report it, and STOP (wait for the user). Never invent a business rule.

**Destructive-operation stop:** before any destructive operation outside expected artifact outputs (force-push, modifying an applied migration, deleting user data), STOP and ask.

### 2g. Slice completion

A slice is complete only when every plan task is checked and all its test/lint gates passed. Append **completion evidence** to `artifact/<SPEC_ID>/worklog.md`: the slice's `{{SLICE_PLAN_ID}} → {{SLICE_ID}}` mapping, the plan path, the number of tasks all checked, the test/lint commands run with their passing results, and the commit list.

A slice that adds or changes a route, handler, DTO, or error detail is not complete until `make backend-swagger` has been rerun and `backend/docs/swagger.json` carries no unexplained diff — the published contract is part of the slice, not a follow-up. Update `artifact/registry.md`, then resolve the next slice via 2c. After the last slice, go to Stage 3.

## Stage 3 — Comparative Review (once per spec)

**Gate:** every slice in the validated order must have a completion worklog entry and passing gates; otherwise return to 2c. Never create the final review early.

Load `artifact/prompts/Spec-code-review.md` and substitute `{{SPEC_ID}}`, `{{SPEC_TITLE}}`, `{{SPEC_PATH}}`, `{{SLICE_DOCUMENTS_PATH}}`, `{{LEGACY_REPO_PATH}}`, `{{GREENFIELD_REPO_PATH}}`, `{{DOMAIN_DICTIONARY_PATH}}`, `{{REVIEW_OUTPUT_PATH}}`. The review must read repository files from disk — never request pasted snippets. Save the full report (all five review dimensions, all four report sections) to `{{REVIEW_OUTPUT_PATH}}`.

**Verdict branch:**
- `Full Functional Parity` or `Minor Gaps` → review stage complete; record the recommendations checklist in the worklog, then go to Stage 4. The pipeline is **not** complete yet.
- `Critical Logic Missing` → record the verdict and report path in the worklog, STOP, and deliver the report. Fixes are a follow-up run chosen by the user; never auto-implement review recommendations.

**Freshness/idempotence:** a comparative review counts as current only if the worklog records it after the last completed slice with no later implementation/task entry. If a later implementation entry exists, rerun the review rather than claiming completion from a stale report. On re-invocation of a fully delivered spec: report no incomplete slices, reuse the current review, and create no duplicate artifacts or commits.

## Stage 4 — Runtime Verification (once per spec)

A delivered spec is not verified by unit tests alone. This stage migrates a database, boots the built service, and drives it over HTTP before the pipeline may report completion.

**Gate:** Stage 3 must have a `Full Functional Parity` or `Minor Gaps` verdict. A `Critical Logic Missing` verdict stops the pipeline at Stage 3; never run Stage 4 to mask it.

1. **Toolchain preflight.** Confirm the repository provides `make backend-ci`, `make backend-e2e`, `make backend-swagger`, and `make flow-all`, and that `tools/flows/` exists. Confirm the Go dev container answers (`docker compose exec dev true`); if not, run `make dev-up` once — `tools/lib/dev-common.sh` starts Colima when it is the active Docker context — and retry. Still unreachable: record the blocker and STOP.
2. **Quality gate.** Run `make backend-ci` (formatting, `go vet`, `staticcheck`, race-enabled tests with the coverage gate, and `govulncheck`). Pass only on exit code `0`. The coverage gate is `≥80%` total and `≥80%` on `internal/<context>/{app,infra}`.
3. **Contract freshness.** Run `make backend-swagger`, then inspect `git status --short backend/docs/swagger.json`. Any diff means the committed OpenAPI output was stale: commit the regenerated file as part of delivery and rerun until clean. Never hand-edit `backend/docs/swagger.json`, and never leave a route change ungenerated.
4. **Integration suites.** Run `make backend-e2e`, which executes every `internal/**` suite that `-short` skips, each against its own freshly migrated database. That target excludes the `migrations` package because its down-migration tests drop cluster-wide roles; when the delivered slices changed `backend/migrations/`, also run `go test ./migrations` with a Docker-capable runtime. If a required migration test cannot run in this environment, record it and STOP — do not report the spec delivered without it.
5. **Boot and drive the service.** Probe `<API_BASE>/ping` (`http://localhost:8080/ping` unless `FLOW_BASE_URL` overrides it). If it is not `200`, run `make migrate-up` then `make service-up` and re-probe for up to 120 seconds; still not `200` means the built binary does not start — record the failure and STOP. Then run `make flow-all`. `/health` is never a liveness signal: it can report dependencies that are intentionally unconfigured in a local environment, so treat it as advisory only. A service that boots but fails a journey is a runtime defect, not an environment problem.
6. **Bounded self-fix.** Same rule as Stage 2f: diagnose, fix, rerun the same command. Persist the fix-round count per command in the worklog so a resumed run cannot reset it. After **2 unsuccessful rounds total**, record the failing command and output, leave the verification incomplete, and STOP.
7. **Record.** Write `{{RUNTIME_VERIFICATION_OUTPUT_PATH}}` with: the resolved project root and API base, each command with its exit code and output tail, the coverage summary, the swagger diff status, the journey results, and the terminal status (`verified` / `blocked` / `failed`). Append a dated worklog entry and add the registry row.

**Idempotence:** on re-invocation, a verification report counts as current only if the worklog records it after the last implementation entry and no gate has been rerun with different results since. Otherwise rerun Stage 4 rather than citing a stale report. A re-run with unchanged inputs must not create a duplicate artifact — update the existing report instead.

## State Updates (after every stage)

Append the artifact path and outcome to `artifact/<SPEC_ID>/worklog.md` (create it before the first write if absent) and add/update its row in `artifact/registry.md`, preserving the existing table columns and rows exactly — never delete or reorder existing rows. Registry rows must exist for: the slice plan, **each** slice document, **each** implementation plan, the per-spec worklog, (after Stage 3) the comparative review, and (after Stage 4) the runtime verification report.

At pipeline end — any outcome (complete, stopped, or Critical verdict) — append a **final dated worklog entry** recording: stages run and skipped, tests written and results, the Stage 4 command results, commits made, deviations and assumptions, and the terminal status. Report the pipeline as complete **only when the comparative-review verdict permits it and Stage 4 reported `verified`**; a stopped, Critical-verdict, or unverified run is reported as incomplete with the exact stage/task where it stopped.

## Stop Conditions (always stop and wait — never skip, never decide)

(a) missing spec / invalid argument / unresolved project root; (b) tests or lint red after 2 self-fix rounds; (c) spec gap or contradiction requiring a business decision; (d) destructive-operation risk; (e) `Critical Logic Missing` comparative-review verdict; (f) **drift alarm** — any Drift Controls violation, e.g. a task whose plan text cannot be cited from a fresh read; (g) **runtime verification blocked** — the dev container is unreachable after one `make dev-up`, a required migration test cannot run, the built service does not answer `/ping` after one bring-up attempt, or a Stage 4 command is red after 2 self-fix rounds.

## Final Report

Summarize: stages run and skipped, files changed, tests written and results, the Stage 4 runtime verification (each command with its exit code, the coverage summary, the swagger diff status, the journey results, and the report path), commits made, deviations and assumptions, and — if stopped — the exact stage/task where execution stopped and what is needed to resume. State "pipeline complete" only when the comparative-review verdict permits it and Stage 4 reported `verified`. Report each check with fresh evidence per `skills/verification-before-completion/SKILL.md`.
