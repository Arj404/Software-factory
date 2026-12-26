---
name: blueprint
description: Use when planning a greenfield or existing project's requirements catalog, high-level design (HLD), and low-level design (LLD) before specs and implementation. Not for a single requirement, spec, slice, or bug fix — use /work, /spec, or /slice.
---

# Project Blueprint

This skill is the single source of truth for the three planning documents that precede specifications and implementation:

1. **Requirements catalog** → `docs/requirements/requirements-catalog.md`
2. **High-level design (HLD)** → `docs/architecture/high-level-design.md`
3. **Low-level design (LLD)** → `docs/architecture/low-level-design.md`

It supports two project modes:

- **Greenfield** — no application source exists yet. Requirements drive the architecture from the top down.
- **Existing** — code and/or project documentation already exist. The documents are reverse-engineered from the repository and confirmed with the user, with `as-is` behavior clearly separated from `to-be` intent.

The clarification record for every stage is the repository-root `work.md`. Never silently assume an answer. Always surface material gaps, ask the user, and record the settled questions, answers, decisions, assumptions, and remaining gaps in `work.md`.

## Stage Order and Inputs

Run the stages in order. A later stage must not start until the previous stage is approved.

| Stage | Output | Primary inputs |
|---|---|---|
| Requirements catalog | `docs/requirements/requirements-catalog.md` | User brief, `work.md`, existing docs/code (existing mode), applicable prompts/instructions |
| High-level design | `docs/architecture/high-level-design.md` | Approved requirements catalog, `work.md`, existing architecture/code (existing mode), architecture standards, ADRs |
| Low-level design | `docs/architecture/low-level-design.md` | Approved requirements catalog, approved HLD, `work.md`, existing code/contracts (existing mode), coding and security standards |

If the required upstream document is missing or not approved, stop and tell the user which command to run first. Do not invent the missing upstream content.

## 0. Resolve Mode and Load State

1. Read `work.md` when it exists. Reuse its confirmed mode, decisions, assumptions, and open questions. Read `artifact/context/paths.md` when present for verified source/documentation roots. Read `docs/glossary.md` and `docs/adr/` when they exist and preserve settled terms and decisions.
2. Determine the candidate mode from the repository:
   - **Greenfield** — application source does not exist yet (documentation, prompts, and configuration alone are not application source).
   - **Existing** — application source, tests, schemas, infrastructure, or existing architecture/requirements docs are present.
3. Confirm the mode with the user through the `question` tool unless `work.md` already records the user's confirmation. Never assume the mode silently.
4. Inspect existing outputs for the requested stage. If a document already exists, read it and update it in place after confirming the change with the user. Do not overwrite it blindly.

Record the confirmed mode and source state in `work.md` before asking requirement questions or writing an artifact.

## 1. Discover Sources

Establish facts from the repository before asking the user. Never ask the user for something the environment can answer.

- **Greenfield:** read the user brief, existing docs under `docs/`, `artifact/context/` (including `paths.md` and `overview.md` when present), relevant prompts, and applicable `instructions/`. Treat absent code as expected, not as a gap to invent around.
- **Existing project:** inspect present source roots, tests, configuration, migrations/schemas, API contracts, CI, and documentation. For each material claim, note the path or code symbol that supports it. Verify that a configured path exists before claiming it was inspected.

Record the reviewed source paths in `work.md` and disclose missing or unavailable sources. Never describe unavailable material as reviewed.

## 2. Ask the Clarification Frontier

Load `skills/grilling/SKILL.md` and follow its decision-tree, round-based process. Apply this workflow as a wayfinder-style frontier:

1. List the decisions that block the current stage: users and goals, scope boundaries, requirements, quality targets, constraints, architecture choices, contracts, data rules, and unresolved contradictions.
2. Ask the entire **frontier** — the questions whose prerequisites are already settled — in one round. Do not ask questions that depend on unanswered prerequisites; keep those under **Open questions** in `work.md` until their prerequisites settle.
3. Number each question, give the choices when applicable, and include a recommended answer. Use the `question` tool for choices and plain text for open-ended questions.
4. Wait for the user's answers before proceeding. Recompute the frontier from the answers and repeat until no material gap remains.
5. Ask the user to confirm shared understanding once the frontier is empty. Do not write or update the stage document before that confirmation.

