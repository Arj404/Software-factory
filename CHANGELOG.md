# Changelog

All notable changes to this repository are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Full lifecycle skills covering onboard, blueprint, intake, specify, plan, implement, review, diagnose, restore-futures, retrospect, domain modelling, and ship.
- Skills for `verification-before-completion`, `quality-constraints` with a diff-scoped floor guard (`skills/quality-constraints/scripts/floor-guard.mjs`), `shipping-and-launch`, `observability-and-instrumentation`, `deprecation-and-migration`, `ci-cd-and-automation`, `doubt-driven-development`, `eval-harness`, `codebase-health`, `triage`, `prototype`, and `writing-skills`.
- `security-audit` skill with references for audit method, attack classes, review rules, independent second check, and threat modelling.
- 28 commands mapped to the lifecycle, including `/ship`, `/security-audit`, `/threat-model`, `/retro`, and `/restore-futures`.
- Shared instructions covering language standards, architecture, testing, security, documentation, UI, DevOps, and observability; Security Review Standards, Minimal Change, and the optional test registry in `instructions/`.
- Zero-dependency Node ESM tooling: skill and link validators (links scanned in skills, commands, agents, instructions, and prompts), deterministic eval runner, harness-audit scorecard, design-audit script, and a security-findings validator with `skills/security-audit/references/findings-schema.json`.
- Eval cases in `evals/cases/` covering every skill's trigger ranking and negative triggers, command routing, and pressure checks that guard key rules in skill text.
- Makefile targets for `validate`, `evals`, `test`, `audit`, and `check`.
- CI workflow `.github/workflows/check.yml`.
- Script tests run with the built-in `node --test` runner.
- Architecture Decision Records in `docs/adr/`.
- `CONTRIBUTING.md` documenting pack structure, conventions, and checks.
- Minimal factory-roofline logo at `assets/logo.svg`, with a light-ink `assets/logo-dark.svg` for dark themes.

### Changed

- Licence changed from GPL-3.0 to Apache-2.0 for all releases from 2026-12-26; see `docs/adr/0004-apache-2-0-license.md`.
- README restructured around the lifecycle, commands, skills, and factory self-checks, with a centered hero (logo, badges, quick links) and a consistent section flow.
- Skill and command references standardised on skill names instead of repository paths.
- Review instructions reinforced risk-tiered review depth and test coverage expectations.
- Spec and HLD steps consult `docs/threat-model.md` when present and suggest `/threat-model` for systems with new trust boundaries; the pre-launch checklist requires a security review or a recorded reason.

### Fixed

- Renamed the `writing-plan` skill to `writing-plans` to match its content and references.
- Corrected relative-link templates in skill reference documents.
- Added negative triggers ("Not for ...") to skill descriptions so adjacent work loads the right skill.
