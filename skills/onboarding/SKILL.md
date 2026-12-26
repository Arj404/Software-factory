---
name: onboarding
description: Use when bootstrapping a greenfield or existing repository into the software factory workflow — creates the workspace skeleton, project context, prompt templates, and onboarding record without changing application code. Not for re-onboarding a repository that already has artifact/context/paths.md, and not for writing the blueprint documents themselves.
---

# Project Onboarding

This skill prepares a target repository for the software factory. It is a setup pass, not a planning or implementation pass: it creates or verifies the workspace skeleton and project context, then hands off to `/blueprint`.

It applies to two modes:

- **Greenfield** — no application source exists yet.
- **Existing** — code, tests, configuration, schemas, and/or documentation already exist.

Do not change application source, tests, or infrastructure. Never overwrite an existing file; inspect it and ask before replacing or appending content.

## Inputs and Outputs

Inputs:

- Optional mode from the invocation (`greenfield` or `existing`) and any project note.
- Existing repository state, `work.md`, `artifact/context/`, `docs/`, `README.md`, and `AGENTS.md`.
- Installed factory templates under `~/.config/opencode/prompts/` (or the repository's `prompts/` directory when working inside this factory).

Outputs:

- Workspace skeleton: `docs/requirements/`, `docs/architecture/`, `docs/specs/`, `docs/slices/`, `docs/adr/`, `docs/glossary.md`
- Workflow support: `artifact/context/paths.md`, `artifact/context/overview.md`, `artifact/prompts/`, `artifact/registry.md`, `artifact/task/`
- Onboarding record: repository-root `work.md`
- Project guidance: `AGENTS.md` when absent and confirmed by the user

## 0. Resolve the Mode and Read State

1. If `work.md` records an already-confirmed mode, use it. If an explicit mode was supplied with the command, confirm it only when the repository suggests a different mode.
2. Otherwise infer the candidate from the repository:
   - **Existing** — application source, tests, schemas, infrastructure, or existing architecture/requirements docs are present.
   - **Greenfield** — none of those exist; documentation or configuration alone does not make a project existing.
3. Ask the user to confirm the mode with the `question` tool unless it is already recorded. Never assume silently.
4. Read existing `work.md`, `artifact/context/paths.md`, `artifact/context/overview.md`, `README.md`, `AGENTS.md`, and the repository layout. Record what exists and what is missing.

## 1. Discover Project Context

Establish facts from the repository before asking the user. Never ask for something the environment can answer.

- **Existing mode:** inspect top-level source roots, test layout, build config, CI workflows, migrations/schemas, API contracts, and existing docs. Note verified paths and the commands that run tests, linting, builds, and the application. For each material claim, record the path or symbol supporting it.
- **Greenfield mode:** read the user brief and any existing docs. Treat absent code as expected, not as a gap to invent around.
- **Both modes:** identify any existing docs that should be preserved or treated as legacy (for example `docs/PRD/` or a different architecture directory from before this workflow).

Record the discovered paths and sources in `work.md` and in the generated `artifact/context/paths.md`.

## 2. Ask the Onboarding Frontier

Load and follow the `grilling` skill. Ask this frontier in rounds, with a recommended answer for each question, and wait for the answers before writing files.

At minimum, resolve:

1. The confirmed mode (greenfield or existing).
2. The project name and a one-paragraph description or purpose.
3. The source roots and verification commands (existing mode), or the expected source roots when known (greenfield).
4. Whether existing documentation paths are canonical or should be preserved as legacy.
5. Whether to create `AGENTS.md` when absent, and whether to add a factory navigation section to an existing `AGENTS.md`.
6. Whether to copy missing prompt templates into `artifact/prompts/`.

When a question settles a domain term or architectural trade-off, follow the `domain-modeling` skill and record the glossary/ADR outcome. After each round, update `work.md` with the questions, answers, decisions, assumptions, open questions, and sources reviewed.

## 3. Scaffold the Workspace

Create only missing directories and files. Do not overwrite or delete existing content.

### Directories

Create:

```text
docs/requirements/
docs/architecture/
docs/specs/
docs/slices/
docs/slices/standalone/
docs/adr/
artifact/context/
artifact/prompts/
artifact/task/
```

`docs/` may already contain unrelated documentation; preserve it.

### Files and Templates

Use the skill's `references/` templates or the named source templates:

- `docs/glossary.md` — if absent, start from the `domain-modeling` skill's `references/glossary-template.md`.
- `docs/adr/README.md` — if absent, start from `references/adr-readme-template.md`.
- `artifact/context/paths.md` — if absent, fill `references/project-paths-template.md` with verified paths and commands.
- `artifact/context/overview.md` — if absent, fill `references/project-overview-template.md` with confirmed facts only.
- `artifact/registry.md` — if absent, start from `references/registry-template.md`.
- `work.md` — if absent, start from the `blueprint` skill's `references/work-md-template.md`; if present, append onboarding decisions without deleting existing history.
- `artifact/prompts/` — copy missing prompt templates from the installed factory's `prompts/` directory (or `~/.config/opencode/prompts/` if available). Do not overwrite an existing template. Preserve the `design/` subdirectory.
- `AGENTS.md` — if absent and the user agreed, create it from `references/agents-md-template.md`. If it exists, do not overwrite it; offer to append the navigation pointer only after user confirmation.

For `artifact/context/paths.md`, distinguish verified-present paths from planned paths and list the actual test/lint/build commands when known. Never claim a path exists until you have verified it.

## 4. Record and Complete

Update `work.md` with:

- confirmed mode, project name, and onboarding date;
- questions asked and answers received;
- files created (and existing files preserved);
- verified source roots and verification commands;
- legacy or overridden documentation paths;
- assumptions and unresolved open questions;
- the next command to run.

Do not create empty draft requirement, HLD, or LLD files. Those are created by the `/blueprint` stages after their own questions and approval gates.

## 5. Handoff

Present a short summary with:

- mode and project root;
- created files/directories;
- preserved existing files and any paths treated as legacy;
- source roots and commands discovered;
- any unresolved onboarding questions.

Then hand off:

- Greenfield: run `/blueprint` (or `/requirements` for one stage at a time).
- Existing: run `/blueprint` in existing mode.
- After the LLD is approved: `/spec-plan` → `/spec` → `/plan` → `/tdd` or `/code`.
- For large UI work: `/deliver-ui` when the project profile matches; otherwise use the generic spec/plan/implement loop.

Do not start the blueprint questions, specs, or implementation as part of this onboarding command.
