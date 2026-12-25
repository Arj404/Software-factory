# Project Instructions

Guidance for AI coding agents working in this repository.

## Project

- **Name:** <project name>
- **Purpose:** <one-line summary>
- **Mode:** greenfield | existing

## Sources of Truth

- Requirements: `docs/requirements/requirements-catalog.md`
- Architecture: `docs/architecture/high-level-design.md` and `docs/architecture/low-level-design.md`
- Specs: `docs/specs/Spec-plan.md` and `docs/specs/Spec-<NN>.md`
- Project context: `artifact/context/overview.md` and `artifact/context/paths.md`
- Domain language: `docs/glossary.md`
- Decisions: `docs/adr/`

## Commands

- **Install:** `<command>`
- **Run:** `<command>`
- **Test:** `<command>`
- **Lint / Format:** `<command>`
- **Build:** `<command>`
- **End-to-end verify:** `<command>`

## Working Rules

- Read `artifact/context/paths.md` before exploring or changing the codebase.
- Use `/blueprint` for requirements, HLD, and LLD; do not edit source code during planning.
- Use `/tdd` for behavioral implementation and `/review` for independent review.
- Update canonical docs in `docs/` when behavior, contracts, or terminology changes.
- Update `artifact/registry.md` and the relevant worklog when completing workflow artifacts.
- Do not commit secrets or local environment files.

## Verification

<Document the exact command that proves a change is healthy before opening a PR.>
