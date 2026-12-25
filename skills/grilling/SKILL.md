---
name: grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
---

Interview the user relentlessly until you reach a shared understanding. Map this as a **design tree**: every decision branches into the decisions that hang off it.

Work the tree in **rounds**. The **frontier** is every decision whose prerequisites are already settled: the questions you can ask _now_ without guessing at answers you haven't heard yet. Ask the whole frontier in one round: number each question and give your recommended answer. Then wait for the user's answers before the next round.

Format a round like so:

```
❓ **Q1** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>

---

❓ **Q2** - **<question title>**: <question body, might be multiple paragraphs, including multiple choices>

➡️ <your recommended answer>
```

Each round the user answers reshapes the tree: settled decisions push the frontier outward and unblock questions that depended on them. Recompute the frontier and ask the next round. A question whose answer depends on another question still open in this round belongs to a _later_ round, not this one.

Finding _facts_ is your job, never the user's. When a frontier question needs a fact from the environment (filesystem, tools, etc.), dispatch a sub-agent to find it; don't ask the user for anything you could look up yourself. Don't block on it: a running exploration is an unsettled prerequisite, so only the questions downstream of it wait for the sub-agent to report; ask the rest of the frontier now. The _decisions_ are the user's: put each to them and wait.

Use the `question` tool for structured choices when available; otherwise present the same numbered format in plain text. Ask every question in the frontier and wait for the user's answers before asking the next round.

The session is done when the frontier is empty: every branch of the design tree visited, nothing left silently assumed. Do not act on it until the user confirms you have reached a shared understanding.

## Record the Clarification

Before moving forward after the user confirms shared understanding, update repository-root `work.md` (create it when absent). Capture the date, the questions asked, the user's answers, the resulting decisions, any assumptions, remaining open questions, and the sources reviewed. Do not record unanswered questions as settled decisions. When the workflow has a dedicated template for `work.md`, follow it.

When a question settles domain vocabulary or an architectural choice, also follow `skills/domain-modeling/SKILL.md`: update `docs/glossary.md` for settled terms and offer an ADR in `docs/adr/` when the decision is hard to reverse, surprising without context, and the result of a real trade-off.
