# Project Paths

Verified on YYYY-MM-DD. Treat a path as available only if it exists.

## Project

| Field | Value |
|---|---|
| Project | <project name> |
| Mode | greenfield \| existing |
| Repository root | <absolute path> |

## Documentation roots

| Root | Purpose | Status |
|---|---|---|
| `docs/requirements/` | Requirements catalog | present \| planned |
| `docs/architecture/` | HLD and LLD | present \| planned |
| `docs/specs/` | Spec plan and specifications | present \| planned |
| `docs/slices/` | Slice plans and slice documents | present \| planned |
| `docs/adr/` | Architecture Decision Records | present \| planned |
| `docs/glossary.md` | Canonical domain terms | present \| planned |
| `docs/` | Existing project documentation | present \| missing |

### Legacy or overridden paths

- <path> — <what it contains and why it is retained>

## Source roots

| Root | Purpose | Status |
|---|---|---|
| `<source-root>/` | <language/module responsibility> | verified \| planned |

## Verification commands

| Command | Purpose | Status |
|---|---|---|
| `<command>` | <tests / lint / build / run / e2e> | verified \| unknown |

## Workflow artifacts

| Path | Purpose |
|---|---|
| `artifact/<spec_id>/` | Research, recommendation, implementation plans, worklogs, reviews |
| `artifact/context/` | Shared project context |
| `artifact/prompts/` | Prompt templates copied for this project |
| `artifact/registry.md` | Spec and artifact registry |
| `work.md` | Project clarification and onboarding record |

## Notes

- <project-specific conventions, exclusions, or constraints>
