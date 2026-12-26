---
name: shipping-and-launch
description: Prepare a feature or release for production with a pre-launch checklist, staged rollout, rollback plan, error budget check, and a review-ready PR description. Use when preparing a launch, drafting a PR, planning a rollout, or opening a pull request. Not for implementing the change, reviewing code quality (use skills/code-review/SKILL.md), or instrumenting telemetry (use skills/observability-and-instrumentation/SKILL.md).
---

# Shipping and Launch

Ship reversibly, observably, and incrementally. A release is ready when the checks pass, the rollout can be stopped, the rollback path is written, and the PR gives a reviewer the evidence to decide.

Announce at the start: "I'm using the shipping-and-launch skill to prepare this release."

## When to Use

- Preparing a feature, migration, or release for production
- Drafting a PR description and gathering before/after evidence
- Planning a staged rollout, feature flags, or a rollback
- Checking whether the error budget permits shipping

**Not for:**

- Implementing the change or fixing red tests. Finish delivery first.
- Reviewing code quality or spec conformance. Load and follow `skills/code-review/SKILL.md`.
- Adding telemetry. Load and follow `skills/observability-and-instrumentation/SKILL.md`.
- Merging the PR. A human merges it.

## Approval Gate Before Remote Actions

Preparing a release is local and read-only until the user approves the remote actions.

1. Do all planning, verification, and PR drafting locally.
2. Before any push, PR creation, review comment, or deploy trigger, present the branch, commits, PR body, checklist result, and rollout plan. Ask for explicit approval with the `question` tool and wait.
3. Never push, open a PR, post on the remote, or trigger a deploy without that approval. In a review loop, every follow-up push goes through the same gate.
4. Never merge a PR or enable auto-merge. Leave it open for a human to merge.
5. Never force-push.

## 1. Run the Pre-Launch Checklist

Work through `references/pre-launch-checklist.md` item by item. Mark an item green only from evidence you have seen: a passing command, a test result, a file, or a dashboard. Anything you cannot verify is "not verified" with the reason, never silently checked.

The project's own standards govern the checklist details. Load and follow:

- `instructions/testing.instructions.md` for test suites and coverage gates
- `instructions/security.instructions.md` for secrets, input validation, and dependency scanning
- `instructions/ui.instructions.md` for accessibility and performance budgets
- `instructions/observability.instructions.md` for logging, metrics, tracing, and alerts
- `instructions/documentation.instructions.md` for docs, ADRs, and changelog updates
- `instructions/devops.instructions.md` for environment and deployment requirements

## 2. Plan the Staged Rollout

Decouple deployment from release with a feature flag when the change carries user-facing risk.

**Flag lifecycle:** deploy with flag OFF → enable for team/beta → gradual rollout (5% → 25% → 50% → 100%) → monitor at each step → remove the flag and dead code after full rollout.

**Flag rules:** every flag has an owner and an expiry date; clean up within 2 weeks of full rollout; do not nest flags; test both flag states in CI.

**Rollout sequence:**

1. Deploy to staging. Run the full suite and smoke-test the critical flows.
2. Deploy to production with the flag OFF. Verify the health endpoint and error monitoring.
3. Enable for internal users. Monitor for 24 hours.
4. Canary at 5%. Compare error rate, latency, and business metrics against baseline for 24–48 hours.
5. Increase to 25%, 50%, then 100%, monitoring at each step and keeping rollback available.
6. Monitor for a week, then remove the flag and its dead path.

**Advance, hold, or roll back** using these thresholds:

| Signal | Advance | Hold and investigate | Roll back |
|---|---|---|---|
| Error rate | Within 10% of baseline | 10–100% above baseline | Over 2× baseline |
| P95 latency | Within 20% of baseline | 20–50% above baseline | Over 50% above baseline |
| Client errors | No new error types | New errors under 0.1% of sessions | New errors over 0.1% of sessions |
| Business metric | Neutral or positive | Decline under 5% | Decline over 5% |

**Roll back immediately** on error rate over 2× baseline, P95 over 50% above baseline, a spike in user reports, a data integrity issue, a security vulnerability, or error budget burning faster than baseline.

## 3. Write the Rollback Plan

Every deployment needs a rollback plan before it happens. Put a short version in the PR description and keep the full plan with the release:

