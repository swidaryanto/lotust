#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

if [ -z "${1:-}" ]; then
  echo "[app] Missing command. Use one of: dev|build|lint|preview" >&2
  exit 1
fi

CMD="$1"
shift || true

if [ -s "$HOME/.nvm/nvm.sh" ]; then
  # shellcheck disable=SC1090
  source "$HOME/.nvm/nvm.sh"
  nvm use --silent > /dev/null
else
  echo "[app] nvm is not installed. Install nvm and Node >=20.19.0." >&2
  exit 1
fi

cd "$ROOT_DIR"

case "$CMD" in
  dev) npx vite "$@" ;;
  build) npx tsc && npx vite build "$@" ;;
  lint) npx eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0 "$@" ;;
  preview) npx vite preview "$@" ;;
  *)
    echo "[app] Unknown command: $CMD" >&2
    exit 1
    ;;
esac
