<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo-dark.svg">
    <img src="assets/logo.svg" alt="Software Factory" width="104" height="104">
  </picture>
</p>

<h1 align="center">Software Factory</h1>

<p align="center"><strong>A reusable configuration pack that turns OpenCode into a software delivery team.</strong></p>

<p align="center">
  <img alt="OpenCode configuration pack" src="https://img.shields.io/badge/OpenCode-configuration%20pack-0f172a?style=flat-square">
  <img alt="28 commands" src="https://img.shields.io/badge/commands-28-0f172a?style=flat-square">
  <img alt="28 skills" src="https://img.shields.io/badge/skills-28-0f172a?style=flat-square">
  <img alt="21 standards" src="https://img.shields.io/badge/standards-21-0f172a?style=flat-square">
  <img alt="Apache-2.0 license" src="https://img.shields.io/badge/license-Apache--2.0-0f172a?style=flat-square">
  <img alt="make check" src="https://img.shields.io/badge/checks-make%20check-166534?style=flat-square">
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#the-workflow">Workflow</a> ·
  <a href="#commands">Commands</a> ·
  <a href="#skills">Skills</a> ·
  <a href="CONTRIBUTING.md">Contributing</a>
</p>

---

One `make sync` installs **six specialized agents**, **28 slash commands**, **28 skills**, **21 shared standards**, and **12 reusable prompt templates** into your OpenCode configuration. They cover the whole loop from requirements and architecture through specification, planning, implementation, review, and shipping, with the gates and records that keep the work auditable.

## The lifecycle

```text
  ONBOARD ─▶ BLUEPRINT ─▶ INTAKE ─▶ SPECIFY ─▶ PLAN ─▶ IMPLEMENT ─▶ REVIEW ─▶ SHIP
  /onboard   /blueprint   /work    /spec     /plan   /tdd /code   /review   /ship
                          routes   /slice    /pipeline /pipeline  /diagnose  /deliver
                                                (auto: /deliver, /deliver-ui)
```

## Table of contents