```markdown
## Rollback Plan for <feature or release>

### Trigger Conditions
- <metric or condition>

### Rollback Steps
1. Disable the feature flag, or deploy the previous version (`git revert <commit>` on a new branch).
2. Verify the health endpoint, error monitoring, and critical flow.
3. Notify the team of the rollback.

### Database Considerations
- <migration down path and verification, or statement that data is preserved>

### Time to Roll Back
- <flag, redeploy, and database estimates>
```

For schema changes, follow the expand/contract rules in `skills/deprecation-and-migration/SKILL.md`. Never ship an irreversible data change without a tested down path and a backup.

## 4. Check the Error Budget

The error budget is the fraction of requests or time the SLO allows to fail. Treat it as an objective gate, not a negotiation:

| Budget remaining | Action |
|---|---|
| Over 20% | Ship normally; monitor closely |
| 0–20% | Slow rollouts only; no high-risk changes |
| Exhausted | Freeze feature work; focus on reliability |
| Just reset | Resume normal pace and keep the fix that recovered it |

High burn rate during a canary is a hold signal even when the error rate looks acceptable.

## 5. Draft the PR Description

Use `references/pr-description-template.md`. Every PR description has:

- **Summary** — the smallest view that makes the change clear: a pseudocode sketch, call tree, file tree, component tree, diff, or short Mermaid diagram. Use the project's domain language from `docs/glossary.md`.
- **Evidence** — concrete before and after. Screenshots for visual changes; exact test or command output for behavior changes. A failing test that now passes is the baseline for a bug fix.
- **Rollback** — how to reverse the change, how long it takes, and any data considerations.
- **Merge Danger** — whether the door is one-way (hard or impossible to reverse) or two-way (cheap to roll back), and a one-word blast radius with its fleet or user impact.

Keep prose short. Skip preambles. Include a link to the spec, slice, or ticket.

## 6. Review Loop Boundaries

When the user asks to continue an open PR, work from the open items on the remote, not from memory.

- Every review round uses a fresh reviewer with no prior conversation when subagents are available. If no independent reviewer is available, review from the diff and state that the review was not independent.
- Collect all unresolved review threads, review bodies, and PR comments from every author.
- For each item, decide: **real issue** (fix it), **false positive** (prove it with a concrete case from the code), or **intended** (cite the spec, conversation, or repository doc). If you still cannot tell, ask the user that one question and keep working on the rest.
- Keep a decisions list of rejected findings with reasons so later rounds do not re-report them.
- After approval, run tests, commit, and push with normal commits (no force-push so comments stay on their lines).
- Answer every item in plain English. Resolve threads you fixed. Leave a human's rejected thread OPEN with your answer so they can reply.
- Done when the last review round has no findings and the only open threads are human threads you answered and left open. Stop after 10 rounds and ask whether to continue.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "It works in staging, it will work in production" | Production has different data, traffic, and edge cases. Monitor after deploy. |
| "We don't need a feature flag" | Every risky feature benefits from a kill switch. |
| "We'll add monitoring later" | You cannot debug what you cannot see. Instrument before launch. |
| "Rolling back is admitting failure" | Shipping a broken feature is the failure. |
| "The error rate looks fine, keep going" | Check burn rate, not only the current rate. |
| "The checks passed earlier, no need to rerun" | Evidence is the current run on the current commit. |

## Red Flags

- Deploying with no rollback plan or no monitoring
- Big-bang release with no staging step
- Feature flags with no owner or expiry
- Merging the PR or enabling auto-merge on the user's behalf
- Pushing or opening the PR before the approval gate
- Resolving a human reviewer's thread without their agreement
- Error budget exhausted while feature work continues unchanged

## Verification

Before requesting approval:

- [ ] Pre-launch checklist run with evidence for every green item
- [ ] Staged rollout plan written (and feature flag configured if applicable)
- [ ] Rollback plan documented with trigger conditions and time estimate
- [ ] Error budget checked
- [ ] PR description drafted with before/after evidence, rollback note, and merge danger
- [ ] Remote actions (push, PR, comment) listed for approval

After deploy:

- [ ] Health check returns 200
- [ ] Error rate and latency are at baseline
- [ ] Critical user flow works
- [ ] Logs and telemetry are flowing
- [ ] Rollback is verified ready
