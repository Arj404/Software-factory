---
name: domain-modeling
description: Build and sharpen a project's domain language. Use when grilling resolves terminology, writing/editing docs/glossary.md, or recording an architecture decision as an ADR. Not for renaming identifiers in code or for general documentation edits.
---

# Domain Modeling

Use this skill to keep the project's domain language precise and its hard decisions documented. It is active discipline: challenge vague or conflicting terms, test them with concrete scenarios, and write the confirmed result down.

## Files

- **`docs/glossary.md`** — canonical domain terms, definitions, and known synonyms/terms to avoid. Create it when the first term is settled; keep it free of implementation details.
- **`docs/adr/`** — Architecture Decision Records. Create the directory when the first ADR is needed. Use sequential four-digit filenames such as `0001-choose-postgresql.md` and maintain `docs/adr/README.md` when useful.
- Use `references/glossary-template.md` and `references/adr-template.md` for the format.

## During a Session

### Challenge Against the Glossary

When the user uses a term that conflicts with an existing entry in `docs/glossary.md`, say so immediately and ask which meaning is intended.

### Sharpen Fuzzy Language

When a vague or overloaded term appears, propose a precise canonical term. Prefer specific domain nouns over generic ones: **Invoice** over “record,” **Leaseholder** over “user” when that is the actual role.

### Test With Concrete Scenarios

When a relationship or boundary is being discussed, invent an edge-case scenario that forces precision about where one concept ends and another begins.

### Cross-Check the Code

When the user states how something works, check whether the code agrees. If it does not, surface the contradiction instead of documenting a half-truth.

### Update the Glossary Inline

When a term is settled, add or update it in `docs/glossary.md` immediately rather than batching it later. Keep definitions short and implementation-neutral.

### Offer ADRs Sparingly

Offer to create an ADR only when all three are true:

1. The decision is hard to reverse.
2. A future reader would wonder why it was made without context.
3. It was a real trade-off with genuine alternatives.

If any criterion is missing, skip the ADR. Keep the decision in `work.md` or the relevant design document instead.

## Output Discipline

- Record confirmed terms in `docs/glossary.md`; do not leave them only in conversation.
- Record accepted decisions in `docs/adr/`; link them from the relevant HLD/LLD or `work.md`.
- Do not rename business terms in code or documents without the user's confirmation.