- [The lifecycle](#the-lifecycle)
- [Quick start](#quick-start)
- [The workflow](#the-workflow)
- [Commands](#commands)
- [Skills](#skills)
- [Agents](#agents)
- [How skills work](#how-skills-work)
- [Repository structure](#repository-structure)
- [Onboarding a repository](#onboarding-a-repository)
- [Blueprint workflow](#blueprint-workflow)
- [Requirement intake and routing](#requirement-intake-and-routing)
- [Quality and learning loop](#quality-and-learning-loop)
- [Factory self-checks](#factory-self-checks)
- [Sync to local OpenCode](#sync-to-local-opencode)
- [Contributing](#contributing)
- [License](#license)

## Quick start

Prerequisites: OpenCode, `make`, and `rsync`.

```bash
git clone <this repository> software-factory && cd software-factory
make sync-dry-run   # preview the changes
make sync           # copy agents, commands, skills, instructions, prompts into ~/.config/opencode
```

Make sure your `opencode.jsonc` loads the synced instructions:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": ["~/.config/opencode/instructions/*.instructions.md"]
}
```

Then run the first command in any repository:

```text
/onboard
```

Everything after onboarding is driven by slash commands — see [The workflow](#the-workflow). To check the pack itself, run `make check` (see [Factory self-checks](#factory-self-checks)).

## The workflow

1. **Onboard the repository** with `/onboard` (see [Onboarding a repository](#onboarding-a-repository)).
2. **Document the project** with `/blueprint`, `/requirements`, `/hld`, and `/lld` (see [Blueprint workflow](#blueprint-workflow)).
3. **Plan the specs** with `/spec-plan`.
4. **Intake a requirement** with `/work <requirement>` and let it route to a quickfix, standalone slice, or spec (see [Requirement intake and routing](#requirement-intake-and-routing)).
5. **Specify** the work with `/spec <spec_id>`, `/slice <requirement>`, or `/pipeline <spec_id>`.
6. **Research** technical choices with `/research <spec_id>` when needed.
7. **Plan** the implementation with `/plan <spec_id>` or `/plan SLICE-<NN>`.
8. **Implement** with `/tdd <spec_id>`, `/code <spec_id>`, `/quickfix <task>`, or `/pipeline <spec_id>`.
9. **Deliver** the full flow in auto mode with `/deliver <spec_id>` or `/deliver-ui <spec_id>`.
10. **Review** with `/review <fixed-point> [spec]`, recover optionality with `/restore-futures <scope>`, and run `/security-audit` for security-sensitive changes.
11. **Ship** with `/ship <spec_id>`: pre-launch checklist, rollout and rollback plan, PR with evidence, no auto-merge.
12. Check progress with `/status <spec_id>`, `/status SLICE-<NN>`, `/resume <spec_id>`, or `/registry`.

> **Where things live.** Canonical planning documents live under `docs/` (`docs/requirements/`, `docs/architecture/`, `docs/specs/`, `docs/glossary.md`, `docs/adr/`). Supporting workflow artifacts live under `artifact/<spec_id>/` (such as `research.md`, `recommendation.md`, `plan.md`, and `worklog.md`) and shared context under `artifact/context/`.

## Commands

28 slash commands, mapped to the lifecycle. Each command names the agent it runs and the skill it follows.

| Stage | Command | What it does |
| --- | --- | --- |
| Onboard | `/onboard` | Sets up the workspace skeleton, project context, prompt templates, and onboarding record without touching application code. |
| Blueprint | `/blueprint` | Runs requirements catalog → HLD → LLD in order and resumes at the first incomplete stage. |
| Blueprint | `/requirements`, `/hld`, `/lld` | Runs one blueprint stage on its own. |
| Blueprint | `/spec-plan` | Creates the spec plan and initial spec set from the approved documents. |
| Intake | `/work <requirement>` | Grills the requirement, records the intake, and routes to quickfix, standalone slice, or spec. |
| Specify | `/spec <spec_id>`, `/slice <requirement>` | Writes a structured spec, or a standalone vertical slice when the work is smaller than a spec. |
| Research | `/research <spec_id>` | Evaluates technical options and produces a recommendation. |
| Plan | `/plan <spec_id>` or `/plan SLICE-<NN>` | Writes a developer-ready implementation plan. |
| Implement | `/tdd <spec_id>` | Implements one vertical slice at a time, test first. |
| Implement | `/code <spec_id>` | Implements the change with unit tests. |
| Implement | `/quickfix <task>` | Plan, code, and test in one step for trivial changes. |
| Implement | `/pipeline <spec_id>` | Runs spec (if missing) → plan → implement end to end. |
| Deliver | `/deliver <spec_id>`, `/deliver-ui <spec_id>` | Runs the full pipeline in auto mode, with the UI variant adding the UI slice plan and conformance review. |
| Review | `/review <fixed-point> [spec]` | Independent two-axis review: Standards and Spec, reported separately. |
| Diagnose | `/diagnose <bug>` | Builds a red-capable loop, fixes the root cause, and adds a regression test. |
| Improve | `/restore-futures <scope>` | Audits recent work for optionality loss and proposes behavior-preserving refactors. |
| Improve | `/retro [scope]` | Turns recurring friction into better instructions, checks, and skills. |
| Domain | `/domain-model <topic>` | Sharpens canonical terms in `docs/glossary.md` and records trade-offs as ADRs. |
| Ship | `/ship <spec_id>` | Runs the pre-launch checklist and drafts the PR with evidence; asks before pushing and never merges. |
| Security | `/security-audit <scope>` | Runs a read-only security review of one change or a codebase audit, with an independent second check of every finding. |
| Security | `/threat-model [scope]` | Drafts or updates the repository threat model in `docs/threat-model.md`, marking assumed statements for the owners. |
| State | `/status`, `/resume`, `/registry` | Reports progress, resumes an interrupted session, and keeps the spec index. |

## Skills

28 skills, grouped by where they help. Each one is a workflow with steps and checkable gates, not a reference document.

### Frame — decide what to build

| Skill | What it does |
| --- | --- |
| `onboarding` | Bootstraps a greenfield or existing repository: workspace skeleton, project context, prompt templates, onboarding record. |
| `blueprint` | Requirements catalog, HLD, and LLD with grilling rounds and approval gates. |
| `grilling` | Relentless clarifying questions, one at a time, with recommended answers, until about 95% confidence. |
| `work-intake` | Resolves a raw requirement against the code and routes it to a quickfix, slice, or spec. |
| `triage` | Triages an external issue or PR, reproduces or refutes it, and writes an agent-ready brief. |
| `domain-modeling` | Builds and sharpens the project vocabulary in `docs/glossary.md` and records ADRs. |
| `doubt-driven-development` | Fresh-context adversarial check of a non-trivial decision or confident claim. |

### Specify and plan — break it down

| Skill | What it does |
| --- | --- |
| `writing-spec` | Structured feature, bugfix, or spike specifications. |
| `writing-spec-plan` | The master spec plan and initial spec set from the approved requirements, HLD, and LLD. |
| `writing-slice` | Standalone vertical slices from a raw requirement. |
| `writing-plans` | Developer-ready implementation plans with dependency-aware tasks and review focus. |
| `prototype` | Throwaway logic and UI spikes with an explicit capture step. |
| `codebase-health` | Surveys the codebase for shallow modules and deepening opportunities. |

### Build — write the code

| Skill | What it does |
| --- | --- |
| `tdd` | Red-green loop that produces tests protecting behavior through public interfaces. |
| `quality-constraints` | Records the quality bar in `docs/constraints.md` and guards it with a diff-scoped floor guard. |
| `verification-before-completion` | Ties every completion claim to fresh evidence: PASS, FAIL, or BLOCKED. |

### Review — prove it holds

| Skill | What it does |
| --- | --- |
| `code-review` | Two independent axes, Standards and Spec, with concrete evidence per finding. |
| `diagnosing-bugs` | Four-phase debugging: reproduce, minimize, fix the root cause, add a regression test. |
| `restore-futures` | Audits recent feature work for optionality loss and proposes behavior-preserving refactors. |
| `security-audit` | Source-first security review of a change or codebase: boundary-based findings, severity from impact, independent second check. |

### Ship and operate — get it live

| Skill | What it does |
| --- | --- |
| `shipping-and-launch` | Pre-launch checklist, staged rollout and rollback plan, review-ready PR; never auto-merges. |
| `ci-cd-and-automation` | Pipeline gates, branch-to-environment mapping, safe deployment strategies. |
| `deprecation-and-migration` | Expand/contract, incremental consumer migration, zombie-code removal. |
| `observability-and-instrumentation` | Structured logs, RED/USE metrics, traces, and SLI/SLO alerting. |

### Learn and maintain — make the next change easier

| Skill | What it does |
| --- | --- |
| `retro` | Retrospective journal and guarded improvements to instructions, checks, and skills. |
| `eval-harness` | Capability and regression evals for skills, prompts, and agent workflows. |
| `writing-skills` | Authoring protocol for this factory's own skills and commands. |
| `stop-slop` | Removes AI writing patterns from prose. |

## Agents

| Agent | Responsibility |
| --- | --- |
| `product` | Turns ideas, bugs, and spikes into structured specifications. |
| `researcher` | Evaluates technical options and produces recommendations. |
| `planner` | Researches the codebase and writes developer-ready implementation plans. |
| `developer` | Implements changes test-first with production-quality code. |
| `reviewer` | Independently reviews changes along Standards and Spec axes without editing code. |
| `default` | General-purpose agent for explicitly selected documentation, research, and implementation tasks. |

## How skills work

Every skill follows the same shape:

- `skills/<name>/SKILL.md` with frontmatter `name` and `description`.
- The description carries the trigger: what the skill does, when to use it, and an explicit **"Not for ..."** so the wrong skill does not load.
- Long material lives in `skills/<name>/references/` and is loaded only when needed.
- Skills are workflows with checkable gates, not advice: evidence vocabularies (PASS / FAIL / BLOCKED / unverified), explicit stop conditions, and anti-rationalization tables.
- The `writing-skills` skill is the authoring protocol; `make validate` and `make evals` check the result.

## Repository structure

| Path | Purpose |
| --- | --- |
| `agent/` | Primary agent definitions (`default`, `developer`, `planner`, `product`, `researcher`, `reviewer`). |
| `command/` | Slash commands that drive the workflow (see [Commands](#commands)). |
| `instructions/` | Shared standards for language, architecture, testing, security, documentation, UI, DevOps, and more. |
| `prompts/` | Reusable prompt templates for spec, slice, review, and design work. |
| `skills/` | Reusable skill workflows (see [Skills](#skills)). |
| `scripts/` | Self-check and sync scripts: `validate-skills`, `validate-links`, `evals/run-evals`, `harness-audit`, `design-audit`, `sync-opencode`, and script tests under `scripts/tests/`. |
| `evals/` | Deterministic routing and pressure cases for skills and commands (`evals/cases/*.json`). |
| `assets/` | Logo and static assets (`assets/logo.svg`, plus `assets/logo-dark.svg` for dark themes). |
| `Makefile` | `sync`, `sync-dry-run`, `validate`, `evals`, `test`, `audit`, and `check` targets. |
| `.github/workflows/check.yml` | CI workflow that runs `validate`, `evals`, `test`, and `audit` on push and pull request. |
| `docs/adr/` | Architecture Decision Records for the factory's own decisions. |
| `CHANGELOG.md` | Noteworthy changes to the pack in Keep a Changelog format. |
| `CONTRIBUTING.md` | How to change the pack, conventions, and checks to run before opening a change. |
| `artifact/retros/` | Durable retrospective records written by `/retro`. |

## Onboarding a repository

Run `/onboard` first in any greenfield or existing repository:

```text
/onboard
```

It asks whether the repository is greenfield or existing, confirms configuration with the `question` tool, creates or verifies the workspace skeleton, writes `artifact/context/paths.md`, `artifact/context/overview.md`, `work.md`, and copies the prompt templates into `artifact/prompts/`. It preserves existing files and never changes application source code. After onboarding, run `/blueprint` in the appropriate mode.

## Blueprint workflow

Start every greenfield or existing project with the planning documents, in order:

| Step | Command | Output |
| --- | --- | --- |
| Requirements | `/requirements` | `docs/requirements/requirements-catalog.md` |
| High-level design | `/hld` | `docs/architecture/high-level-design.md` |
| Low-level design | `/lld` | `docs/architecture/low-level-design.md` |
| Spec plan + initial specs | `/spec-plan` | `docs/specs/Spec-plan.md`, `docs/specs/Spec-<NN>.md` |

`/blueprint` runs the first three blueprint stages in order and resumes from the earliest incomplete stage. Each stage must be approved before the next one starts; `/spec-plan` then turns the approved documents into the spec plan and initial specs. Run `/onboard` first when the repository has not been initialized yet.

- **Greenfield** projects start from the user brief and requirements discovery.
- **Existing** projects derive the three documents from the actual code and documentation, with **as-is** behavior clearly separated from confirmed **to-be** intent.
- At every stage the assistant asks clarifying questions in frontier rounds using the `grilling` skill, recommends answers, and waits for the user before writing. Facts are discovered from the repository; decisions belong to the user.

Resolved questions, answers, decisions, assumptions, open questions, and reviewed sources are recorded in repository-root `work.md` before the stage document is written. See the `blueprint` skill and its `references/` for the workflow and the document and `work.md` templates.

After the LLD is approved, create the spec plan with `/spec-plan`, then continue with the specification and delivery workflow.

## Requirement intake and routing

For a new requirement in an existing repository, start with `/work`:

```text
/work Add CSV export to the invoice list
```

`/work` analyses the requirement against the code and project documents, resolves gaps with `grilling` question rounds, records the outcome in `artifact/task/<task-name>/intake.md`, and routes the work by size:

| Route | When | Output | Next step |
| --- | --- | --- | --- |
| Quickfix | Under 50 lines, no new API surface, migration, or design decision | Intake record | `/quickfix <task-name>` |
| Standalone slice | One vertical demoable journey, 1–8 tickets (target 3–8), no new domain concept or architecture decision | `docs/slices/standalone/SLICE-<NN>.md` | `/plan SLICE-<NN>` then `/tdd SLICE-<NN>` |
| Spec | Multiple journeys, new domain or architecture decision, new NFR, or an upstream document change | `docs/specs/Spec-<NN>.md` | `/plan <spec_id>` then `/tdd <spec_id>` |

The classification is automatic when unambiguous and confirmed with the user when borderline. The rubric lives in the `work-intake` skill. Create a standalone slice directly with `/slice <requirement>` when the route is already known. Standalone slices use the same grilling, shared-understanding confirmation, and formal approval gate as specs, and can be planned and implemented through `/plan`, `/tdd`, `/code`, and `/pipeline`.

Agents can also run the intake without the slash command: asking the `default` or `product` agent to take on a raw requirement makes it load the `work-intake` skill and follow the same workflow.

## Quality and learning loop

The factory adds these loops on top of the delivery pipeline:

| Command | Purpose |
| --- | --- |
| `/tdd <spec_id>` | Implement one vertical slice at a time test-first: failing test, then minimal implementation. |
| `/review <fixed-point> [spec]` | Independent two-axis review: Standards and Spec, reported separately. |
| `/diagnose <bug>` | Build a red-capable feedback loop, reproduce, minimize, fix the root cause, add a regression test. |
| `/restore-futures <scope>` | Audit recent feature work for optionality loss and propose behavior-preserving refactors before the next feature. |
| `/retro [scope]` | Turn recurring friction into better instructions, checks, and skills; durable outcomes are recorded in `artifact/retros/` and checked on the next retro. |
| `/domain-model <topic>` | Sharpen canonical terms in `docs/glossary.md` and record trade-offs as ADRs in `docs/adr/`. |
| `/ship <spec_id>` | Run the pre-launch checklist, staged-rollout and rollback plan, and draft the PR with before/after evidence. Asks before any push or PR action and never merges. |

Implementation paths end at the `verification-before-completion` skill: a claim that work is done, fixed, or passing needs fresh command output reported as PASS, FAIL, or BLOCKED. Project quality bars are recorded in `docs/constraints.md` with the `quality-constraints` skill guarding them against silent weakening.

## Factory self-checks

```bash
make validate   # skill frontmatter, name/directory match, triggers, relative links
make evals      # deterministic skill and command routing cases
make test       # script tests via node --test (scripts/tests/*.test.mjs)
make audit      # repo-readiness scorecard; add ARGS="--report" for JSON
make check      # runs validate, evals, test, and audit
```

The CI workflow `.github/workflows/check.yml` runs `make validate`, `make evals`, `make test`, and `make audit` on every push and pull request. The audit scorecard reports readiness and is informational; the other checks are the pass/fail gate. Factory decisions are recorded in `docs/adr/`, and durable retro outcomes live in `artifact/retros/`.

## Sync to local OpenCode

Use the Makefile to sync this repository into your global OpenCode configuration:

```bash
make sync-dry-run   # preview changes
make sync           # copy into ~/.config/opencode
```

`make sync` mirrors these directories into `OPENCODE_CONFIG_DIR` (default `~/.config/opencode`):

| Repository | OpenCode destination |
| --- | --- |
| `agent/` | `agents/` |
| `command/` | `commands/` |
| `skills/` | `skills/` |
| `instructions/` | `instructions/` |
| `prompts/` | `prompts/` |

The sync uses `rsync --delete`, so the destination directories mirror the repository. Override the destination when needed:

```bash
OPENCODE_CONFIG_DIR=/path/to/opencode make sync
```

You can also copy or symlink individual directories into your OpenCode configuration:

- Agents belong in your OpenCode `agents/` directory.
- Commands belong in your OpenCode `commands/` directory.
- Instructions are loaded through the `instructions` config array.
- Skills can be installed in your OpenCode `skills/` directory.

Keep project-specific tuning, generated artifacts, and local environment files out of version control (see `.gitignore`).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to change the pack, and [CHANGELOG.md](CHANGELOG.md) for notable changes.

- Run `make check` before opening a change; it runs `make validate`, `make evals`, `make test`, and `make audit`, and all must pass.
- Follow the `writing-skills` skill when adding or editing a skill or command: the description carries a trigger and a "Not for ...", long material goes into `references/`, and the workflow ends with a checkable gate.
- Keep the skill name equal to its directory name, and add an eval case under `evals/cases/` for every new skill.
- Update the [Commands](#commands) and [Skills](#skills) tables in this README when you add or remove one; record significant decisions in `docs/adr/`.

## License

Apache-2.0. See [LICENSE](LICENSE).
