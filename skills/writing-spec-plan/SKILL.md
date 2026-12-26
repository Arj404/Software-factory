---
name: writing-spec-plan
description: Use when creating or revising the master specification plan and initial spec set from the approved requirements catalog, HLD, and LLD. Not for writing an individual spec or slice, and not before the requirements, HLD, and LLD are approved.
---

# Writing Specification Plans

Use this skill as the single source of truth for `docs/specs/Spec-plan.md` and the initial specification set it produces.

## Inputs

Require these approved documents before planning:

- `docs/requirements/requirements-catalog.md`
- `docs/architecture/high-level-design.md`
- `docs/architecture/low-level-design.md`

Read `work.md`, `docs/glossary.md`, and `docs/adr/` when present. Optional project inputs such as state machines, event storming, or existing API contracts should be cited when available, but do not invent them if absent.

If an upstream document is missing or not approved, stop and tell the user the exact command to run first:
- Requirements catalog → `/requirements`
- HLD → `/hld`
- LLD → `/lld`

## Process

1. Locate `Spec-plan-creation.md` from `artifact/prompts/`, `~/.config/opencode/prompts/`, or the factory repository's `prompts/` directory (first found), and use it as the output template. Substitute every `{{...}}` placeholder by exact string replacement before generating; no unresolved placeholder may remain.
   - `{{REQUIREMENTS_PATH}}` → `docs/requirements/requirements-catalog.md`
   - `{{BUSINESS_CAPABILITY_CATALOG_PATH}}` → the capabilities section of the requirements catalog, or state “not separately provided” if there is no separate catalog
   - `{{HIGH_LEVEL_DESIGN_PATH}}` → `docs/architecture/high-level-design.md`
   - `{{LOW_LEVEL_DESIGN_PATH}}` → `docs/architecture/low-level-design.md`
   - `{{STATE_MACHINE_OVERVIEW_PATH}}` → `docs/state-machines/01-overview.md` when present; otherwise state it is not provided
   - `{{ADR_INDEX_PATH}}` → `docs/adr/README.md` when present; otherwise list the ADR directory
   - `{{EVENT_STORMING_PATH}}` → `docs/event-storming.md` when present; otherwise state it is not provided
   - `{{DOMAIN_DICTIONARY_PATH}}` → `docs/glossary.md` when present, otherwise the legacy `docs/ubiquitous-language-dictionary.md` when present
   - `{{SPEC_PLAN_OUTPUT_PATH}}` → `docs/specs/Spec-plan.md`
   - `{{SPEC_DOCUMENTS_OUTPUT_DIR}}` → `docs/specs/`
2. Build the question frontier from gaps, ambiguities, and contradictions in the inputs and decisions that materially affect spec boundaries. Use `skills/grilling/SKILL.md`: ask the full answerable frontier in rounds with recommended answers, wait for the user, and record the settled questions, answers, decisions, assumptions, and remaining open questions in repository-root `work.md` before writing final documents.
3. Follow the template's four-phase planning process, rules, coverage reconciliation, and output structure. Do not omit the traceability, ownership, risk, or verification sections.
4. Write the master plan to `docs/specs/Spec-plan.md` and each individual specification to `docs/specs/Spec-<NN>.md`. Set each document's frontmatter `status: draft`. Keep IDs stable.
5. Run the template's completeness checks before presenting:
   - every requirement, capability, lifecycle, NFR, and cross-cutting enabler has exactly one owner or a documented justification,
   - the coverage denominators and mapped counts reconcile,
   - hard dependencies are acyclic and the execution order is justified,
   - no placeholders remain unreplaced,
   - every spec has a Definition of Ready and Definition of Done.
6. Present the plan and generated specifications for review using the `question` tool. On approval, set `status: approved` in the plan and generated spec frontmatter, record the approval in `work.md`, and suggest `/spec <spec_id>` to refine a specification and `/plan <spec_id>` for implementation planning.

Do not write application code or implementation plans as part of this workflow. Keep the template's `{{...}}` variables resolved and never leave unfilled placeholders.
