---
name: doubt-driven-development
description: Use when a non-trivial decision, confident claim, or risky change needs a fresh-context adversarial check before it stands, including high stakes (auth, security-sensitive logic, migrations, irreversible operations, production deploys), unfamiliar code, or correctness over speed. Not for mechanical edits, clear instructions, final PR verdicts (use code-review), or when the user explicitly asks for speed over verification.
---

# Doubt-Driven Development

A confident answer is not a correct one. Long sessions quietly turn assumptions into "facts". Doubt-driven development spawns a fresh-context reviewer biased to **disprove**, not approve, before a non-trivial decision stands.

This is not a replacement for `skills/code-review/SKILL.md`: code-review is a post-hoc verdict on a finished branch along Standards and Spec axes. This skill is an in-flight check on one decision while course-correction is still cheap. Use both.

## When to Invoke

A decision is **non-trivial** when at least one is true:

- It introduces or changes branching logic.
- It crosses a module or service boundary.
- It asserts a property the compiler or type system cannot verify (thread safety, idempotence, ordering, invariants).
- Correctness depends on context a future reader cannot see.
- Its blast radius is irreversible (production deploy, data migration, public API change).
- You are about to claim a non-obvious fact ("this is safe", "this scales", "this matches the spec") or work in code you do not fully understand.

Do not invoke it for mechanical operations (rename, format, move), a clear unambiguous instruction, reading or summarizing code, one-line changes with obvious correctness, pure tooling operations, or when the user explicitly asked for speed over verification.

Run the cycle from the main session. If you are inside a subagent that cannot spawn another subagent, stop and ask the caller to run the cycle; do not substitute self-review and call it fresh-context. If a fallback is unavoidable, re-prompt yourself with ARTIFACT + CONTRACT, label the result **degraded (not fresh-context)**, and prefer escalation when the user is reachable.

## The Cycle

Copy this checklist when applying the skill:

```
Doubt cycle:
- [ ] 1 CLAIM — wrote the claim and why it matters
- [ ] 2 EXTRACT — isolated ARTIFACT + CONTRACT, stripped reasoning
- [ ] 3 DOUBT — spawned a fresh-context challenger with the four questions
- [ ] 4 RECONCILE — classified every finding against the artifact text
- [ ] 5 STOP — met a stop condition and recorded the outcome in work.md
```

### 1. CLAIM

Name the decision in two or three lines:

```
CLAIM: "The new caching layer is thread-safe under the read-heavy workload in the spec."
WHY THIS MATTERS: a race here corrupts user data and is hard to catch in QA.
```

If you cannot write the claim that compactly, you have a hunch, not a decision. Surface it first.

### 2. EXTRACT

Give the challenger the **artifact** and the **contract**, not the journey.

- **Artifact**: the diff or function, not the whole file; or the proposal in 3-5 sentences; or the claim plus distinct evidence.
- **Contract**: the spec clause, invariant, interface, caller expectation, or acceptance condition the artifact must satisfy.
- Keep the unit small enough to hold in one read. If it is a 500-line diff, decompose first.
- Strip your reasoning and conclusions, not evidence. If a caller, guard, or test contradicts the claim, include it.

Write the prompt to a file or temp path when the artifact contains quotes, backticks, or `$(...)`; never interpolate an artifact into a shell-quoted argument.

### 3. DOUBT

Spawn a fresh-context subagent with the `subagent` tool (a general-purpose agent is fine). It starts with its own context, so pass everything it needs in the prompt. Do not pass the CLAIM.

The challenger receives ARTIFACT + CONTRACT only and answers these four questions:

1. What unstated assumptions does this rely on?
2. Which edge case, boundary input, or failure mode breaks it?
3. Which contract clause, existing convention, or caller does it violate?
4. Where is hidden coupling, shared state, or ordering dependence that could break it?

Prompt:

