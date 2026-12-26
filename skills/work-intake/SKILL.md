---
name: work-intake
description: Use when a raw requirement arrives in an existing repository and must be resolved into clarifying questions before routing it to a quickfix, a standalone slice, or a spec. Not for implementing the requirement or writing the delivered spec, slice, or plan directly.
---

# Work Intake

Turn a raw requirement into a settled scope, then route it to the right amount of process. This skill is the single source of truth for the routing rubric; it does not replace `skills/grilling/SKILL.md`, `skills/writing-spec/SKILL.md`, or `skills/writing-slice/SKILL.md`.

## 1. Preconditions

Verify the repository is ready for intake before analyzing anything:

- `artifact/context/paths.md` and `artifact/context/overview.md` exist. If either is missing, stop and point the user to `/onboard`. Do not invent context.
- Repository-root `work.md` exists. Read it for settled decisions, assumptions, and open questions relevant to the request.
- Read the canonical `docs/requirements/requirements-catalog.md`, `docs/architecture/high-level-design.md`, `docs/architecture/low-level-design.md`, `docs/specs/Spec-plan.md`, `docs/glossary.md`, and `docs/adr/` when present. Disclose any that are absent and affect the decision.
- Scan `docs/specs/` and `docs/slices/` for overlap with the request before treating it as new work.

If `$ARGUMENTS` already names an existing spec or slice (for example `SPEC-03` or `SLICE-01`), skip analysis and report the existing artifact and its next workflow step.

## 2. Discover the Requirement

Work from the user's requirement, ticket reference, or free description plus what the repository actually contains:

- Identify the intended outcome, users, business value, constraints, and acceptance conditions.
- Search the code for existing functionality related to the request and record the material paths and what they show.
- Check whether the request is already covered by existing behavior, configuration, or documentation. If it is, say so and recommend the smallest action instead of creating new work.
- Find facts with repository tools and sub-agents; never ask the user for something the environment can answer.
- Do not guess business requirements, constraints, or acceptance criteria.

### Blast-Radius Check (Read-Only)

Before classifying, map the likely impact from real evidence — imports, calls, routes, schemas, configuration, `git grep`, `git diff`, and executable tests — never from directory names. Mark anything you cannot establish as `unverified`.

1. **Code:** which entry points, callers, downstream consumers, generated artifacts, or compatibility layers are affected?
2. **Data:** do schemas, migrations, historical data, serialization, caches, or idempotency keys change?
3. **Interfaces:** do APIs, messages, file formats, or CLIs change, and who consumes and provides them?
4. **Tests:** which acceptance criteria, tests, contract checks, and regression commands should prove the change correct?
5. **Docs:** which specs, ADRs, glossary terms, architecture docs, or guides must change?
6. **Release:** what deployment order, compatibility window, rollback step, or irreversible effect is involved?

Keep this check read-only and fold a short summary into the intake record under sources and classification. Unknowns stay `unverified` rather than becoming assumptions.

## 3. Grill the Gaps

Load and follow `skills/grilling/SKILL.md`:

- Build the design tree for this requirement and ask the full currently answerable frontier in rounds, each question with a recommended answer.
- Defer questions whose answers depend on unanswered questions to later rounds.
- Wait for the user's answers between rounds, then recompute the frontier.
- Ask the spec type (Feature, Bug, Spike) as part of the frontier only when the route is a spec.
- When the frontier is empty, ask the user to confirm shared understanding as the skill requires.

Record the clarification in `artifact/task/<task-name>/intake.md` (derive a concise kebab-case task name unless the user supplied one). Project-wide decisions (terminology, architecture) also follow `skills/domain-modeling/SKILL.md` and are recorded in `work.md`, `docs/glossary.md`, or `docs/adr/` as appropriate. Do not record unanswered questions as decisions.

The intake record contains:

- Date and the requirement as received (verbatim when short) with its source.
- Sources reviewed with paths, and what each informed.
- Questions asked, the user's answers, and the resulting decisions.
- Assumptions and remaining open questions.
- The classification and its rationale.

## 4. Classify the Work

Apply this rubric to the settled requirement. Evidence from the code and documents decides the class; size alone never does.

| Class | Signals (all must hold) | Output |
| --- | --- | --- |
| **Quickfix** | Under 50 lines of diff; no new API surface, route, event, or schema; no migration; no architectural or domain-model change; existing patterns suffice; scope fits one module or a few adjacent files | `/quickfix <task-name>` |
| **Slice** | One bounded, vertical, demoable journey; 1–8 candidate tickets (target 3–8); stays inside existing requirements and architecture documents; no new domain concept or architectural decision; no cross-cutting or new non-functional requirement | `docs/slices/standalone/SLICE-<NN>.md` via `skills/writing-slice/SKILL.md` |
| **Spec** | More than one journey or slice; new or changed domain concept, state machine, contract, or architectural decision; cross-cutting change; new or changed non-functional requirement; requires updating the requirements catalog, HLD, or LLD | `docs/specs/Spec-<NN>.md` via `/spec <spec_id>` |

Classify upward when signals conflict: if the work cannot be verified without a design decision, it is a spec. If it cannot be delivered as one vertical journey, it is a spec.

### Borderline confirmation

Ask the user to confirm the route with the `question` tool, recommending one option with its rationale, only when:

- The classification crosses a boundary (for example, the slice would exceed 8 tickets, or the "slice" needs a new contract).
- Two classes have credible evidence that does not clearly favor one.
- The work would change an approved upstream document.
- The user's answer would change the ID, path, or approval process.

When the classification is unambiguous, do not ask a separate route question; apply the rubric and proceed. Shared-understanding confirmation from the grilling step is still required.

## 5. Allocate Identifiers

- **Spec**: use the supplied `spec_id`. Otherwise use the next free `SPEC-<NN>` from `docs/specs/` (and `docs/specs/Spec-plan.md` when present), zero-padded to two digits.
- **Slice**: use the supplied slice ID. Otherwise allocate the next free `SLICE-<NN>` across `docs/slices/standalone/` (and any existing `SLICE-<NN>` references), zero-padded to two digits. Standalone slice IDs are free-running and independent of task names.
- **Quickfix**: use the supplied task name or derive a concise kebab-case one.

Announce the allocated identifier and output path before writing.

## 6. Route

| Class | Continue by |
| --- | --- |
| Quickfix | Report the intake record path and tell the user to run `/quickfix <task-name>`; do not write code from the requirements flow. |
| Slice | Follow `skills/writing-slice/SKILL.md` in this session. Then run the same formal approval gate used for specs, set the slice frontmatter `status: approved` on approval, register the slice in `artifact/registry.md`, and suggest `/plan SLICE-<NN>`. |
| Spec | Follow `skills/writing-spec/SKILL.md` and the spec workflow (type selection, split check, draft, grilling, formal approval) in this session with the allocated `spec_id`. Suggest `/plan <spec_id>` after approval. |

If the requirement is epic-sized, the split check in the spec flow still applies: split into sequential specs with separate approval gates.

## 7. Boundaries

- This skill never writes application code, tests, or infrastructure.
- It does not skip the grilling shared-understanding confirmation or the formal approval gate of the downstream class.
- It does not invent business requirements to make a class fit.
- When a route requires confirming a decision the user owns, ask; do not choose for them.
