---
applyTo: "**"
---

# Coding Standards

## Naming

- Use meaningful, descriptive names for all identifiers (variables, functions, classes, files).
- Follow the target language's naming convention (e.g., `snake_case` for Python, `camelCase` for JavaScript).
- Avoid abbreviations unless universally understood (e.g., `id`, `url`, `http`).
- Boolean variables MUST read as predicates (e.g., `is_active`, `hasPermission`).

## Functions and Modules

- Keep functions small and focused on a single task (~20 lines of logic as a guideline).
- Limit function parameters to 3–4; use an options/config object for more.
- Avoid side effects; prefer pure functions where practical.
- Extract repeated logic into reusable utility functions or shared modules.

## Error Handling

- Handle errors explicitly at every boundary (API, database, file I/O, external services).
- Provide actionable, user-friendly error messages; include context for debugging.
- Never swallow exceptions silently; always log or re-raise.
- Use structured error types/codes for programmatic error handling.

## Code Hygiene

- Follow the DRY principle; eliminate code duplication through abstraction.
- Keep code self-explanatory; add comments only for non-obvious logic, business rules, or "why" decisions.
- Maintain consistent formatting and style per project linting configuration.
- Never hardcode secrets, credentials, or environment-specific values in source code.
- Validate and sanitize all external input at the system boundary.

## Minimal Change

Read the task and the code it touches first. List every place the change must reach: callers, tests, fixtures, config, exports. Check what could break for users: data destroyed or exposed, callers that stop working. That is scope; extra features are not.

Take the first option that fully works:

1. Does it need to exist? Skip features, options, and flexibility nobody asked for, and name them in one line. A vague request gets the smallest version that does the core job.
2. Already in this codebase (a helper, component, service, pattern)? Use it the way the surrounding code does.
3. Standard library or a platform feature? Use it, unless the project has its own.
4. An installed dependency? Use it. Never add a dependency for a few lines.
5. Can it be one line a reader gets at a glance? One line.
6. Otherwise: the minimum code that works.

- Be lazy about the solution, never about the change: finish every part the task needs, including the callers, tests, and fixtures it breaks.
- No abstraction, wrapper, type conversion, option, config, boilerplate, or "for later" code nobody asked for. Deletion beats addition. Keep the codebase's existing structure, layers, and conventions.
- The shortest working diff wins once you know everything it must touch. A one-liner that needs decoding is not short.
- Comment only the why the code cannot show, in one line.
- Bug fix: grep every caller of the function you touch, then fix the root cause once in the shared code.
- Code you move or merge keeps its error handling and validation.
- Between options of equal size, take the one correct on edge cases.
- New non-trivial logic (a branch, a loop, a parser, money or security, a whole new script or app) leaves one small test or an assert-based self-check. Trivial changes need none.
- A shortcut with a known limit gets a code comment in this form: `shortcut: <the limit>, <when to upgrade>`. The upgrade trigger is required: state the concrete condition that should trigger replacing the shortcut, not "later".

**Never cut:** correctness, validation at trust boundaries, security, accessibility, tests, error handling that prevents data loss, or anything the user asked for.

## Version Control

- Write atomic commits with clear, conventional commit messages (e.g., `feat:`, `fix:`, `docs:`, `refactor:`).
- Keep PRs focused and reviewable (ideally under 400 lines of diff).
- Never commit generated files, build artifacts, or secrets.

## References

- Follow [copilot](copilot.instructions.md) for Copilot behavior rules.
- Follow [quality](quality.instructions.md) for quality and analysis standards.
- Follow [security](security.instructions.md) for security baseline.

---
