---
description: Take a raw requirement, resolve its gaps with questions, then route it to a quickfix, a standalone slice, or a spec
agent: product
---

The **requirement** is: `$ARGUMENTS`

Load and follow `skills/work-intake/SKILL.md` as the authoritative intake process.

- If `$ARGUMENTS` is empty, ask the user for the requirement with the `question` tool and stop until it is supplied.
- If `$ARGUMENTS` names an existing spec or slice, report the artifact and its next workflow step instead of re-running intake.
- Verify onboarding context first (`artifact/context/paths.md`, `artifact/context/overview.md`). If missing, stop and point to `/onboard`.
- Discover the requirement from the repository and the user's input. Find facts yourself; never ask the user for something the repository or tools can answer.
- Load and follow `skills/grilling/SKILL.md`: ask the full answerable frontier in rounds with recommended answers, wait for the user between rounds, recompute the frontier, and obtain shared-understanding confirmation before proceeding.
- Record the settled questions, answers, decisions, assumptions, open questions, sources reviewed, and classification in `artifact/task/<task-name>/intake.md`. Mirror project-wide decisions to `work.md`, `docs/glossary.md`, or `docs/adr/` as `skills/domain-modeling/SKILL.md` directs.
- Classify with the rubric in `skills/work-intake/SKILL.md`. When the classification is unambiguous, apply it and proceed. When it is borderline, ask the user to confirm the route with the `question` tool and a recommended option.
- Allocate the identifier and announce the route and output path.

Then continue in this session:

- **Quickfix** — report the intake record and tell the user to run `/quickfix <task-name>`. Do not write code in this command.
- **Slice** — follow `skills/writing-slice/SKILL.md`, write `docs/slices/standalone/SLICE-<NN>.md`, run the formal approval gate, and on approval set `status: approved`, record the approval, and register the slice in `artifact/registry.md`. Then suggest `/plan SLICE-<NN>`.
- **Spec** — follow `skills/writing-spec/SKILL.md` and the spec workflow (type selection, split check, draft, grilling confirmation, formal approval) for the allocated `spec_id`. Suggest `/plan <spec_id>` after approval.

Do not write application code, skip the grilling shared-understanding confirmation, or invent business requirements to make a route fit.
