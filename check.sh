#!/bin/sh
set -eu
cd "$(dirname "$0")"
./scripts/hooks/preflight.sh
npm run typecheck
npm run test
npm run build
if [ "${RUN_INTEGRATION:-}" != 1 ]; then
  printf '%s\n' 'ERROR: integration not run; set RUN_INTEGRATION=1 with isolated TEST_DATABASE_URL and browser environment.' >&2
  exit 1
fi
: "${TEST_DATABASE_URL:?ERROR: isolated TEST_DATABASE_URL required}"
: "${BURROW_PATH:?ERROR: BURROW_PATH to the JAM-12 backend worktree required}"
npm run test:integration
printf '%s\n' 'GATE: PASS'
