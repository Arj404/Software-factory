---
name: restore-futures
description: Audit recent feature work for optionality erosion and propose behavior-preserving refactors before the next feature. Use after a slice/feature or when the codebase feels harder to change than it should.
---

# Restore Futures

Software is a balance of **features** (what it does today) and **futures** (what it can still cheaply become). Feature work spends optionality. This skill is the deliberate “rest between the notes”: inspect recent work, find where optionality was consumed, and propose a small, behavior-preserving refactoring plan before the next feature.

Load and use `Feature-vs-future-analysis.md` from `artifact/prompts/`, `~/.config/opencode/prompts/`, or the factory repository's `prompts/` directory as the detailed audit template when available; otherwise follow the criteria and report sections below.

## When to Use

- After a feature or spec is delivered, before starting the next one.
- After a particularly fast feature push that added abstractions, duplicate paths, or conditional sprawl.
- When the user says the codebase is getting harder to navigate or change.

This is a **review and planning** pass, not a feature pass. Do not change business behavior.

## 1. Pin the Scope

Establish the repository root and the audit target:

- The spec, task, feature, branch, or commit range supplied by the user.
- If the user gave no scope, ask for it with the `question` tool. Do not scan the whole repository silently.
- Read the relevant spec, plan, HLD/LLD, glossary, and recent diff/branch context.

## 2. Audit the Futures

Inspect the target code and recent changes across these dimensions:

1. **Cohesion and coupling** — where did new code make modules harder to change or blur boundaries?
2. **Duplication and abstraction leaks** — what behavior is repeated, or what missing domain concept would simplify both current and future code?
3. **Readability and human understanding** — which names, interfaces, or control flows became misleading or convoluted?
4. **Testability and safety** — which tests are brittle, or where are missing invariants/guards making future changes risky?

Cite file paths and line evidence. Limit findings to the audit scope unless a wider issue blocks safe refactoring.

## 3. Report

Write the report to `artifact/<spec_id>/futures-review.md` or, for an unassociated task, `artifact/task/<task-name>/futures-review.md` (honor an explicit one-off path if the user supplies it). Include:

- **Futures Health Check** — current trajectory, optionality risks, and the top three structural risks with evidence.
- **Prioritized Refactoring Plan** — each item includes P0/P1/P2 priority, problem, refactoring action, before/after snippets where useful, and verification.
- **Definition of Rest State** — a checklist of refactorings to complete before the next feature.
- **Recommendations** — whether to do a small cleanup now, schedule a broader refactor, or accept the risk.

Use `skills/grilling/SKILL.md` for any decision that changes interfaces or scope. Keep assumptions and open questions explicit. Do not propose speculative abstractions unless at least two concrete call sites exist or the domain concept is already explicit in the glossary.

## 4. Handoff

- Do not auto-apply the refactors. If the user wants them implemented, create/update a plan (using `skills/writing-plan/SKILL.md`) and run the relevant tests before and after.
- A behavior-preserving refactor must not change business behavior; isolate any required behavior change as a separate spec or task.
- Record the outcome and any accepted risks in `work.md` when it exists.
