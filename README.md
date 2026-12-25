# Software Factory

A reusable configuration pack for AI-assisted software delivery in OpenCode. It provides specialized agents, commands, coding standards, prompt templates, and skills covering the workflow from specification through planning, implementation, review, and delivery.

## Repository structure

| Path | Purpose |
| --- | --- |
| `agent/` | Primary agent definitions (`default`, `developer`, `planner`, `product`, `researcher`). |
| `command/` | Slash commands that drive the workflow, including `spec`, `plan`, `code`, `research`, `pipeline`, `deliver`, `deliver-ui`, `quickfix`, `resume`, `status`, and `registry`. |
| `instructions/` | Shared standards for language, architecture, testing, security, documentation, UI, DevOps, and more. |
| `prompts/` | Reusable prompt templates for spec, slice, review, and design work. |
| `skills/` | Reusable skill workflows (`grilling`, `writing-plan`, `writing-spec`, `stop-slop`). |

## Agents

| Agent | Responsibility |
| --- | --- |
| `product` | Turns ideas, bugs, and spikes into structured specifications. |
| `researcher` | Evaluates technical options and produces recommendations. |
| `planner` | Researches the codebase and writes developer-ready implementation plans. |
| `developer` | Implements changes with production-quality code and unit tests. |
| `default` | General-purpose agent for explicitly selected documentation, research, and implementation tasks. |

## Workflow

1. **Specify** the work with `/spec <spec_id>` or `/pipeline <spec_id>`.
2. **Research** technical choices with `/research <spec_id>` when needed.
3. **Plan** the implementation with `/plan <spec_id>`.
4. **Implement** with `/code <spec_id>`, `/quickfix <task>`, or `/pipeline <spec_id>`.
5. **Deliver** the full flow in auto mode with `/deliver <spec_id>` or `/deliver-ui <spec_id>`.
6. Check progress with `/status <spec_id>`, `/resume <spec_id>`, or `/registry`.

Spec artifacts are written under `artifact/<spec_id>/` (for example `spec.md`, `research.md`, `recommendation.md`, `plan.md`, and `worklog.md`). Shared context lives under `artifact/context/`.

## Usage

Copy or symlink the relevant directories into your OpenCode configuration, or reference them from the repository where you use the configuration:

- Agents belong in your OpenCode agents directory.
- Commands belong in your OpenCode commands directory.
- Instructions are applied by matching file patterns via their `applyTo` frontmatter.
- Skills can be installed in your OpenCode skills directory.

Keep project-specific tuning, generated artifacts, and local environment files out of version control (see `.gitignore`).

## License

GPL-3.0. See [LICENSE](LICENSE).
