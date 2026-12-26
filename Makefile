OPENCODE_CONFIG_DIR ?= $(HOME)/.config/opencode
SHELL := /bin/sh

.PHONY: help sync sync-dry-run validate evals audit test check

help:
	@printf 'Targets:\n'
	@printf '  make sync            Sync agents, commands, skills, and instructions to %s\n' "$(OPENCODE_CONFIG_DIR)"
	@printf '  make sync-dry-run    Preview the sync without changing files\n'
	@printf '  make validate        Validate skill frontmatter and relative links\n'
	@printf '  make evals           Run deterministic skill and command routing evals\n'
	@printf '  make test            Run the script tests with the Node test runner\n'
	@printf '  make audit           Print the repo-readiness scorecard (ARGS="--report" to write JSON)\n'
	@printf '  make check           Run validate, evals, test, and audit in order\n'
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

test:
	@node --test scripts/tests/*.test.mjs

check:
	@$(MAKE) validate
	@$(MAKE) evals
	@$(MAKE) test
	@$(MAKE) audit
