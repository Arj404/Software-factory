---
name: retro
description: Retrospect on a coding session and turn recurring friction into better instructions, checks, and skills. Use after a session, failed gate, or review to improve the factory itself.
---

# Retrospective

The factory should compound: every session should leave the environment a little better. A retro turns what happened into concrete improvements to instructions, checks, and tools instead of a general feeling.

## 1. Scope

Read the session, diff, failing checks, or review the user points to. Inspect the repository's existing checks first — `package.json`, Makefile, CI workflows, linter config, test commands — so you do not recommend a check that already exists but is unwired or broken.

## 2. Look for Improvements

Use these categories:

- **Navigation** — was it hard to find files or understand hidden dependencies? Recommend a pointer or a structural fix.
- **Automated checks** — what mistake could a lint, typecheck, test, hook, or CI job catch? Prefer a mechanical check over more prose. A repo without a working guardrail is itself a finding.
- **Coding standards** — should a reviewer rule be added, removed, or clarified? Mechanical rules get a lint/check rule; judgement calls stay in `instructions/`.
- **Global instructions** — is `AGENTS.md` or `copilot.instructions.md` carrying too much, or repeating what a check already enforces?
- **Tool economy** — did the agent make expensive or redundant tool calls that a better command or pointer would avoid?
- **Information access** — was useful runtime or third-party information unavailable? Suggest read-only access, logs, or a helper.
- **No-ops** — which instructions did not change agent behavior and should be removed?

## 3. Report and Apply

Present candidates ordered by severity, each with evidence (file, command, or transcript), the proposed change, and whether it is mechanical or a judgement call.

Do not stop at writing more documentation. If the issue is mechanical, propose the check. If the user approves an edit, update the smallest responsible file: instruction, skill, command, linter config, test, or CI workflow. Record the change and outcome in `work.md` when it exists.
