---
description: Research and evaluate technical options using ToT analysis
agent: researcher
---

The **spec_id** is: `$ARGUMENTS`

**Research and evaluate** technical options for this feature.

- Read `artifact/context/constraints.md` for established preferences
- Read the canonical spec at `docs/specs/` (`Spec-<NN>.md` for `SPEC-<NN>` IDs; `<spec_id>.md` for other IDs).
- Identify all technical decisions needed for this feature.
- For each decision:
  - If preference exists → use it.
  - If not → **ask me** (one question at a time, with options).
  - If I want evaluation → run full Tree-of-Thought analysis with 3–5 options.
- If the feature requires data persistence → produce a conceptual database model with ERD.
- Update `artifact/context/constraints.md` with confirmed decisions, preserving existing legacy preferences if initializing the canonical file.
- Write substantive findings to `artifact/$ARGUMENTS/research.md`, recommendations to `artifact/$ARGUMENTS/recommendation.md`, and supporting analysis directly under `artifact/$ARGUMENTS/`.
- Honor and report an explicitly requested one-time output location for this request only.

Follow the Researcher agent workflow: read inputs, preference discovery, ToT analysis, database modeling, update constraints, output recommendation, and ask for approval.
