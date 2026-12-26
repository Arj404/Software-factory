#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DEST="${OPENCODE_CONFIG_DIR:-$HOME/.config/opencode}"
DRY_RUN=0

usage() {
  cat <<'EOF'
Usage: scripts/sync-opencode.sh [--dry-run]

Sync this repository's OpenCode configuration into $OPENCODE_CONFIG_DIR
(default: ~/.config/opencode):
  agent/        -> agents/
  command/      -> commands/
  skills/       -> skills/
  instructions/ -> instructions/
  prompts/      -> prompts/

Options:
  --dry-run   Show what would change without writing files.
  -h, --help  Show this help.
EOF
}

for arg in "$@"; do
  case "$arg" in
    --dry-run) DRY_RUN=1 ;;
    -h|--help) usage; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; usage >&2; exit 2 ;;
  esac
done

RSYNC_FLAGS=(-a --delete --exclude=.DS_Store)
if (( DRY_RUN )); then
  RSYNC_FLAGS+=(--dry-run --itemize-changes)
fi

sync_dir() {
  local src="$ROOT/$1"
  local dst="$DEST/$2"

  if [[ ! -d "$src" ]]; then
    echo "Missing source directory: $src" >&2
    exit 1
  fi

  if (( ! DRY_RUN )); then mkdir -p "$dst"; fi
  printf '%s -> %s\n' "$1/" "$2/"
  rsync "${RSYNC_FLAGS[@]}" "$src/" "$dst/"
}

echo "Syncing OpenCode configuration to $DEST"
sync_dir agent agents
sync_dir command commands
sync_dir skills skills
sync_dir instructions instructions
sync_dir prompts prompts

if [[ -d "$DEST/agent" || -d "$DEST/command" ]]; then
  echo "Note: legacy OpenCode directories $DEST/agent and/or $DEST/command still exist." >&2
  echo "      OpenCode V2 uses agents/ and commands/; remove the legacy directories after verifying the new layout." >&2
fi

if (( DRY_RUN )); then
  echo "Dry run complete; no files were changed."
else
  echo "Sync complete."
fi
