---
name: writing-spec
description: Use when creating or revising a feature, bugfix, or spike specification. Not for implementing the feature, writing the implementation plan, or deciding architecture on the user's behalf.
---

# Writing Specifications

Use this skill as the single source of truth for spec discovery inputs, templates, and completeness review. It supports the Product agent's feature, bugfix, and spike workflows. It does not replace the Product agent's type selection, scope-splitting, post-draft grilling, or formal approval gates, and it does not authorize architecture or implementation decisions.

## 1. Discover Requirements and Sources

Start from the user's request and identify the intended outcome, users, business value, constraints, priorities, and acceptance conditions. Do not guess missing business requirements.

Inspect relevant project context and existing behavior before drafting:

- Read `artifact/context/overview.md`; fall back to legacy `.copilot/context/overview.md` only when the canonical file is absent.
- Read `artifact/context/paths.md`; fall back to legacy `.copilot/context/paths.md` only when the canonical file is absent. If neither exists, follow `instructions/copilot.instructions.md`: run `bash scripts/setup.sh` if available, or create `artifact/context/paths.md` with the instructed default paths. Treat configured paths as candidates and verify that each directory exists before claiming to inspect it.
- Check the project-root `/docs` directory whenever it exists, even when it is not listed in the configured documentation roots.
- Inspect each existing configured documentation root and relevant configured source root. Search for functionality related to the request rather than assuming it is new.
- Review canonical spec files under `docs/specs/` (`Spec-<NN>.md` and the master `Spec-plan.md`) and legacy `.copilot/spec/<spec_id>.md` files to identify overlap, dependencies, and prior decisions. Deduplicate by spec ID and use the canonical spec when both exist.
- Review `docs/glossary.md` and `docs/adr/` when present for canonical terminology and settled decisions.
- When `docs/threat-model.md` exists, treat its surfaces, invariants, and `Wanted`/`Not wanted` entries as inputs and cross-check the spec against them. When the spec adds or changes a trust boundary and no threat model exists, record that as an open question and suggest `/threat-model`.
- Review applicable project and shared standards under `instructions/` and configured documentation roots. Treat them as evidence or constraints only when they apply to the requested outcome; do not invent additional requirements from unrelated guidance.

Record material sources in the spec's **Existing References** section. For each source that informs a requirement, include its path and the requirement or decision it supports. Identify the user's request as a source where appropriate.

### Blast-Radius Scan (Read-Only)

Before drafting, scan the change's likely impact from real dependency evidence — imports, calls, routes, schemas, configuration, `git grep`, and existing tests — not from directory names. Mark unknowns explicitly as `unverified`.

1. **Code:** entry points, direct callers, downstream consumers, generated artifacts, compatibility layers.
2. **Data:** schemas, migrations, historical data, serialization, caches, idempotency keys.
3. **Interfaces:** APIs, messages, file formats, CLIs, and their consumers and providers.
4. **Tests:** which acceptance criteria, tests, contract checks, and regression commands should prove the change correct.
5. **Docs:** specs, ADRs, glossary, architecture documents, and guides affected.
6. **Release:** deployment order, compatibility window, rollback steps, and irreversible effects.

Use the findings to complete Dependencies, Out of Scope, NFR targets, and open questions; unresolved items stay `unverified` or become explicit open questions, never fabricated facts.

## Spec Output and Legacy Continuity

- Write a new spec by default to `docs/specs/Spec-<NN>.md` for `SPEC-<NN>` IDs (or `docs/specs/<spec_id>.md` for other IDs); write split child specs to `docs/specs/<child_spec_id>.md`.
- An explicitly requested one-time output location may override the default for that request only. Report the actual saved path to the user and downstream workflow.
- When continuing work on an existing spec, read and update the canonical file if present. If only a legacy `.copilot/spec/<spec_id>.md` exists, continue using it in place; do not create a duplicate solely to migrate it.
- Do not bulk-migrate existing specs.

### Missing Context

- Disclose when an expected file or documentation root is absent; do not imply that unavailable material was reviewed.
- Do not treat a configured path as proof that the directory exists. Report configured-but-missing roots separately from roots that were inspected.
- Ask the user only when the missing information leaves a material requirement, scope decision, or acceptance condition unresolved. If it does not affect the spec, state the gap and continue without inventing content.
- Never fabricate project facts, constraints, source citations, or precise metrics to fill a gap.

## 2. Keep the Spec Independently Actionable

- A feature spec covers one independently actionable user outcome. If a request is epic-sized, ask whether it should be split and create separate sequential specs; each gets its own draft, grilling/shared-understanding confirmation, and formal approval before proceeding to the next.
- Keep bugfix specs centered on the specific defect and its expected correction.
- Keep spike specs centered on the investigation question, timebox, evidence, and decision it is intended to unblock.
- Add scope, assumptions/open questions, constraints, dependencies, acceptance criteria, and references when they help an implementation team act without rediscovering product intent.
- Describe what and why, not an unapproved implementation design.

