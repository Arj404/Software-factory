---
name: ci-cd-and-automation
description: Design and maintain CI/CD pipelines that enforce quality gates, map branches to environments, and deploy safely. Use when setting up or changing a build, test, or deployment pipeline, adding automated checks, or debugging CI failures. Not for deciding whether a specific release is ready (use skills/shipping-and-launch/SKILL.md) or for writing application code.
---

# CI/CD and Automation

CI/CD is the enforcement mechanism for every other standard: no change reaches production without passing the gates, consistently, on every change.

Two principles drive the design:

- **Shift left.** Catch problems as early as possible. A bug caught by a linter costs minutes; the same bug in production costs hours. Put static checks before tests, tests before staging, staging before production.
- **Faster is safer.** Smaller, more frequent releases reduce risk. A deployment with 3 changes is easier to debug than one with 30.

The mandatory pipeline stages, branch-to-environment mapping, containerization rules, and deployment expectations are defined in `instructions/devops.instructions.md` and `instructions/docker.instructions.md`. Load and follow both. This skill is the workflow for structuring and operating the pipeline; do not copy their rules into a new document.

Announce at the start: "I'm using the ci-cd-and-automation skill to set up this pipeline."

## When to Use

- Setting up a new project's CI pipeline
- Adding or changing automated checks or gates
- Configuring deployment pipelines, environments, or release automation
- Debugging a CI failure or making a slow pipeline usable
- Reviewing a change that touches pipeline configuration

**Not for:**

- Preparing a release, rollout, or rollback decision. Use `skills/shipping-and-launch/SKILL.md`.
- Diagnosing an application bug. Use `skills/diagnosing-bugs/SKILL.md`.
- Writing Dockerfiles from scratch without a pipeline need. Follow `instructions/docker.instructions.md`.

## 1. Gate Ordering

Order gates so the cheapest, fastest, and most certain checks fail first. A later gate never runs when an earlier one fails.

```text
Change pushed / PR opened
    │
    ▼
[1] Lint and format check          fast, deterministic
    ▼
[2] Type check / static analysis
    ▼
[3] Unit tests (+ coverage gate)
    ▼
[4] Build artifact / container image
    ▼
[5] Integration tests              real DB/services, migrations applied
    ▼
[6] End-to-end tests               critical user journeys
    ▼
[7] Security scan                  dependency audit + image scan
    ▼
[8] Deploy to staging → smoke check → deploy to production (gated)
```

Rules for every gate:

- **No gate is skipped to make a build pass.** Fix the lint rule, the type, the test, or the finding. Silencing a check is a defect.
- **Gates fail closed.** A tool error or timeout is a failure, not a pass.
- **Build once, promote the same artifact.** Do not rebuild between staging and production; promote the tagged artifact or image digest.
- **Security scans run on the artifact as well as dependencies**, per the scanning rules in `instructions/docker.instructions.md`.
- **Every gate is reproducible locally** with a documented command so an agent or developer can run it before pushing.

## 2. Pipeline Configuration Is Code

- Version the pipeline definition alongside the application. The platform is a project choice: GitHub Actions (`.github/workflows/`), GitLab CI, Jenkins, CircleCI, Buildkite, Google Cloud Build, or another. Do not hard-code one vendor into a shared template; use the repository's existing provider.
- Prefer a single shared definition or reusable jobs over copy-pasted per-branch pipelines.
- Pin runner images and tool versions. Never float on `latest`.
- Keep secrets in the platform's secret store or secret manager, injected at runtime. CI gets its own scoped credentials and never production secrets.
- Commit an `.env.example` template for local setup; never commit a populated `.env`.
- A fresh CI checkout omits gitignored fixtures (`.env`, seed data, generated files). Provision them explicitly before a gate runs, or the gate validates a different environment than local development.
- Run integration and e2e tests against real dependencies (database service container or docker compose), not mocks.

## 3. Branch-to-Environment Mapping

Follow the mapping in `instructions/devops.instructions.md`. In practice:

- **Feature branches and pull requests:** run the full quality gates and, when configured, create an ephemeral preview environment. Never deploy a feature branch to production.
- **`develop` (or the integration branch):** deploy automatically to staging after gates pass. Run migrations and the integration and e2e suites there.
- **`main`:** deploy to production only after staging verification and, where configured, a manual approval or progressive rollout. Protect the branch: required status checks, required review, no force-push.
- **Release tags:** immutable semantic version tags linked to the built image or artifact, per `instructions/docker.instructions.md` and `instructions/devops.instructions.md`.
- **Rollback path:** a documented, runnable way to deploy the previous known-good version or tag for every environment.

