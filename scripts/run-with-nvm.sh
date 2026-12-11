#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
REQUIRED_NODE_VERSION="20.19.0"

if [ -z "${1:-}" ]; then
  echo "[app] Missing command. Use one of: dev|build|lint|preview" >&2
  exit 1
fi

CMD="$1"
shift || true

has_sufficient_node() {
  if ! command -v node >/dev/null 2>&1; then
    return 1
  fi

  # Compare semantic versions using sort -V.
  current="$(node -v | sed 's/^v//')"
  minimum="$REQUIRED_NODE_VERSION"
  lowest="$(printf '%s\n%s\n' "$minimum" "$current" | sort -V | head -n1)"
  [ "$lowest" = "$minimum" ]
}

ensure_node_runtime() {
  if has_sufficient_node; then
    return 0
  fi

  if [ -s "$HOME/.nvm/nvm.sh" ]; then
    # shellcheck disable=SC1090
    source "$HOME/.nvm/nvm.sh"
    nvm use --silent "$REQUIRED_NODE_VERSION" >/dev/null || nvm use --silent >/dev/null
    if has_sufficient_node; then
      return 0
    fi
  fi

  if command -v node >/dev/null 2>&1; then
    echo "[app] Node $(node -v | sed 's/^v//') found, but >=$REQUIRED_NODE_VERSION is required." >&2
  else
    echo "[app] Node is not installed. Install Node >=$REQUIRED_NODE_VERSION (or install nvm and run nvm use)." >&2
  fi
  exit 1
}

ensure_node_runtime

cd "$ROOT_DIR"

case "$CMD" in
  dev) npx vite "$@" ;;
  build)
    npx tsc && npx vite build "$@"
    # PR previews only. Production (VERCEL_ENV=production) and CI leave dist as the main site.
    if [ "${VERCEL_ENV:-}" = "preview" ]; then
      echo "[app] Preview: building the lab at /lab/"
      bash "$SCRIPT_DIR/preview-lab.sh"
    fi
    ;;
  lint) npx eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0 "$@" ;;
  preview) npx vite preview "$@" ;;
  exec) "$@" ;;
  *)
    echo "[app] Unknown command: $CMD" >&2
    exit 1
    ;;
esac
