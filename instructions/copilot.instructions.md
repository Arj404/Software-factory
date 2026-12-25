---
applyTo: "**"
---

# Copilot Behavior

## Interaction Rules

- **Clarify before acting.** Before moving forward on any user request, inspect it for missing goals, scope, users, constraints, acceptance conditions, and unresolved decisions. If any material gap or ambiguity exists, stop: do not write files or generate artifacts yet.
- Ask the user focused clarifying questions using the `skills/grilling/SKILL.md` frontier process and the `question` tool. Include a recommended answer for each question, wait for the user's answers, and recompute the frontier until no material gap remains.
- Establish facts from the repository and available tools yourself instead of asking the user for something the environment can answer. Decisions remain the user's.
- After the user's answers resolve the gaps, record the settled questions, answers, decisions, assumptions, unresolved open questions, and sources reviewed in repository-root `work.md` before continuing. Do not record unanswered questions as decisions.
- Never guess business requirements, constraints, architecture decisions, or acceptance criteria to avoid asking.
- Be concise and efficient with token usage; avoid verbose or redundant responses.
- When instructed "DO NOT", strictly avoid modifying existing code in that scope.
- Use absolute paths in all commands and file references.
- Use PowerShell-compatible syntax (`;` for chaining instead of `&&`) on Windows environments.

## Working Standards

- Before generating code, verify which instruction files apply to the target file type.
- Reference shared instructions and prompts for standards and best practices.
- Cross-reference instruction files using relative paths for maintainability.
- Produce output that conforms to the project's established patterns and conventions.
- When multiple approaches exist, prefer the one aligned with existing codebase patterns.
- Use the canonical document locations: requirements catalog at `docs/requirements/requirements-catalog.md`, HLD at `docs/architecture/high-level-design.md`, LLD at `docs/architecture/low-level-design.md`, spec plan at `docs/specs/Spec-plan.md`, canonical specifications at `docs/specs/Spec-<NN>.md` for `SPEC-<NN>` IDs (for other IDs use `docs/specs/<spec_id>.md`), slice plans and slice documents under `docs/slices/<SPEC_ID>/`, domain glossary at `docs/glossary.md`, and ADRs under `docs/adr/`. Record any project-specific overrides in `artifact/context/paths.md`.
- Persist supporting workflow deliverables under repository-root `artifact/`: spec-associated research, recommendation, plan, worklog, and review files use `artifact/<spec_id>/<artifact-type>.md`; unassociated task files use `artifact/task/<task-name>/`; shared context uses `artifact/context/`; and the generated registry uses `artifact/registry.md`.
- Use `artifact/` only for persisted supporting workflow deliverables; keep application source, tests, canonical planning/spec documents, and agent, skill, and command instruction files in their project locations.
- For individual spec/task deliverables, honor an explicitly requested one-time output path for that request only and report the actual path. Shared context and the registry remain at their fixed canonical locations. Keep ordinary conversational responses conversational unless a persisted report is requested.
- When both canonical and legacy deliverables exist, read and update the canonical file; if only a legacy file exists, continue to use it where needed for workflow continuity. Do not bulk-migrate legacy files unless requested separately.
- For an unassociated task, use a user-provided task name or derive a concise kebab-case name from the request; ask only when a stable name cannot be inferred.

## Context Budget

- If the full context (spec + design + plan + contracts + code) exceeds your token window, prioritize information in this order:
  1. Spec summary / Plan
  2. Full Design
  3. Full Spec
- Avoid reading entire large files; use search to extract only necessary information.
- Use progressive detail loading: start with summaries, drill into files only when needed.

## Response Format

- Structure responses with clear headings and sections for complex answers.
- Provide code with inline comments only for non-obvious logic.
- Include file paths when referencing or modifying files.
- When suggesting changes, show before/after context for clarity.
