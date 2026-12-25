---
applyTo: "**"
---

# Copilot Behavior

## Interaction Rules

- Focus on user intent; do not hallucinate requirements or ask unnecessary questions unless essential for a decision.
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
- Persist workflow deliverables under repository-root `artifact/`: spec-associated files use `artifact/<spec_id>/<artifact-type>.md`, unassociated task files use `artifact/task/<task-name>/`, shared context uses `artifact/context/`, and the generated registry uses `artifact/registry.md`.
- Use `artifact/` only for persisted workflow deliverables; keep application source, tests, and agent, skill, and command instruction files in their project locations.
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
