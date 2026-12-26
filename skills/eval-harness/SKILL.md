---
name: eval-harness
description: Define and run capability and regression evaluations for skills, prompts, and agent workflows. Use when specifying success criteria, measuring reliability, comparing baseline and candidate behavior, or adding a case to evals/cases. Not for writing product unit tests, benchmarking model cost or latency, or judging a single ad-hoc response without a baseline.
---

# Eval Harness

Evals are the unit tests of agent behavior and skill routing. They are first-class
repository artifacts: define them before changing a skill, prompt, or command,
run them on every change, and version them with the code they guard.

This repository ships a deterministic, zero-dependency runner:

```bash
make evals          # or: node scripts/evals/run-evals.mjs
```

The runner checks `evals/cases/*.json` against the live `skills/*/SKILL.md` and
`command/*.md` frontmatter. It is offline and safe for CI.

## Eval Types

### Capability evals

Capability evals ask whether a skill or workflow can meet a new requirement.
They fail before the capability exists and pass after it is added. Use them for
new skill triggers, new command routes, and new behavior.

### Regression evals

Regression evals pin behavior that already works. They pass on the baseline and
must keep passing on the candidate. Add one whenever a fix or description change
could disturb adjacent routing or output. In this repository, every new skill
gets at least one positive trigger case and one negative trigger case naming the
skill that should own the request instead.

## Metrics

- **pass@k** — at least one success in `k` attempts. Useful for capability evals
  where exploration is acceptable.
- **pass^k** — all `k` trials succeed. Higher bar for reliability and for
  regression evals; use it for critical paths.
- **Rank-1 rate** — share of positive trigger prompts that rank their own skill
  first. Track it as a ratchet: raise the floor as descriptions improve, never
  lower it to make a regression pass.

For deterministic evals, `k = 1` and the metrics collapse to pass/fail. Report
counts, not just percentages, and name the failing prompt so the run output is
actionable.

## Grading Order

Prefer the cheapest, most deterministic grader that can decide the case:

1. **Code-based grader** — assertions, file checks, exit codes, deterministic
   routing matches. Use first whenever the requirement can be expressed as an
   assertion. Code graders are reproducible and cheap.
2. **Model-based grader** — a rubric judge for open-ended output. Give the
   baseline and candidate the same rubric, fixtures, and prompt. Pin the rubric
   and record the request so scores can be audited.
3. **Human grader** — flag security, irreversible, or ambiguous judgment calls
   for a person. Never fully automate security decisions.

When one case can be graded by code, do not grade it by model. When a model
grader disagrees with a code grader, the code grader wins.

## Baseline vs Candidate

Every behavioral comparison runs the same fixture and rubric against two arms:

- **baseline** — the current or previous behavior, with no new skill applied.
- **candidate** — the change under test.

Discipline that keeps the comparison honest:

- **Same-agent baseline.** The baseline is the real agent doing the task without
  the skill, not a chatty single-shot completion. Any difference should be the
  skill's effect.
- **Isolated workspace.** Each run gets a fresh throwaway directory outside the
  repository's history, with user dotfiles, hooks, and memory disabled, so
  neither arm inherits context from the other or from the contributor's machine.
- **Hidden checks.** Keep the grading assertions out of the prompt and fixture
  the agent can read. Grade what the agent produced, not what it was told it
  would be graded on.
- **Selftested graders.** Every grader ships with a known-good reference that
  must pass and a known-bad reference that must fail. Run the self-test before
  trusting a score on real submissions. If the grader cannot separate good from
  bad, fix the grader first.
- **Offline rescore.** Preserve raw outputs and workspaces so a metric or rubric
  change can be recomputed without paying for generation again. Rescore is a
  code change with its own review, never a hand-edit of numbers.

## Workflow

### 1. Define before coding

Write the case before changing the skill, description, or command. Record the
prompt, the skill or command that should own it, the expected outcome, and the
threshold. If you cannot state what failure looks like, the case is not ready.

### 2. Run the deterministic baseline

Run `make evals` on the unchanged repository. Record which cases pass, which
fail, and the rank-1 rate. A new capability case should fail here; a regression
case should pass.

### 3. Make the change

Edit the skill description, skill body, or command. Keep changes small enough
that a case failure points to one change.

### 4. Re-run and compare

Run `make evals` again. Capability cases should move from fail to pass without
turning regression cases red. If a description-vocabulary gap shows up, fix the
description, not the prompt in the case.

### 5. Report

Include:

- baseline and candidate revisions or working-tree state
- runner command and case files touched
- pass/fail counts and rank-1 rate for both arms
- skipped or missing checks and why
- links to raw results when a model or human grader was used

## Case Format

One JSON file per skill under `evals/cases/<skill-name>.json`:

```json
{
  "skill_name": "tdd",
  "trigger": {
    "positive": [
      { "prompt": "Write a failing test before fixing this bug", "top_k": 3 }
    ],
    "negative": [
      { "prompt": "Review this diff before I merge it", "owner": "code-review" }
    ]
  }
}
```

- `skill_name` must match the filename and an existing skill directory.
- `positive` prompts should sound like what a user actually types. Do not copy
  the description verbatim; that games the eval.
- `negative` prompts belong to another skill. Set `owner` whenever possible so
  the case asserts the owner outranks this skill, not just that this skill is
  not first.
- Command routing lives in `evals/cases/command-routing.json` with a `routes`
  list of prompts, the expected command, and optional required frontmatter.

Every new skill needs its own case file with at least two positive prompts and
one negative prompt. Existing skills are covered incrementally; add a case when
you touch a skill or find a routing gap.

## Versioning and the Rejected-Changes Ledger

- Version eval cases in the same commit as the skill or command they test.
- Keep thresholds and rubrics in the repository, not in someone's shell.
- Maintain a **rejected-changes ledger** (in the pull request description or
  `artifact/<spec_id>/rejected-changes.md`) listing candidate changes that were
  tried and rejected because evals regressed, with the case names and scores.
  The ledger prevents re-litigating the same change and documents why the
  current behavior is pinned.

## Common Mistakes

- Writing the eval after the change and shaping it to pass.
- Grading with a model when a deterministic check exists.
- Comparing against a different agent, model, or fixture than the candidate.
- Letting the agent see the hidden checks or fixture grading script.
- Trusting a new grader without running its good/bad self-test.
- Dropping a failing case or lowering a threshold instead of fixing the skill
  description or documenting the regression in the ledger.
