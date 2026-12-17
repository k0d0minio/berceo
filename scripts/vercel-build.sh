#!/usr/bin/env bash
# The Vercel build of each deployment (package.json "vercel-build").
# UAT and previews: migrate their database, check the journal, then build. A missing
# connection string or a failed migration fails the build, so no code serves on an old schema.
# Production: build only. BAXTER's deploy-uat-to-production migrates production itself.
# Off Vercel: build only. A migration needs the direct (unpooled) connection string.
set -euo pipefail
target="${VERCEL_TARGET_ENV:-${VERCEL_ENV:-}}"
url="${DATABASE_URL_UNPOOLED:-${DATABASE_URL:-}}"
if [ "${VERCEL:-}" != 1 ]; then
  echo "vercel-build: not a Vercel build: no migration"
elif [ "$target" = production ]; then
  echo "vercel-build: production: no migration here"
elif [ -z "$url" ]; then
  echo "vercel-build: the Vercel environment $target has no DATABASE_URL_UNPOOLED or DATABASE_URL" >&2
  exit 1
else
  echo "vercel-build: migrating the $target database before the build"
  DATABASE_URL="$url" npm run db:migrate
  DATABASE_URL="$url" npm run db:verify
fi
npm run build
