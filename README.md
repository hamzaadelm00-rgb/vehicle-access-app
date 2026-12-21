# Ta'awon P3: VMS (Vehicle Access System)

Full-stack Site Vehicle Access Management System built with Next.js 16 (App Router), TypeScript, Tailwind CSS, Prisma 6, and PostgreSQL.

## Features

1. **Action Dashboard** — Filter pending/approved/all applications, paginate, inspect bilingual plates & real signed QR codes, edit permit numbers, view expiry alerts, approve/reject applications, and open uploaded PDFs/photos.
2. **3-Step Vehicle Registration Form** — Dynamic organizations dropdown, employee/ID/expiry fields, Arabic + English license plates, real Consolidated PDF (≤15 MB) and Vehicle Photo (≤5 MB) uploads validated with `file-type`, and confirmation QR pass.
3. **Gate Security Scanner** — Live search by partial plate (AR/EN/digits), QR token, Employee Card ID, or Gov ID; checks Non Grata blacklist first; logs scans to PostgreSQL; 4 verdict cards (`Authorized`, `Not Yet Authorized`, `Not Found`, `Critical Non Grata`).
4. **Admin Control Center** — Live KPIs, Vehicles per Organization breakdown, dynamic Organizations CRUD, Assign Additional Vehicle (instant approval), and 34-column Excel (`.xlsx`) + UTF-8 `.csv` exports.
5. **Non Grata Registry** — Add/lift bans by plate or Gov ID with automatic status sync (`Non Grata` / `REVOKED`) across matching vehicle applications.

## Demo Login Accounts

| Role | Email | Password |
| --- | --- | --- |
| **Administrator** | `admin@taawon-vms.sa` | `Admin@1234` |
| **Gate Security** | `security@taawon-vms.sa` | `Security@1234` |
| **Employee** | `employee@taawon-vms.sa` | `Employee@1234` |

*(The login screen also includes one-click demo buttons for easy testing.)*

---

## Option 1: Run the Full Sample on Docker (Local)

1. Make sure **Docker Desktop** is running.
2. From the project folder, run:

```bash
docker compose up -d --build
```

3. Wait ~30–60 seconds for the database, automatic migrations, seed data, and app to start.
4. Open **http://localhost:3000** in your browser.

To check container health/logs:

```bash
docker compose ps
docker compose logs -f app
```

To stop the sample stack:

```bash
docker compose down
```

---

## Option 2: Deploy Online with Railway (Step by Step)

1. **Push this project to GitHub** (create a new repository and push all files; `.env` is already git-ignored).
2. **Create a Railway project**:
   - Go to https://railway.com and sign in with GitHub.
   - Click **New Project** → **Add a Service** → **Database** → **Add PostgreSQL**.
3. **Add the app service**:
   - Click **+ Create** → **GitHub Repo** → select your `vehicle-access-app` repository.
   - Railway will automatically detect `Dockerfile` and `railway.json` (with `/api/health` healthcheck).
4. **Set Environment Variables** on the app service (**Variables** tab):
   - `DATABASE_URL` = `${{Postgres.DATABASE_URL}}`
   - `JWT_SECRET` = *(a long random string, at least 32 characters)*
   - `QR_SIGNING_SECRET` = *(another long random string, at least 32 characters)*
   - `AUTO_SEED` = `true` *(automatically runs migrations & seeds demo data on first boot — safe to leave on or change to `false` later)*
   - `DEMO_MODE` = `true` *(shows one-click demo login buttons for prototype reviews; set to `false` to hide them)*
   - *(Leave `COOKIE_SECURE` unset so HTTPS cookies are enabled automatically behind Railway's proxy.)*
5. **Generate a Public URL**:
   - Open your app service's **Settings** → **Networking** → **Generate Domain**.
   - Open the generated `https://...up.railway.app` link and sign in!

---

## Local Development (Without Docker App Container)

```bash
npm install
docker compose up -d postgres redis
npx prisma migrate dev
npm run db:seed
npm run dev
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Next.js dev server |
| `npm run build` | Create production build |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run TypeScript type check |
| `npm run db:seed` | Run idempotent database seed |
