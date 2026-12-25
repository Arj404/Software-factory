OPENCODE_CONFIG_DIR ?= $(HOME)/.config/opencode
SHELL := /bin/sh

.PHONY: help sync sync-dry-run

help:
	@printf 'Targets:\n'
	@printf '  make sync            Sync agents, commands, skills, and instructions to %s\n' "$(OPENCODE_CONFIG_DIR)"
	@printf '  make sync-dry-run    Preview the sync without changing files\n'
	@printf '\nOverride the destination with OPENCODE_CONFIG_DIR=/path\n'

sync:
	@OPENCODE_CONFIG_DIR="$(OPENCODE_CONFIG_DIR)" ./scripts/sync-opencode.sh

sync-dry-run:
	@OPENCODE_CONFIG_DIR="$(OPENCODE_CONFIG_DIR)" ./scripts/sync-opencode.sh --dry-run
