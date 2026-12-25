---
description: Sharpen domain terminology and record decisions in docs/glossary.md and docs/adr/
---

Refine the project's domain model for: `$ARGUMENTS`

- Load and follow `skills/domain-modeling/SKILL.md` and, when the task involves unresolved decisions, `skills/grilling/SKILL.md`.
- Treat `$ARGUMENTS` as the topic, feature, or question to sharpen. If it is missing, ask the user what area to model.
- Read `docs/glossary.md`, relevant requirements/HLD/LLD documents, and the implementation before proposing terms. Surface conflicts between the documented language and the code.
- Record confirmed terms in `docs/glossary.md` and offer an ADR in `docs/adr/` only when the decision is hard to reverse, surprising without context, and the result of a real trade-off.
- Update repository-root `work.md` with the questions, answers, decisions, and assumptions when material choices are settled.
- Do not rename domain terms in code or documents without explicit confirmation.
