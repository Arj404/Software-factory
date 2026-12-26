# Contributing

This repository is an OpenCode configuration pack: agents, commands, skills, instructions, prompts, and the scripts that check them.

## Changing the pack

- **Skills** — follow the `writing-skills` skill before adding or editing one. Create `skills/<name>/SKILL.md`, keep the name equal to its directory, and test the guidance against a baseline before shipping it.
- **Commands** — add `command/<name>.md` with frontmatter `description` and, when it runs an agent, `agent`. Commands drive a workflow and name the skill they follow instead of restating it.
- **Instructions** — edit the smallest responsible file in `instructions/`. Put mechanical rules in a check; keep judgement calls here.
- **References and prompts** — long material and templates live in `references/` or `prompts/`, not in `SKILL.md`.

## Conventions

- Skill frontmatter has `name` and `description`; `description` is a trigger with a positive "Use when ..." and a negative "Not for ...", never a workflow summary.
- Keep `SKILL.md` roughly 80-200 lines; move long protocols, templates, and checklists to `references/`.
- Skills are workflows with checkable gates (PASS / FAIL / BLOCKED, verified / unverified), not prose advice.
- No provenance or license metadata, attribution lines, or author credits in files.
- Target OpenCode only: no hooks, plugin manifests, `~/.claude` paths, or model names.
- Keep skill references by name (`the code-review skill`), not by repository path.

## Checks

Run these before opening a change; all must pass:

```bash
make validate   # skill frontmatter, names, triggers, relative links
make evals      # deterministic skill and command routing cases
make test       # script tests (node --test)
make audit      # repo-readiness scorecard
make check      # validate + evals + test + audit
```

Add an eval case under `evals/cases/` for every new skill so routing and negative triggers are covered. Update the Commands and Skills tables in `README.md` when you add, rename, or remove one.

Record significant factory decisions as ADRs in `docs/adr/`. Keep only small, durable retro outcomes in `artifact/retros/`. When done, sync your local OpenCode configuration with `make sync`.
