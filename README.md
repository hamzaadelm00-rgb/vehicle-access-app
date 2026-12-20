# Vehicle Access System

Production-ready baseline for the Site Vehicle Access System, built with Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, and Prisma v6 (PostgreSQL).

> No feature pages, UI features, or auth logic are implemented yet. `reference/ta_awon_p3_vms.tsx` is kept untouched as a product reference and is excluded from TypeScript/ESLint.

## Stack

- Next.js 16 (App Router, `src/` directory, `@/*` alias)
- React 19 + TypeScript (strict)
- Tailwind CSS v4 + shadcn/ui (`components.json`)
- Prisma ORM 6 (pinned to `6.19.3`) + PostgreSQL 16
- Redis 7 (via Docker Compose)
- Zod, Zustand, lucide-react, bcryptjs, jose, qrcode, exceljs, file-type, server-only

## Prerequisites

- Node.js LTS and npm
- Docker (for local PostgreSQL and Redis)
- Git

## Getting Started

1. Install dependencies (also generates the Prisma client):

```bash
npm install
```

2. Start local infrastructure:

```bash
docker compose up -d
```

3. Start the dev server:

```bash
npm run dev
```

Open http://localhost:3000.

## Environment Variables

Local values live in `.env` (git-ignored). Never commit real secrets.

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (`vehicle_access` database) |
| `REDIS_URL` | Redis connection string |
| `JWT_SECRET` | Secret used to sign auth tokens (replace in real environments) |
| `QR_SIGNING_SECRET` | Secret used to sign QR payloads (replace in real environments) |

## Local Services

`docker-compose.yml` provisions:

- PostgreSQL 16 (`postgres:16-alpine`) on `localhost:5432` — user `admin`, database `vehicle_access`
- Redis 7 (`redis:7-alpine`) on `localhost:6379`

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run postinstall` | Run `prisma generate` (automatic after `npm install`) |

## Database

- Schema: `prisma/schema.prisma`
- Config: `prisma.config.ts`
- Client output: `src/generated/prisma` (generated, git-ignored)

Add models to the schema, then:

```bash
npx prisma migrate dev --name <migration-name>
```

## Project Structure

```text
.
├── docker-compose.yml      # PostgreSQL 16 + Redis 7
├── prisma/
│   └── schema.prisma       # Empty Prisma schema (PostgreSQL)
├── prisma.config.ts        # Prisma CLI config
├── reference/              # Untouched prototype reference (excluded from tooling)
├── public/                 # Static assets
└── src/
    ├── app/                # App Router (layout, styles, placeholder page)
    ├── components/ui/      # shadcn/ui primitives
    ├── generated/prisma/   # Generated Prisma client (git-ignored)
    └── lib/utils.ts        # Shared utilities (cn)
```
