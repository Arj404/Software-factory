---
description: Audit recent feature work for optionality loss and propose behavior-preserving refactors
---

Run a **Futures vs Features** audit for: `$ARGUMENTS`

- Load and follow `skills/restore-futures/SKILL.md`.
- Treat `$ARGUMENTS` as the audit scope (spec ID, task name, branch, or commit range). If it is empty or ambiguous, ask the user for scope with the `question` tool before inspecting the repository.
- Read the relevant spec, plan, HLD/LLD, glossary, and recent changes. Use `Feature-vs-future-analysis.md` from `artifact/prompts/`, `~/.config/opencode/prompts/`, or the factory repository's `prompts/` directory as the report template when available.
- Audit cohesion/coupling, duplication and missing abstractions, readability/human understanding, and testability/safety. Cite file paths and lines.
- Do not change code or behavior in this command. Write the report to `artifact/<spec_id>/futures-review.md` or `artifact/task/<task-name>/futures-review.md` (or the explicit one-off path supplied by the user).
- Present the **Futures Health Check**, top risks, prioritized refactoring plan, and **Definition of Rest State**. Ask whether to turn the refactoring plan into a separate implementation plan before the next feature.
