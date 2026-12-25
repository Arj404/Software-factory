---
description: Write a structured feature, bugfix, or spike specification
agent: product
---

The **spec_id** is: `$ARGUMENTS`

First, ask me whether this is a **Feature**, **Bug**, or **Spike** (use the question tool with options: Feature, Bug, Spike).

Pass the selected type and spec ID to the Product agent. The Product agent must load and follow `skills/writing-spec/SKILL.md` for discovery inputs, the selected type's template, requirement coverage, and completeness review. Do not define a competing type-specific template in this command.

Write a new spec by default to `docs/specs/Spec-<NN>.md` for a `SPEC-<NN>` ID (e.g. `SPEC-03` → `docs/specs/Spec-03.md`), or `docs/specs/<spec_id>.md` for other IDs. Honor and report an explicitly requested one-time output location for this request only. When continuing work on an existing spec, use the canonical file. If `docs/specs/Spec-plan.md` exists, read the relevant spec scope and keep the document aligned with the plan.

Follow the Product agent workflow: discover context and sources, clarify requirements, evaluate scope (split check), and write the initial spec draft. Then the Product agent must load and follow `skills/grilling/SKILL.md` and obtain shared-understanding confirmation before asking for formal spec approval. Process split specs one at a time, with a separate grilling and approval gate for each. Grilling confirmation does not replace formal approval.