## 4. Deployment Strategies

Choose the strategy already supported by the project; do not invent parallel deployment machinery.

- **Preview deployments:** one per pull request for manual testing. Tear down when the PR closes.
- **Feature flags:** decouple deploy from release. Deploy dark, enable gradually, roll back by disabling the flag. Every flag has an owner and an expiry date; remove flags and dead paths after full rollout.
- **Canary:** send a small share of traffic to the new version and compare error rate, latency, and business metrics against baseline. Advance or roll back using the thresholds in `skills/shipping-and-launch/SKILL.md`.
- **Blue/green:** keep the previous environment warm and switch traffic; rollback is a traffic switch.
- **Database migrations:** run as an automated pipeline step per `instructions/devops.instructions.md`, and only in the expand/contract sequence from `skills/deprecation-and-migration/SKILL.md`. Never pair a destructive migration with the code that stops using the old shape in the same deploy.
- **Health checks:** gate a deploy step on the health endpoint from `instructions/docker.instructions.md`, with retries and a timeout. A step that cannot confirm health fails the deployment.

## 5. Feed Failures Back Into the Loop

When CI fails, copy the specific failing output and fix it at the root before pushing again:

| Failure | Response |
|---|---|
| Lint or format | Run the repository formatter/linter fix command, commit the result |
| Type check | Read the error location and fix the type, never suppress it |
| Unit or integration test | Reproduce locally and follow `skills/diagnosing-bugs/SKILL.md` |
| Build | Check configuration, dependencies, and pinned versions |
| Security scan | Upgrade or patch the dependency or image; never dismiss critical or high findings |
| Flaky test | Fix the flakiness; do not retry it into green |

Designate an owner or rotation responsible for keeping the pipeline green. When the build breaks, fixing or reverting it is that owner's job, not the waiting game between authors.

## 6. Optimization (Only When the Pipeline Is Slow)

Apply in order of impact:

1. Cache dependencies (package manager cache, build cache), keyed by lockfile.
2. Run independent gates in parallel jobs.
3. Run only what changed with path filters (for example skip e2e for docs-only changes).
4. Shard test suites across parallel runners.
5. Move slow non-critical suites to a schedule instead of every push.
6. Use larger or self-hosted runners for CPU-heavy builds.

Never trade a gate for speed. Optimize, then measure.

## Common Rationalizations

| Rationalization | Reality |
|---|---|
| "CI is too slow" | Optimize the pipeline; do not skip it. A 5-minute pipeline prevents hours of debugging. |
| "This change is trivial, skip CI" | Trivial changes break builds too, and CI is fast for them. |
| "The test is flaky, just re-run" | Flaky tests mask real bugs and erode trust in the pipeline. |
| "We'll add CI later" | Projects without CI accumulate broken states. Set it up on day one. |
| "Manual testing is enough" | Manual testing is not repeatable or enforced. Automate what you can. |
| "The provider does it this way, so we must" | Pick the repository's provider and keep the gates; provider is an implementation detail. |

## Red Flags

- No CI pipeline, or a pipeline that does not run on every PR
- CI failures ignored, retried until green, or checks disabled
- Branch protection missing; auto-merge enabled without required checks and review
- Production deploy with no staging verification and no rollback path
- Secrets stored in pipeline files or shared with production
- Destructive migration paired with the code that depends on it
- Hard-coded vendor-specific template where the repo uses another provider
- Long pipeline with no optimization effort

## Verification

After creating or changing the pipeline:

- [ ] All mandatory gates from `instructions/devops.instructions.md` are present and ordered cheapest-first
- [ ] Pipeline runs on every pull request and push to the integration branch
- [ ] Failures block merge through branch protection or required checks
- [ ] Branch-to-environment mapping matches `instructions/devops.instructions.md`
- [ ] Secrets come from the secret store; CI never holds production credentials
- [ ] Containers follow `instructions/docker.instructions.md` and are scanned in CI
- [ ] Deployment has a documented rollback path and a health-gated deploy step
- [ ] Gate commands are documented and runnable locally
- [ ] Pipeline runs in under 10 minutes for the main test suite, or the slowness was addressed
