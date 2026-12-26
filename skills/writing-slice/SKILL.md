---
name: writing-slice
description: Use when creating or revising a standalone vertical slice from a raw requirement that has no parent spec or slice plan. Not for spec-sized work, planned slices inside an approved spec, or code implementation.
---

# Writing Standalone Slices

Use this skill to author a vertical slice document directly from a settled requirement when the work is too small for a spec and too large for `/quickfix`. It is the single source of truth for standalone slice content. It does not replace the intake classification (`skills/work-intake/SKILL.md`), the grilling process (`skills/grilling/SKILL.md`), or the formal approval gate.

This skill complements `prompts/Slice-creation.md`, which creates a slice **inside** an approved spec's slice plan and requires a parent spec and slice plan. A standalone slice has neither, so the bindings below replace those inputs with the requirement and the repository evidence.

## 1. When to Use

Use for work that:

- Delivers one bounded, vertical, demoable journey across the layers it touches.
- Fits 1–8 candidate tickets (target 3–8).
- Stays inside existing requirements and architecture documents; needs no new domain concept or architectural decision.
- Has no new or changed non-functional requirement.

If the requirement does not meet these conditions, stop and route it to a spec instead of forcing it into a slice.

## 2. Discover Inputs

- The intake record at `artifact/task/<task-name>/intake.md` (settled questions, decisions, assumptions) or the user's request when invoked directly.
- `artifact/context/overview.md` and `artifact/context/paths.md`.
- `docs/requirements/requirements-catalog.md`, `docs/architecture/high-level-design.md`, `docs/architecture/low-level-design.md`, `docs/glossary.md`, and `docs/adr/` when present.
- Existing `docs/specs/`, `docs/slices/`, and `docs/slices/standalone/` to avoid duplicating prior work.
- Relevant source roots and existing tests to identify patterns, modules, and contracts the slice must reuse.

Disclose absent sources that affect the slice. Never claim an unavailable file was reviewed.

## 3. Output and Frontmatter

Write standalone slices to `docs/slices/standalone/SLICE-<NN>.md`, with the next free `SLICE-<NN>` zero-padded to two digits. Honor an explicitly requested one-time output path for that request only and report the actual path.

Start every slice with:

```yaml
---
slice_id: SLICE-<NN>
type: slice
source: <ticket reference or one-line requirement summary>
status: draft
approved_by:
approved_date:
---
```

Keep approval fields empty until the formal approval gate passes.

## 4. Slice Document Structure

Adapt the structure from `prompts/Slice-creation.md` with these standalone changes:

1. **Overview & Business Goal** — slice name, goal, and the user outcome delivered. Replace the spec's L3 capability reference with the requirement this slice satisfies.
2. **Scope Boundaries** — included, excluded, and terms to avoid. Exclusions must name what is deferred, not silently drop it.
3. **Dependencies & Affected Modules** — prerequisites (existing specs, slices, migrations, or code) and the packages, contexts, or services impacted.
4. **Architecture & Technical Details** — promote the exact schemas, payloads, state transitions, and validation rules the implementation needs, following existing project patterns. Cover the layers this slice touches: data/migrations, domain/application, API and message schemas, contract delta, security and authorization, concurrency and idempotency, observability, rollout and rollback, and UI/touchpoints. Mark any layer as not affected with a reason rather than leaving it blank.
5. **High-Level Work Breakdown** — 1–8 candidate tickets (target 3–8) in tracer-bullet order, each independently implementable and testable. Each ticket declares its **blocking edges** (which tickets must complete before it starts, or "None (can start immediately)") and, where the ticket is planned in detail, carries a header with files, interfaces, review focus, and blocked by. Every step is one checkable action with the command or observation that proves it. A wide mechanical refactor that cannot land green as one vertical slice is sequenced expand–contract: add the new form beside the old, migrate call sites in batches blocked by the expand, then delete the old form blocked by every batch. Exceeding 8 tickets is evidence the work is spec-sized: stop and route to a spec.
6. **Demo Scenario & Test Strategy** — Given/When/Then demo, negative and hardening scenarios, a traceability table mapping each acceptance condition and hardening item to its test or command, and exact verification commands.
7. **Risks & Mitigation** — identified risks, what breaks if an assumption is wrong, and the mitigation or fallback.
8. **Definition of Done** — implemented tickets, passing verification commands, hardening evidence, contract delta regenerated when applicable, demo validated, no regression, registry and docs updated, and no placeholders.

Trace every requirement back to the requirement source or the repository evidence that supports it. Do not reuse the parent spec or slice plan bindings from the planned-slice template.

## 5. Design Constraints

- **Strictly vertical**: the slice spans every layer the journey requires and names their tests.
- **Existing decisions honored**: the slice conforms to the requirement catalog, HLD, LLD, glossary, and ADRs. A conflict is recorded and surfaced, never silently resolved.
- **Evidence over assertion**: every acceptance condition and hardening item names the test or command that proves it.
- **Hardening is in scope**: negative authorization, idempotency, concurrency, migration rollback, observability, and rollout behavior are part of the slice.
- **No invented requirements**: a missing business rule becomes an open question with an owner, not an assumption stated as fact.
- **No hidden work**: no unplanned backend, migration, infrastructure, or design-system work hidden inside a ticket.
- **Explicit ordering**: every ticket's blocking edges are declared and no ticket depends on one that comes after it.
- **No placeholders**: unresolved items live in Risks/Open Questions with blocking impact and an owner.

## 6. Completeness Review

Before presenting the draft, verify:

1. The slice fits the 1–8 ticket guardrail and one vertical journey.
2. Every layer the journey touches has technical detail and named tests; unaffected layers say why.
3. Every acceptance condition traces to its requirement or evidence source.
4. No new domain concept, architectural decision, or non-functional requirement was smuggled in; if one appeared, route to a spec.
5. Sources are recorded and unavailable sources are disclosed.
6. Conflict transparency and no-placeholder rules hold.
7. Blocking edges are explicit and respect tracer-bullet ordering.

Fix gaps before handing the draft to the approval gate. The slice then goes through the grilling shared-understanding confirmation and formal approval, mirroring the spec workflow. On approval, set `status: approved`, `approved_by: human`, and `approved_date: <today>`, register the slice in `artifact/registry.md`, and suggest `/plan SLICE-<NN>`.

Register the slice without altering existing rows or columns: add a row to the existing table when its columns fit, otherwise append a `## Standalone Slices` table with columns `Slice ID | Title | Status | Approved | Path`.
