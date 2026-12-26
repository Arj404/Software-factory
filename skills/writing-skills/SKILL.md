---
name: writing-skills
description: Use when creating or editing a skill or command for this factory, or when an existing skill is ignored or rationalized around. Not for writing application code, general documentation, or guidance with no observed failure to fix.
---

# Writing Skills

Writing a skill is TDD applied to process documentation. Skills are code that shapes agent behavior; untested guidance is a guess. This protocol covers skills and commands in this repository and targets OpenCode.

## When to Create One

Create a skill when the technique was not obvious, you would reuse it across projects, the pattern is broad, or others would benefit. Do not create one for a one-off solution, a project-specific convention (put it in `instructions/`), a mechanical rule (automate it), or a "documentation update" with no failure to fix.

In this repo:

- Skills live at `skills/<name>/SKILL.md`; longer material goes in `skills/<name>/references/*.md`.
- Commands live at `command/<name>.md`.
- Frontmatter needs `name` and `description`; add provenance for adapted third-party content (see `instructions/documentation.instructions.md`).
- Use OpenCode tools (`subagent`, `question`, `skill`). No hooks, plugin manifests, home-directory config paths, model names, or harness-specific tool names.

## Description Is a Trigger, Not a Summary

The description tells an agent when to load the skill. It never summarizes the workflow: an agent that reads a summary follows the summary instead of reading the skill body.

- Start with a positive trigger: "Use when..." with concrete symptoms, situations, keywords, and error strings.
- End with an explicit negative trigger: "Not for ..." naming adjacent work and, when useful, the skill to use instead.
- Write third person. Keep it under 500 characters when possible (max 1024).
- Never put steps, roles, or workflow order in the description.

```yaml
# Bad: summarizes workflow
description: Use for TDD - write test first, watch it fail, write minimal code, refactor

# Good: triggers only, positive and negative
description: Use when implementing behavior test-first, mentioning red-green-refactor or adding integration tests. Not for spikes or throwaway prototypes.
```

## Progressive Disclosure

Keep `SKILL.md` focused, roughly 80-200 lines, with principles, decisions, and a quick reference. Move long protocols, templates, checklists, examples, and research into `references/<topic>.md`.

- Link a reference at the exact step that needs it and say when to read it ("read `references/bulletproofing.md` before writing discipline rules").
- Never repeat in `SKILL.md` what a reference already owns; link it.
- Write only what an agent would not know or do without being told.
- One excellent runnable example beats many mediocre ones. Do not dilute across languages.

## Match the Form to the Failure

Classify the baseline failure before writing guidance. The wrong form backfires.

| Baseline failure | Right form | Wrong form |
|---|---|---|
| Skips or violates a rule under pressure (knows better, does it anyway) | Prohibition + rationalization table + red flags | Soft guidance ("prefer", "consider") |
| Complies, but output has the wrong shape (bloated, buried answer, restated spec) | Positive recipe or contract: state what the output is, in order | Prohibition list ("don't restate", "never narrate") |
| Omits a required element from something they already produce | Structural: REQUIRED field or slot in the template | Prose reminders near the template |
| Behavior should depend on a condition | Conditional keyed to an observable predicate | Unconditional rule plus exemption clauses |

Two rules for whichever form you pick:

- **No nuance clauses.** "Don't X unless it matters" reopens negotiation; express a real exception as its own conditional on an observable predicate.
- **Exemption clauses do not scope.** "This limit doesn't apply to code blocks" still suppresses code blocks. Restructure so the rule cannot reach the exempt part.

## Bulletproofing Against Rationalization

When the failure is a discipline failure, read `references/bulletproofing.md` before writing. It covers closing loopholes explicitly, spirit-versus-letter counters, rationalization tables, red-flags lists, and violation-symptom triggers. Summary:

- State the rule, then forbid the specific workarounds.
- Record the rationalizations agents actually used in a two-column table ("Excuse" / "Reality").
- Add a "Red Flags" list an agent can self-check against when rationalizing.
- Add symptoms of "about to violate" to the description.

## Verify Before Shipping

**Iron law: no skill without a failing baseline first.** This applies to new skills and edits.

1. **RED — baseline:** run a pressure scenario without the skill using a fresh-context subagent. For discipline skills combine 3+ pressures (time, sunk cost, authority, exhaustion, social, pragmatic). Record the agent's choices and rationalizations verbatim. If the baseline does not exhibit the failure, stop: there is nothing to fix.
2. **GREEN — minimal skill:** write guidance that addresses those specific failures and the form their type requires. Re-run the same scenario with the skill present.
3. **REFACTOR — close loopholes:** capture any new rationalization verbatim, add an explicit counter, update the table and red flags, and re-test until the agent follows the rule under maximum pressure.

### Micro-test wording first

Full pressure scenarios are slow. Before them, verify wording itself:

1. One fresh-context sample per call (single-shot `subagent`), with the realistic context the guidance will live in.
2. Always include a no-guidance control. If the control does not show the failure, stop.
3. Run 5+ reps per variant; single samples lie.
4. Read every flagged match manually; template echoes and quoted counter-examples masquerade as hits.
5. Treat variance as a metric. Five different interpretations in five reps means the wording is not binding; tighten the form before adding words.

Micro-tests verify wording; pressure scenarios remain the final gate for discipline skills. Pure reference skills need retrieval and application tests, not rationalization pressure tests. Record the test setup, variant results, and verdict in `work.md` or `artifact/<spec_id>/worklog.md`.

## Shipping Checklist

- [ ] `name` matches the directory, lowercase letters, digits, hyphens only (max 64 chars).
- [ ] Description has a positive trigger and an explicit negative trigger; no workflow summary.
- [ ] `SKILL.md` is roughly 80-200 lines; long material lives in `references/`.
- [ ] Guidance form matches the baseline failure; nuance clauses removed.
- [ ] Behavior-shaping guidance was micro-tested against a no-guidance control (5+ reps, matches read manually).
- [ ] Discipline skills were pressure-tested before and after.
- [ ] Internal links resolve; no harness-specific paths, tools, model names, or hooks.
- [ ] Provenance frontmatter and attribution line present for adapted third-party text.
- [ ] Outcome and any remaining gaps recorded in `work.md`.

## Anti-Patterns

- **Narrative example:** "In session 2025-10-03 we found..." Too specific to reuse.
- **Workflow summary in description:** shortcuts the body.
- **Soft guidance for discipline failures:** invites rationalization.
- **Prohibition for shape problems:** measurably worse than a recipe.
- **Untested skill:** you watched yourself write it, not an agent use it.
- **Missing negative trigger:** the skill gets loaded for adjacent work and ignored where it matters.
- **Batch authoring:** test each skill before moving to the next.

---
