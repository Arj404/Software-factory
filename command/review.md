---
description: Review changes since a fixed point along independent Standards and Spec axes
agent: reviewer
---

Review the changes since a fixed point: `$ARGUMENTS`

- Parse `$ARGUMENTS` as `<fixed-point> [spec-path]`. If no fixed point is supplied, ask the user for the commit, branch, tag, or merge-base before continuing.
- Load and follow the `code-review` skill as the authoritative review process.
- Identify the originating spec from the user-supplied path, commit references, or `docs/specs/`. If none exists, ask the user; if they confirm there is none, skip the Spec axis and state that in the report.
- Load the repository's standards from `instructions/`, `AGENTS.md`, `CODING_STANDARDS.md`, `CONTRIBUTING.md`, and the shared smell baseline in the skill.
- If `docs/constraints.md` exists, check the change against the project quality bar and flag any silent weakening; the `quality-constraints` skill covers recording and guarding it.
- Run the Standards and Spec reviews separately. When subagents are available, give each a fresh context window and aggregate their reports under `## Standards` and `## Spec` without merging or reranking findings.
- When the change touches security-sensitive surface (authentication, authorization, input parsing, secrets, file paths, outbound requests, access control, dependency or pipeline changes), run a separate security review pass via the `security-audit` skill and keep its findings separate from the Standards and Spec axes.
- Check the author's completion evidence against the `verification-before-completion` skill (PASS / FAIL / BLOCKED from real command output); an unrun check is not a PASS.
- Present the report in your reply. Never modify source, tests, configuration, instructions, skills, or commands. When the user asks for a saved report, write only that one file at the supplied path or the appropriate `artifact/<spec_id>/review.md` / `artifact/task/<task-name>/review.md`, using a shell write (edit is denied).
