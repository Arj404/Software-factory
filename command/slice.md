---
description: Create a standalone vertical slice document for work too small for a spec
agent: product
---

The **requirement or slice ID** is: `$ARGUMENTS`

Create or revise a **standalone vertical slice** with no parent spec or slice plan.

- Load and follow `skills/writing-slice/SKILL.md` for inputs, structure, sizing guardrails, and completeness review.
- Load and follow `skills/grilling/SKILL.md` for the question frontier. If the requirement has not been settled by `/work`, run the intake clarification first and record it in `artifact/task/<task-name>/intake.md`.
- If the requirement does not meet the standalone-slice conditions (1–8 tickets, one vertical journey, no new domain concept or architectural decision, no new non-functional requirement), stop and recommend `/spec <spec_id>` instead of forcing a slice.
- Create the slice at `docs/slices/standalone/SLICE-<NN>.md` using the next free `SLICE-<NN>`, unless the user supplied an ID. Honor an explicitly requested one-time output path for that request only and report the actual path. When revising, use the existing canonical file.
- Write the draft with `status: draft` and empty approval fields. After the grilling shared-understanding confirmation, present the slice for formal approval with the `question` tool.
- On approval, set `status: approved`, `approved_by: human`, `approved_date: <today>`, record the approval and slice path in `artifact/registry.md`, and suggest `/plan SLICE-<NN>`.

Do not write application code, tests, or infrastructure from this command.