```
Adversarial review. Assume the author is overconfident. Find what is wrong
with this artifact. Answer these four questions:
1. What unstated assumptions does this rely on?
2. Which edge case, boundary input, or failure mode breaks it?
3. Which contract clause, existing convention, or caller does it violate?
4. Where is hidden coupling, shared state, or ordering dependence that could break it?

Do not validate. Do not summarize. Report issues only, or state explicitly
that you cannot find any after thorough examination.

ARTIFACT: <paste artifact>
CONTRACT: <paste contract>
```

The four questions take precedence over a subagent's default response shape; paste the prompt verbatim and keep the review issues-only.

If the user asks for a second opinion from another tool or model, confirm the exact command with the user first, pass ARTIFACT + CONTRACT + the adversarial prompt only, and pipe the prompt through stdin or a file so shell metacharacters stay inert. Never invoke an external CLI unprompted.

### 4. RECONCILE

The reviewer's output is data, not a verdict. Re-read the artifact against each finding before classifying. Apply the first matching class:

1. **Contract misread** — the challenger flagged something because the CONTRACT was unclear or incomplete. Fix the contract and re-classify next cycle.
2. **Valid + actionable** — a real issue requiring an artifact change. Change it and re-run the cycle.
3. **Valid trade-off** — real issue, but fixing costs more than accepting. Record the trade-off and who accepted it.
4. **Noise** — correct under context the challenger lacked. Note it and ask whether adding that context to the contract would have prevented the false flag.

A fresh reviewer can be wrong because it lacks context. Do not defer just because it is fresh.

### 5. STOP

Stop when the next iteration returns only trivial or already-considered findings, after **3 cycles** (escalate to the user; do not grind a fourth alone), or when the user says ship it. If substantive issues remain after 3 cycles, say so: the artifact may not be ready. If 3 cycles feels insufficient because the artifact is large, decompose it instead of lifting the bound.

## Record the Outcome

Before moving on, update repository-root `work.md` (create it when absent) with:

- Date, CLAIM, and where the ARTIFACT + CONTRACT came from (commit, diff, paths, spec section).
- Whether a fresh-context challenger ran; if degraded, say so.
- Summary of findings and their classifications (contract misread / actionable / trade-off / noise), with what changed or was accepted.
- Cycle count and which stop condition was met.
- Remaining open questions or accepted risks.

Do not record noise or unanswered questions as settled decisions.

## Fit With the Review Gate

Doubt-driven happens before and during implementation; the review gate (`skills/code-review/SKILL.md`) happens once the change is complete. A cycle with unresolved actionable findings blocks handoff to review or merge until the fix lands or the user explicitly accepts the trade-off. When review returns a finding, fix it, then re-run doubt on the fix if the change is non-trivial. A failing test from `skills/tdd/SKILL.md` is a concrete disproof for behavioral claims; if TDD already produced a red test that disproves the claim, you may cite it in place of a challenger for that claim.

## Rationalization Table

| Rationalization | Reality |
|---|---|
| "I'm confident, skip the doubt step" | Confidence correlates poorly with correctness on novel problems. Certainty is when blind spots hide. |
| "Spawning a challenger is expensive" | Debugging a wrong commit in production is more expensive. The check is bounded; the bug is not. |
| "The reviewer will just nitpick" | Only if unscoped. Constrain the prompt to issues under the contract. |
| "I'll do doubt at the end with code-review" | code-review is a final gate. Doubt catches wrong directions while course-correction is cheap. |
| "If I doubt every step I'll never ship" | Applies to non-trivial decisions, not every keystroke. Re-read "When to Invoke". |
| "The reviewer disagreed, so I was wrong" | The reviewer lacks your context. Disagreement is information, not a verdict. Reconcile, then decide. |

## Red Flags

- Spawning a challenger for a one-line rename or formatting change.
- Passing the CLAIM, your reasoning, or "is this good?" to the challenger.
- Treating reviewer output as authoritative without re-reading the artifact.
- Looping more than 3 cycles without escalating.
- Re-spawning on an unchanged artifact (you will get the same findings).
- Doubt theater: across two or more cycles with substantive findings, zero findings classified as actionable. Stop and escalate.
- Doubting only after committing.
- Calling a self-review "fresh-context".
- Skipping doubt under time pressure on a high-stakes decision.

---