## 3. Choose the Purpose-Specific Template

Use only the template matching the selected spec type. Keep the existing frontmatter and changelog conventions. Set the initial status to `draft`; approval metadata remains empty until the Product agent's formal approval gate.

### Feature Template

Include:

- YAML frontmatter: `spec_id`, `type: feature`, `status: draft`, `approved_by:`, and `approved_date:`.
- Spec title, ID, and date.
- **Overview** and **Business Value**: the user problem, intended outcome, and why it matters, grounded in the request or cited sources.
- **Goals** and **User Story**.
- **Business Requirements**: uniquely identified requirements with priority and a source reference when traceable.
- **Functional Requirements**: uniquely identified requirements with priority and a source reference when traceable.
- **Non-Functional Requirements**: applicable quality attributes with measurable criteria when evidence supports a target. Do not copy illustrative values as project targets. Put unknown or undecided targets in assumptions/open questions.
- **Architecture Requirements**: only architecture constraints required by the user or documented by the project; do not select an architecture on behalf of the user or implementation team.
- Scope, **Out of Scope**, assumptions/open questions, constraints, and dependencies when applicable.
- **Acceptance Criteria**, **Success Metrics** when supported, **Existing References**, and **Changelog**.

Use requirement tables that retain the established ID, requirement, and priority fields. Add or include a source reference where it helps make requirement traceability explicit. Use unique, sequential IDs within each requirement category.

### Bugfix Template

Preserve the bugfix purpose and include:

- YAML frontmatter: `spec_id`, `type: bugfix`, `status: draft`, `approved_by:`, and `approved_date:`.
- Bug title, ID, date, and severity.
- **Description**, **Steps to Reproduce**, **Expected Behavior**, **Actual Behavior**, **Environment**, **Root Cause Hypothesis** when evidence supports one, and **Impact**.
- Business, functional, non-functional, and architecture requirement sections only when relevant to the defect. Do not invent categories or requirements merely to fill a template.
- **Acceptance Criteria**, assumptions/open questions, constraints, dependencies, **Existing References**, and **Changelog** as applicable.

### Spike Template

Preserve the investigation purpose and include:

- YAML frontmatter: `spec_id`, `type: spike`, `status: draft`, `timebox`, `approved_by:`, and `approved_date:`.
- Spike title, ID, date, and timebox.
- **Goal**, **Motivation**, **Investigation Scope**, **Success Criteria**, and **Deliverables**.
- Business, functional, non-functional, and architecture requirement sections only when relevant to the investigation. State mandated constraints without predetermining the recommendation.
- Assumptions/open questions, dependencies, **Existing References**, **Findings**, **Recommendation**, and **Changelog** as applicable.

## 4. Respect Architecture and Evidence Boundaries

- Architecture requirements record user-mandated or project-documented constraints. Do not turn a possible solution into a required architecture decision without authorization.
- NFR criteria and success metrics must be supported by user input, project documentation, or explicit evidence. Examples such as `<200ms p95>` or `99.9%` are illustrative only, never defaults.
- When an answer is unknown, record an open question or a clearly labeled assumption; do not present it as a fact.
- Keep source references specific enough for a planner or developer to find the material and understand why it matters.

## 5. Completeness Review

Before presenting the draft to the user, check it against the selected type and the evidence gathered:

1. **Source coverage:** The user's request, relevant docs and standards, configured roots, existing specs, and related functionality were considered. Material sources and their relevance are recorded; unavailable sources are disclosed.
2. **Scope:** A feature represents one independently actionable outcome. Epic-sized requests are split into independent specs with separate approval gates.
3. **Requirements:** Feature business value and business, functional, applicable measurable non-functional, and architecture constraints are covered. Bugfix and spike requirement categories are included when relevant without losing their purpose-specific content.
4. **Implementation-enabling context:** Scope, acceptance criteria, assumptions/open questions, constraints, dependencies, and references are present where relevant.
5. **Evidence and decision boundaries:** No unsupported facts, metrics, user requirements, or architecture decisions are stated as settled.
6. **Workflow integrity:** This skill has not replaced or merged the Product agent's grilling/shared-understanding step with formal spec approval. Revisions and formal approval are recorded in the changelog by the Product workflow.
7. **Blast-radius coverage:** Code, data, interfaces, tests, docs, and release impact are addressed where relevant, with unsupported or unknown edges marked `unverified`.

Fix gaps in the draft before handing it back to the Product workflow. The Product agent then runs the existing the `grilling` skill process and, only after shared understanding is confirmed, asks for formal approval.
