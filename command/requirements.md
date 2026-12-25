---
description: Create or update the project requirements catalog
---

Create or update the **requirements catalog** for a greenfield or existing project.

- Load and follow `skills/blueprint/SKILL.md` and the **Requirements catalog** stage.
- Load and follow `skills/grilling/SKILL.md` for the question frontier.
- Confirm whether the project is **greenfield** or **existing** using the `question` tool, unless `work.md` already records the user's confirmation.
- Discover sources from the repository first; in existing mode, inspect the actual code, tests, config, data, and docs. Never claim an absent or unverified source was reviewed.
- Ask the full answerable question frontier in rounds with recommended answers, wait for the user, then record the settled questions, answers, decisions, assumptions, sources, and remaining open questions in repository-root `work.md`.
- Load `skills/blueprint/references/requirements-catalog-template.md` and write or update `docs/requirements/requirements-catalog.md`. Preserve requirement IDs across revisions.
- Present the draft for approval with the `question` tool. On approval, set `status: approved` in the frontmatter, record the approval and document status in `work.md`, then suggest `/hld` as the next step.

Do not create the HLD or LLD in this command, and do not write application code or specs.
