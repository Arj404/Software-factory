---
description: Create the master specification plan and initial spec set from approved requirements, HLD, and LLD
---

Create or update the specification plan for: `$ARGUMENTS`

- A successful path is: approved `/requirements` → approved `/hld` → approved `/lld` → `/spec-plan`. If any upstream document is missing or not approved, stop and tell the user which command to run.
- Load and follow `skills/writing-spec-plan/SKILL.md` and `skills/grilling/SKILL.md`.
- Require `docs/requirements/requirements-catalog.md`, `docs/architecture/high-level-design.md`, and `docs/architecture/low-level-design.md` to exist and be approved.
- Read `work.md`, `docs/glossary.md`, and `docs/adr/` when present. Do not invent absent inputs; state the gap if it affects the plan.
- Ask the frontier questions for any scope, dependency, ownership, or requirement ambiguity before writing the plan. Record settled answers and decisions in repository-root `work.md`.
- Locate the template from `artifact/prompts/Spec-plan-creation.md`, `~/.config/opencode/prompts/Spec-plan-creation.md`, or `prompts/Spec-plan-creation.md` (first found), replace every `{{...}}` placeholder, and write:
  - `docs/specs/Spec-plan.md` — master specification plan
  - `docs/specs/Spec-<NN>.md` — individual specification documents
- Run the plan's coverage, ownership, dependency-cycle, and placeholder checks before presenting.
- Ask the user to approve the plan. On approval, update frontmatter statuses, record the approval in `work.md`, and suggest `/spec <spec_id>` and `/plan <spec_id>`.
