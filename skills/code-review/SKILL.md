---
name: code-review
description: Review changes since a fixed point along two independent axes — Standards (does the code follow repo standards?) and Spec (does it match the originating spec?). Use when asked to review a branch, PR, commit range, or work-in-progress change.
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

## 4. Run the Two Axes

**Standards review:** report every place the diff violates a documented standard (cite the file and rule), and any baseline smell you spot (quote the hunk). Distinguish hard violations from judgment calls. Do not report tooling-enforced style issues.

**Spec review:** report (a) requirements the spec asked for that are missing or partial, (b) behavior in the diff that was not asked for, and (c) requirements that look implemented but are wrong. Quote the spec line for each finding.

## 5. Aggregate

Present the two reports under `## Standards` and `## Spec`. Do not merge or rerank findings. End with a one-line summary: total findings per axis, and the worst issue within each axis. If the user asked for a persisted review, save the report to the appropriate `artifact/<spec_id>/review.md` or `artifact/task/<task-name>/review.md` path.

Never edit repository files as part of a review. Fixes are a separate requested action.
