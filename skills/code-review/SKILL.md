---
name: code-review
description: Review changes since a fixed point along two independent axes — Standards (does the code follow repo standards?) and Spec (does it match the originating spec?). Use when asked to review a branch, PR, commit range, or work-in-progress change. Not for implementing fixes or reviewing without a pinned fixed point.
---

# Code Review

Review the changes since a fixed point the user supplies along two independent axes:

- **Standards**: does the code conform to this repository's documented standards?
- **Spec**: does the code faithfully implement the originating specification or ticket?

Run both axes as separate reviews so one does not contaminate the other. When subagents are available, give each axis a fresh context window and aggregate their findings. Do not merge or rerank findings across axes.

## 1. Pin the Fixed Point

Use the commit, branch, tag, or merge-base the user named. If none was named, ask for it.

The diff is `git diff --merge-base <fixed-point>` plus untracked files (`git ls-files --others --exclude-standard`). List the commits with `git log <fixed-point>..HEAD --oneline`.

Confirm the fixed point resolves and the diff is non-empty before dispatching reviews. A bad ref or empty diff fails here, not inside a subagent.

## 2. Identify the Spec Source

Look for the originating specification, in this order:

1. References in commit messages (`#123`, `Closes #45`, etc.).
2. A spec path supplied by the user.
3. A matching document under `docs/specs/` (e.g. `docs/specs/Spec-<NN>.md` or the spec plan at `docs/specs/Spec-plan.md`).
4. If none exists, ask the user where the spec is. If there is no spec, skip the Spec axis and say so in the report.

## 3. Identify the Standards Sources

Find every file that documents how code should be written in this repository. Include `instructions/`, `AGENTS.md`, `CODING_STANDARDS.md`, and `CONTRIBUTING.md` when present.

Also apply the following judgment-call smell baseline. A documented repository standard overrides the baseline; skip anything tooling already enforces.

- **Mysterious Name** → rename it; if there is no honest name, the design is murky.
- **Duplicated Code** → extract the shared shape once.
- **Feature Envy** → move the method onto the data it envies.
- **Data Clumps** → bundle fields that travel together into one type.
- **Primitive Obsession** → give a domain concept its own small type.
- **Repeated Switches** → replace with polymorphism or one shared map.
- **Shotgun Surgery** → gather edits that always happen together.
- **Divergent Change** → split a module changed for unrelated reasons.
- **Speculative Generality** → delete abstraction or hooks the spec does not need.
- **Message Chains** → hide navigation behind one method on the first object.
- **Middle Man** → cut pass-through delegation.
- **Refused Bequest** → replace inheritance that ignores most of its parent with composition.

These are heuristics, never hard violations unless a repository standard makes them binding.

## 4. Check Before You Report

- Every finding needs a concrete failing case: "this input or situation leads to this wrong result or violated requirement." No case, no finding.
- Verify claims against the code before reporting. Re-read the lines and confirm the caller exists, the value can really be empty, and the code really is unused before claiming otherwise.
- Shape every finding in four parts: **location** (`path:line`), **problem** (what is wrong), **impact** (what goes wrong and for whom), and **fix** (the smallest change that works).
- A `shortcut:` comment that names its limit and upgrade trigger is a recorded decision, not a finding, unless the expected load already crosses that limit.
- Do not report style taste, "consider" suggestions, tooling-enforced style, or vague worries.

## 5. Run the Two Axes

Keep the two axes independent and do not merge or rerank across them.

**Standards review:** report every place the diff violates a documented standard (cite the file and rule), and any baseline smell you spot (quote the hunk). Distinguish hard violations from judgment calls. Do not report tooling-enforced style issues.

**Spec review:** report (a) requirements the spec asked for that are missing or partial, (b) behavior in the diff that was not asked for, and (c) requirements that look implemented but are wrong. Quote the spec line for each finding.

## 6. Aggregate

Present the two reports under `## Standards` and `## Spec`. Do not merge or rerank findings. End with:
- a one-line summary: total findings per axis, and the worst issue within each axis;
- **`Not checked:`** one line naming anything that mattered and could not be verified, or stating that everything material was checked.

If the user asked for a persisted review, save the report to the appropriate `artifact/<spec_id>/review.md` or `artifact/task/<task-name>/review.md` path.

Never edit repository files as part of a review. Fixes are a separate requested action.

## Receiving Review Feedback

When you are the author receiving review feedback, technical correctness beats social comfort:

- **No performative agreement.** Never reply "You're absolutely right", "Great point", or "Thanks for catching that". Restate the technical requirement or just fix it and state what changed.
- **Verify before implementing.** Check each suggestion against codebase reality first. If any item is unclear, stop and ask for clarification before implementing any of it; items can be related. If a suggestion seems wrong, push back with technical reasoning, not defensiveness.
- **YAGNI check.** When a reviewer suggests "implementing something properly", grep for actual usage. If nothing calls it, propose removing it instead of extending it.
- **Order of work.** Clarify unclear items first, then blocking issues, then simple fixes, then complex ones. Test each fix individually and check for regressions. If you pushed back and were wrong, say so factually and move on.
