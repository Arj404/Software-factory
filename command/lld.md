---
description: Create or update the low-level design (LLD) from the approved HLD and requirements catalog
---

Create or update the **Low-Level Design (LLD)**.

- Load and follow `skills/blueprint/SKILL.md` and the **Low-level design** stage.
- Require `docs/requirements/requirements-catalog.md` and `docs/architecture/high-level-design.md` to exist and be approved. If either is missing or not approved, stop and tell the user the exact command to run first.
- Load and follow `skills/grilling/SKILL.md` for the question frontier. Establish implementation facts from the repository, contracts, and standards first; ask the full answerable frontier in rounds with recommended answers and wait for answers.
- In existing mode, reference real modules, interfaces, schemas, endpoints, state machines, and tests. Label observed behavior **as-is** and confirmed changes **to-be**. Do not invent implementation details that the code does not support without the user's decision.
- Record the settled questions, answers, decisions, assumptions, sources, and remaining open questions in repository-root `work.md` before writing the document.
- Load `skills/blueprint/references/low-level-design-template.md` and write or update `docs/architecture/low-level-design.md`. Ensure it covers module boundaries, data, API/message contracts, business logic, concurrency/errors, security, verification, and requirement traceability.
- Present the draft for approval with the `question` tool. On approval, set `status: approved` in the frontmatter, record the approval and document status in `work.md`, then suggest `/spec-plan` to create the specification plan and initial specs.

Do not create the requirements catalog or HLD in this command, and do not write application code or specs.
