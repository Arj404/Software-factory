# Software Factory

A reusable configuration pack for AI-assisted software delivery in OpenCode. It provides specialized agents, commands, coding standards, prompt templates, and skills covering the workflow from requirements and architecture through specification, planning, implementation, review, and delivery.

## Repository structure

| Path | Purpose |
| --- | --- |
| `agent/` | Primary agent definitions (`default`, `developer`, `planner`, `product`, `researcher`, `reviewer`). |
| `command/` | Slash commands that drive the workflow, including `onboard`, `blueprint`, `requirements`, `hld`, `lld`, `spec-plan`, `work`, `slice`, `spec`, `plan`, `tdd`, `review`, `diagnose`, `restore-futures`, `retro`, `domain-model`, `code`, `research`, `pipeline`, `deliver`, `deliver-ui`, `quickfix`, `resume`, `status`, and `registry`. |
| `instructions/` | Shared standards for language, architecture, testing, security, documentation, UI, DevOps, and more. |
| `prompts/` | Reusable prompt templates for spec, slice, review, and design work. |
| `skills/` | Reusable skill workflows (`blueprint`, `code-review`, `diagnosing-bugs`, `domain-modeling`, `grilling`, `onboarding`, `restore-futures`, `retro`, `tdd`, `work-intake`, `writing-plan`, `writing-slice`, `writing-spec`, `writing-spec-plan`, `stop-slop`). |

## Agents

| Agent | Responsibility |
| --- | --- |
| `product` | Turns ideas, bugs, and spikes into structured specifications. |
| `researcher` | Evaluates technical options and produces recommendations. |
| `planner` | Researches the codebase and writes developer-ready implementation plans. |
| `developer` | Implements changes test-first with production-quality code. |
| `reviewer` | Independently reviews changes along Standards and Spec axes without editing code. |
| `default` | General-purpose agent for explicitly selected documentation, research, and implementation tasks. |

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

Resolved questions, answers, decisions, assumptions, open questions, and reviewed sources are recorded in repository-root `work.md` before the stage document is written. See `skills/blueprint/SKILL.md` for the workflow and `skills/blueprint/references/` for the document and `work.md` templates.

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

The classification is automatic when unambiguous and confirmed with the user when borderline. The rubric lives in `skills/work-intake/SKILL.md`. Create a standalone slice directly with `/slice <requirement>` when the route is already known. Standalone slices use the same grilling, shared-understanding confirmation, and formal approval gate as specs, and can be planned and implemented through `/plan`, `/tdd`, `/code`, and `/pipeline`.

Agents can also run the intake without the slash command: asking the `default` or `product` agent to take on a raw requirement makes it load `skills/work-intake/SKILL.md` and follow the same workflow.

## Quality and learning loop

The factory adds these loops on top of the delivery pipeline:

| Command | Purpose |
| --- | --- |
| `/tdd <spec_id>` | Implement one vertical slice at a time test-first: failing test, then minimal implementation. |
| `/review <fixed-point> [spec]` | Independent two-axis review: Standards and Spec, reported separately. |
| `/diagnose <bug>` | Build a red-capable feedback loop, reproduce, minimize, fix the root cause, add a regression test. |
| `/restore-futures <scope>` | Audit recent feature work for optionality loss and propose behavior-preserving refactors before the next feature. |
| `/retro [scope]` | Turn recurring friction into better instructions, checks, and skills. |
| `/domain-model <topic>` | Sharpen canonical terms in `docs/glossary.md` and record trade-offs as ADRs in `docs/adr/`. |

## Workflow

1. **Onboard the repository** with `/onboard` (see [Onboarding a repository](#onboarding-a-repository)).
2. **Document the project** with `/blueprint`, `/requirements`, `/hld`, and `/lld` (see [Blueprint workflow](#blueprint-workflow)).
3. **Plan the specs** with `/spec-plan`.
4. **Intake a requirement** with `/work <requirement>` and let it route to a quickfix, standalone slice, or spec (see [Requirement intake and routing](#requirement-intake-and-routing)).
5. **Specify** the work with `/spec <spec_id>`, `/slice <requirement>`, or `/pipeline <spec_id>`.
6. **Research** technical choices with `/research <spec_id>` when needed.
7. **Plan** the implementation with `/plan <spec_id>` or `/plan SLICE-<NN>`.
8. **Implement** with `/tdd <spec_id>`, `/code <spec_id>`, `/quickfix <task>`, or `/pipeline <spec_id>`.
9. **Deliver** the full flow in auto mode with `/deliver <spec_id>` or `/deliver-ui <spec_id>`.
10. **Review** with `/review <fixed-point> [spec]` and recover optionality with `/restore-futures <scope>`.
11. Check progress with `/status <spec_id>`, `/status SLICE-<NN>`, `/resume <spec_id>`, or `/registry`.

Canonical planning documents live under `docs/` (`docs/requirements/`, `docs/architecture/`, `docs/specs/`, `docs/glossary.md`, `docs/adr/`). Supporting workflow artifacts live under `artifact/<spec_id>/` (such as `research.md`, `recommendation.md`, `plan.md`, and `worklog.md`) and shared context under `artifact/context/`.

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

Ensure your global `opencode.jsonc` loads the synced instructions, for example:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": ["~/.config/opencode/instructions/*.instructions.md"]
}
```

## Usage

You can also copy or symlink individual directories into your OpenCode configuration:

- Agents belong in your OpenCode `agents/` directory.
- Commands belong in your OpenCode `commands/` directory.
- Instructions are loaded through the `instructions` config array.
- Skills can be installed in your OpenCode `skills/` directory.

Keep project-specific tuning, generated artifacts, and local environment files out of version control (see `.gitignore`).

## License

GPL-3.0. See [LICENSE](LICENSE).
