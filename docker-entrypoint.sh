#!/bin/sh
set -e

echo "[VMS] Applying Prisma migrations..."
./node_modules/.bin/prisma migrate deploy

if [ "${AUTO_SEED:-true}" = "true" ]; then
  echo "[VMS] Running idempotent database seed..."
  ./node_modules/.bin/tsx prisma/seed.ts
fi

echo "[VMS] Starting Next.js server on ${HOSTNAME:-0.0.0.0}:${PORT:-3000}..."
exec node server.js
