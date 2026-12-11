#!/usr/bin/env bash
# Copy the lab into the main site's dist at /lab/, for Vercel preview deploys only.
# lab.widaryanto.com itself is published with `npm run push` (rsync, base "./").
# Production builds of widaryanto.com do not run this script.
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR/lab-astryx"
npm ci
npm run build -- --base /lab/

rm -rf "$ROOT_DIR/dist/lab"
mkdir -p "$ROOT_DIR/dist/lab"
cp -a dist/. "$ROOT_DIR/dist/lab/"
echo "[app] Lab preview is at /lab/?e=runner"
