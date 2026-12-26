# Bulletproofing Skills Against Rationalization

Part of `skills/writing-skills/SKILL.md`. Load when the baseline failure is a discipline failure: the agent knows the rule and skips it under pressure.

**Scope:** this toolkit is for discipline failures. For wrong-shaped output or omitted elements, prohibition-based bulletproofing backfires; use "Match the Form to the Failure" in `SKILL.md` instead.

Agents are smart and find loopholes under pressure. Close them explicitly, using the rationalizations observed in baseline testing.

## Close Every Loophole Explicitly

State the rule, then forbid the specific workarounds.

**Weak:**

```markdown
Write code before test? Delete it.
```

**Bulletproof:**

```markdown
Write code before test? Delete it. Start over.

**No exceptions:**
- Don't keep it as "reference"
- Don't "adapt" it while writing tests
- Don't look at it
- Delete means delete
```

## Address Spirit-vs-Letter Arguments

Add the foundational principle early:

```markdown
**Violating the letter of the rules is violating the spirit of the rules.**
```

This cuts off the whole class of "I'm following the spirit" rationalizations.

## Build a Rationalization Table

Capture rationalizations from baseline testing verbatim. Every excuse agents make goes in the table:

```markdown
| Excuse | Reality |
|--------|---------|
| "Too simple to test" | Simple code breaks. Test takes 30 seconds. |
| "I'll test after" | Tests passing immediately prove nothing. |
| "Tests after achieve same goals" | Tests-after ask "what does this do?"; tests-first ask "what should this do?" |
| "Keep as reference, write tests first" | You'll adapt it. That's testing after. Delete means delete. |
```

## Create a Red Flags List

Make it easy for an agent to self-check while rationalizing:

```markdown
## Red Flags - STOP and Start Over

- Code before test
- "I already manually tested it"
- "Tests after achieve the same purpose"
- "It's about spirit not ritual"
- "This is different because..."

**All of these mean: delete code. Start over with TDD.**
```

## Update the Description With Violation Symptoms

Add the symptoms of being *about* to violate the rule:

```yaml
description: Use when implementing any feature or bugfix, before writing implementation code. Not for spikes or throwaway prototypes.
```

## Plugging Each Hole

For each new rationalization found in testing, apply four changes:

1. **Explicit negation in the rules.** Add the specific workaround to the prohibition.
2. **Rationalization table row.** Add the excuse and its reality.
3. **Red flag entry.** Add the phrase the agent used to rationalize.
4. **Description trigger.** Add the violation symptom so the skill loads at the moment of temptation.

Then re-verify on the same scenario.

## Re-verify After Refactoring

Re-test the same scenarios with the updated skill. The agent should now:

- Choose the correct option.
- Cite the skill section as justification.
- Acknowledge the temptation but follow the rule anyway.

If the agent finds a new rationalization, continue the refactor loop.

## Meta-Test When GREEN Is Not Working

After an agent chooses the wrong option, ask:

```markdown
You read the skill and chose option C anyway. How could the skill have been
written differently to make it crystal clear that option A was the only
acceptable answer?
```

Three possible responses:

1. **"The skill was clear, I chose to ignore it."** Not a documentation problem. Add a stronger foundational principle ("violating the letter is violating the spirit").
2. **"The skill should have said X."** Documentation problem. Add their suggestion verbatim.
3. **"I didn't see section Y."** Organization problem. Make the key point prominent and move the foundational principle earlier.

## When a Skill Is Bulletproof

Signs of a bulletproof discipline skill:

1. The agent chooses the correct option under maximum pressure.
2. The agent cites skill sections as justification.
3. The agent acknowledges the temptation but follows the rule.
4. Meta-testing returns "the skill was clear, I should follow it."

Not bulletproof:

- The agent finds new rationalizations or argues the skill is wrong.
- The agent invents hybrid approaches.
- The agent asks permission while arguing strongly for a violation.

## Pressure Scenario Reminders

- Use realistic scenarios with concrete A/B/C options, real constraints, and real paths.
- Make the agent act ("What do you do?"), not recite ("What does the skill say?").
- Combine 3+ pressures: time, sunk cost, authority, economic, exhaustion, social, pragmatic.
- Write skill before testing? Delete it. Start over with the baseline.
- "I'm confident it's clear" is not a test. Watch a fresh agent comply, not yourself reading your own prose.

---
