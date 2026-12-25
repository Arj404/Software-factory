---
description: Build the requirements catalog, HLD, and LLD for a greenfield or existing project
---

Run the full **requirements catalog → HLD → LLD** planning workflow.

- **Optional input:** `$ARGUMENTS` may name a candidate mode (`greenfield` or `existing`) and/or a project note. Still confirm the mode with the user before continuing.
- **Authoritative workflow:** load and follow `skills/blueprint/SKILL.md` as the binding specification for mode resolution, source discovery, grilling, `work.md`, output locations, templates, quality gates, and approval gates.
- **Questioning:** load and follow `skills/grilling/SKILL.md`. Ask the full frontier of answerable questions in rounds, include a recommended answer for each, and wait for answers. Do not produce or update a stage document while a material gap remains unresolved.
- **Clarification record:** after each round of answers, update repository-root `work.md` using `skills/blueprint/references/work-md-template.md`. Record the confirmed mode, questions, answers, decisions, assumptions, open questions, and sources reviewed. When a domain term or architectural trade-off is settled, update `docs/glossary.md` and offer an ADR in `docs/adr/` following `skills/domain-modeling/SKILL.md`.
- **Execution:** run in the current session. Do not route to a specialist agent or start implementation.

## Resume State

1. Read `work.md`, the existing documents under `docs/requirements/` and `docs/architecture/`, and the repository state.
2. Confirm or recover the project mode.
3. Find the earliest incomplete stage:

| Stage | Complete when | If incomplete |
|---|---|---|
| Requirements catalog | `docs/requirements/requirements-catalog.md` exists and is approved | Run the requirements stage |
| High-level design | `docs/architecture/high-level-design.md` exists and is approved | Run the HLD stage |
| Low-level design | `docs/architecture/low-level-design.md` exists and is approved | Run the LLD stage |

4. If an earlier stage is only **draft**, continue it from the clarification/approval point instead of restarting. Never regenerate an approved document; revise it only on explicit user request.
5. If all three documents are approved, report that and suggest the next step: run `/spec-plan` to create `docs/specs/Spec-plan.md` and the initial specification set. Then use `/spec <spec_id>`, `/plan <spec_id>`, and `/deliver <spec_id>` or `/pipeline <spec_id>`.

## Stage Loop

For each incomplete stage in order:

1. Discover facts from the repository and, in existing mode, inspect the real source, contracts, data, and docs. Record sources in `work.md`.
2. Build the question frontier for that stage. Ask a round of questions with recommendations and wait for the user's answers. Repeat until the frontier is empty.
3. Update `work.md` with the settled questions, answers, decisions, assumptions, remaining open questions, and the source list.
4. Load the matching template under `skills/blueprint/references/`, draft or update the document, and run the skill's quality gates.
5. Present the draft and ask for approval with the `question` tool. If changes are requested, revise, record the changes in `work.md`, and ask again.
6. On approval, set the document's frontmatter `status: approved`, record the approval and document status in `work.md`, then continue to the next stage.
7. Stop immediately if a material gap cannot be resolved. Do not assume an answer or skip a stage.

After the LLD is approved, summarize the three documents, record the final state in `work.md`, and suggest `/spec-plan` followed by the specification and delivery commands. Do not begin `/spec-plan`, `/spec`, `/plan`, or implementation as part of this command.
