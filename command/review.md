---
description: Review changes since a fixed point along independent Standards and Spec axes
agent: reviewer
---

Review the changes since a fixed point: `$ARGUMENTS`

- Parse `$ARGUMENTS` as `<fixed-point> [spec-path]`. If no fixed point is supplied, ask the user for the commit, branch, tag, or merge-base before continuing.
- Load and follow `skills/code-review/SKILL.md` as the authoritative review process.
- Identify the originating spec from the user-supplied path, commit references, or `docs/specs/`. If none exists, ask the user; if they confirm there is none, skip the Spec axis and state that in the report.
- Load the repository's standards from `instructions/`, `AGENTS.md`, `CODING_STANDARDS.md`, `CONTRIBUTING.md`, and the shared smell baseline in the skill.
- If `docs/constraints.md` exists, check the change against the project quality bar and flag any silent weakening; `skills/quality-constraints/SKILL.md` covers recording and guarding it.
- Run the Standards and Spec reviews separately. When subagents are available, give each a fresh context window and aggregate their reports under `## Standards` and `## Spec` without merging or reranking findings.
- When the change touches security-sensitive surface (authentication, authorization, input parsing, secrets, file paths, outbound requests, access control, dependency or pipeline changes), run a separate security review pass via `skills/security-audit/SKILL.md` and keep its findings separate from the Standards and Spec axes.
- Check the author's completion evidence against `skills/verification-before-completion/SKILL.md` (PASS / FAIL / BLOCKED from real command output); an unrun check is not a PASS.
- Do not edit repository files. If the user asked for a saved report, write it to the supplied path or the appropriate `artifact/<spec_id>/review.md` / `artifact/task/<task-name>/review.md`.
