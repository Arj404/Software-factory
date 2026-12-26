OPENCODE_CONFIG_DIR ?= $(HOME)/.config/opencode
SHELL := /bin/sh

.PHONY: help sync sync-dry-run validate evals audit

help:
	@printf 'Targets:\n'
	@printf '  make sync            Sync agents, commands, skills, and instructions to %s\n' "$(OPENCODE_CONFIG_DIR)"
	@printf '  make sync-dry-run    Preview the sync without changing files\n'
	@printf '  make validate        Validate skill frontmatter and relative links\n'
	@printf '  make evals           Run deterministic skill and command routing evals\n'
	@printf '  make audit           Print the repo-readiness scorecard (ARGS="--report" to write JSON)\n'
	@printf '\nOverride the destination with OPENCODE_CONFIG_DIR=/path\n'

sync:
	@OPENCODE_CONFIG_DIR="$(OPENCODE_CONFIG_DIR)" ./scripts/sync-opencode.sh

sync-dry-run:
	@OPENCODE_CONFIG_DIR="$(OPENCODE_CONFIG_DIR)" ./scripts/sync-opencode.sh --dry-run

validate:
	@node scripts/validate-skills.mjs
	@node scripts/validate-links.mjs

evals:
	@node scripts/evals/run-evals.mjs

audit:
	@node scripts/harness-audit.mjs $(ARGS)
