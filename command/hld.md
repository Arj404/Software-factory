---
description: Create or update the high-level design (HLD) from the approved requirements catalog
---

Create or update the **High-Level Design (HLD)**.

- Load and follow `skills/blueprint/SKILL.md` and the **High-level design** stage.
- Require `docs/requirements/requirements-catalog.md` to exist and be approved. If it is missing or not approved, stop and tell the user to run `/requirements` first.
- Load and follow `skills/grilling/SKILL.md` for the question frontier. Establish architecture facts from the repository (existing mode) and applicable standards before asking the user; ask the full answerable frontier in rounds with recommended answers and wait for answers.
- In existing mode, separate **as-is** architecture from **to-be** architecture and reference real modules, interfaces, schemas, and source paths. Do not invent components or decisions.
- Record the settled questions, answers, decisions, assumptions, sources, and remaining open questions in repository-root `work.md` before writing the document.
- Load `skills/blueprint/references/high-level-design-template.md` and write or update `docs/architecture/high-level-design.md`. Ensure the architecture traces to requirement and NFR IDs and remains consistent with `work.md`.
- Present the draft for approval with the `question` tool. On approval, set `status: approved` in the frontmatter, record the approval and document status in `work.md`, then suggest `/lld` as the next step.

Do not create the requirements catalog or LLD in this command, and do not write application code or specs.
