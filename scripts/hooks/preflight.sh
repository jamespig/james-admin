#!/bin/sh
# Deterministic repository prerequisites; no secrets or external services are read.
set -eu
cd "$(dirname "$0")/../.."
for file in AGENTS.md CONTEXT.md STATE.md docs/HARNESS.md package.json package-lock.json vite.config.ts tsconfig.json; do
  if [ ! -s "$file" ]; then
    printf 'ERROR: missing or empty required file: %s\n' "$file" >&2
    exit 1
  fi
done
if [ ! -d node_modules ]; then
  printf '%s\n' 'ERROR: dependencies missing; run npm ci.' >&2
  exit 1
fi
printf '%s\n' 'Preflight: required files and dependencies present.'
