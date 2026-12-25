---
description: Initialize a greenfield or existing repository for the software factory
---

Prepare this repository for the software factory workflow: `$ARGUMENTS`

- Load and follow `skills/onboarding/SKILL.md` as the authoritative onboarding process.
- `$ARGUMENTS` may name a mode (`greenfield` or `existing`) and/or a project note. If no mode is already recorded in `work.md` or supplied, ask the user to confirm the mode with the `question` tool.
- Inspect the repository before asking questions. Record verified source roots, test/lint/build commands, and existing documentation paths.
- Follow `skills/grilling/SKILL.md` for the onboarding question frontier. Record the settled questions, answers, decisions, assumptions, open questions, and sources in repository-root `work.md` before creating files.
- Create or verify the workspace skeleton and project context templates described in the skill. Never overwrite existing files, change application source code, or create draft requirement/HLD/LLD documents.
- Copy missing prompt templates from the factory into `artifact/prompts/` when available; do not overwrite existing files.
- Report the onboarding summary and hand off to `/blueprint` (greenfield or existing mode). Do not run `/blueprint`, `/spec-plan`, or implementation as part of this command.