Facts come from the repository and tools; decisions belong to the user. Never answer a question for the user, and never convert an unanswered question into a fact. If a fact is missing and cannot be found, record it as an explicit assumption only after asking the user about the decision it affects.

When the discussion settles a domain term, load `skills/domain-modeling/SKILL.md` and update `docs/glossary.md`; when it settles a hard-to-reverse, surprising trade-off, offer an ADR under `docs/adr/`. Keep the clarification record in `work.md` consistent with those updates.

### Record Each Settled Round in `work.md`

Immediately after the user answers a round, update `work.md` using `references/work-md-template.md` (create it if absent). Keep the existing history; append new entries with dates. Do not include unresolved questions as decisions — list them under **Open questions**.

At minimum, record:

- The stage (requirements, HLD, or LLD) and what was being decided.
- Each question, the answer, and the resulting decision.
- Assumptions and their rationale.
- Remaining open questions and blockers.
- Material source paths inspected.
- The stage artifact path and status.

## 3. Existing Project Rules

Existing projects must separate observed behavior from desired behavior:

- Label requirements, architecture elements, and implementation details as **as-is** (observed in code/docs) or **to-be** (confirmed by the user) whenever the distinction matters.
- Ask the user which observed behaviors are intentional, accidental, or out of scope before treating them as requirements.
- Reference real modules, interfaces, schemas, endpoints, and data stores in the LLD. Do not invent a module because an architecture pattern suggests one.
- If the user only wants current-state documentation, document the current state and do not fabricate a target-state redesign.

## 4. Author and Review a Stage

Load the matching template from this skill's `references/` directory:

- `references/requirements-catalog-template.md`
- `references/high-level-design-template.md`
- `references/low-level-design-template.md`

Author the document using the template's structure. Keep requirement IDs stable (`FR-*`, `BR-*`, `NFR-*`). Use Mermaid or another text-based format when a diagram clarifies the document. Link upstream requirements and decisions instead of duplicating them.

Before presenting the draft, run the quality gates:

- **Traceability:** every requirement and architecture element is grounded in the source documents, code evidence, or a recorded user decision.
- **No invented content:** no fabricated requirements, metrics, APIs, technologies, or decisions. Unresolved items are open questions or labeled assumptions.
- **Coverage:** all applicable template sections are completed or marked not applicable with a reason.
- **Consistency:** IDs, terminology, names, paths, and status values agree with `work.md` and the upstream documents.
- **Mode correctness:** existing-project documents distinguish as-is from to-be where relevant.

For a new document, set `status: draft` and the current date in its frontmatter. For an existing document, revise it in place and add a revision-history entry.

Present the draft and ask the user to approve it with the `question` tool:

> **Review: <document name>**
>
> - A) **Approved** — ready to proceed to the next stage
> - B) **Request Changes** — I have feedback

If changes are requested, apply them, record the change and any new decisions in `work.md`, and ask for approval again. A change that introduces an unresolved material decision requires another grilling round before re-approval.

When approved, update the document frontmatter to `status: approved` and record the approval in `work.md`. Then proceed to the next stage or report the next command.

## 5. Handoff

After the requirements catalog is approved, run `/hld`.
After the HLD is approved, run `/lld`.
After the LLD is approved, run `/spec-plan` to create `docs/specs/Spec-plan.md` and the initial specification set. From there, create or refine individual specs with `/spec <spec_id>`, plan with `/plan <spec_id>`, and implement through `/tdd`, `/code <spec_id>`, `/deliver <spec_id>`, or `/pipeline <spec_id>`. Do not start implementation automatically.

## Rules

- Ask questions whenever a material gap or ambiguity exists; do not move forward on an unresolved understanding.
- Ask questions in frontier rounds; never dump a single unattached questionnaire or answer for the user.
- Always record settled gaps in repository-root `work.md` before writing the stage document.
- Do not skip stage gates or treat the LLD as approved before the HLD.
- Do not write application code, tests, infrastructure, or specs as part of this workflow.
- Do not rename or relitigate decisions recorded in `work.md` without asking the user.
