#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STUDIO_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

if [ -z "${1:-}" ]; then
  echo "[studio] Missing command. Use one of: dev|start|build|deploy|deploy-graphql" >&2
  exit 1
fi

CMD="$1"
shift || true

if [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck disable=SC1090
  source "$HOME/.nvm/nvm.sh"
  nvm use --silent > /dev/null
else
  echo "[studio] nvm is not installed. Install nvm and Node >=20.19.0." >&2
  exit 1
fi

cd "$STUDIO_DIR"

case "$CMD" in
  dev) npx sanity dev "$@" ;;
  start) npx sanity start "$@" ;;
  build) npx sanity build "$@" ;;
  deploy) npx sanity deploy "$@" ;;
  deploy-graphql) npx sanity graphql deploy "$@" ;;
  *)
    echo "[studio] Unknown command: $CMD" >&2
    exit 1
    ;;
esac
