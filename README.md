# URJAVYA POWER PRIVATE LIMITED: Website and Business System

Corporate website plus internal tools (CRM, quotations, calculator, staff dashboard) for URJAVYA POWER PRIVATE LIMITED.

**Status:** Phase 3 (database, authentication and permissions) is in progress. See `docs/Memory.md` for current implementation status and blockers.

> The whole site is first built with **dummy data**. Real data replaces it before launch. Nothing in this repository is real company information until the launch gate (URJ-073) passes. See `docs/DUMMY_DATA_REGISTER.md`.

## Approved stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, Vite, HTML/CSS, Tailwind CSS |
| Backend | Node.js, Express.js, JavaScript, REST APIs |
| Database and auth | Supabase (hosted Postgres) and Supabase Auth; staff sessions are issued by the Express server |

Not used: Next.js, other frameworks or runtimes, TypeScript (unless approved later). Full rules: `docs/Rules.md`.

## Repository layout

```text
.
├── client/     React + Vite app (URJ-002)
├── server/     Express API (created by ticket URJ-003)
├── docs/       Requirements, architecture, rules, security, tickets, phases
├── .env.example
├── .nvmrc
└── README.md
```

## Prerequisites

- Node.js version from `.nvmrc` (currently **26**, an LTS release line). Use `nvm use` or an equivalent.
- A Supabase development project and server-only Postgres connection string. Live database connectivity and project hardening remain unverified; see URJ-020/021 in `docs/Memory.md`.
- Git.

## Setup

Install dependencies and configure the server before starting it. The server requires a working Supabase Postgres connection in `server/.env`; it runs `SELECT 1` before listening and exits if the database is unreachable.

| Task | Command | Available from |
|---|---|---|
| Install client | `cd client && npm install` | URJ-002 |
| Run client (http://localhost:5173) | `cd client && npm run dev` | URJ-002 |
| Test client | `cd client && npm test` (coverage: `npm run test:coverage`) | URJ-004 |
| Lint, format check, build client | `cd client && npm run lint`, `npm run format:check`, `npm run build` | URJ-002 |
| Install server | `cd server && npm install` | URJ-003 |
| Run server (http://127.0.0.1:4000) | `cd server && npm run dev` (watch) or `cd server && npm start` | URJ-021 (requires database) |
| Run server tests | `cd server && npm test` (coverage: `npm run test:coverage`) | URJ-004 |
| Run server security checks | `cd server && npm run lint`, `npm run build`, `npm test` | URJ-022 |
| Generate Prisma client | `cd server && npm run prisma:generate` | URJ-021 |
| Apply database migrations | `cd server && npm run prisma:migrate` | URJ-021 |
| CI | GitHub Actions on pull requests and pushes to `main` | URJ-005 |

### Environment variables

1. Copy the `SERVER` block of `.env.example` to `server/.env`.
2. Copy the `CLIENT` block to `client/.env`.
3. Replace every `CHANGE_ME` with your own value. Never commit `.env` files.
4. `VITE_*` variables reach every browser, so never put a secret in them.
5. Set `DATABASE_URL` to a Supabase Postgres connection string for the restricted `app_role` (the Supavisor session pooler is suitable if the direct endpoint is unreachable), and `MIGRATION_DATABASE_URL` to a privileged direct connection used only by Prisma CLI migrations. Keep both URLs only in `server/.env`; never run the API with the privileged migration URL. Set `DB_SSL` to the required TLS setting.
6. Set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` in `server/.env`. The publishable key is for server-side sign-in calls; the secret key bypasses RLS and must never be placed in a `VITE_*` variable or client source.
7. Run `npm --prefix server run check:client-secret` after dependency install. It builds the client and fails if a Supabase secret marker or secret value appears in client source or build output.
8. Keep `COOKIE_SECURE=true`; the `__Host-` session cookie requires `Secure`, including on localhost development.
9. Set `TRUST_PROXY_HOPS` to the number of trusted proxy hops, `RATE_LIMIT_MAX` to the request limit, and `RATE_LIMIT_WINDOW_MS` to the rate-limit window. The defaults are 1, 100, and 900000 milliseconds.

The database access layer uses Prisma Client with the PostgreSQL provider. The startup check and `/api/v1/ready` both run `SELECT 1` through Prisma. Apply the checked-in migrations with `npm --prefix server run prisma:migrate`; generate the client with `npm --prefix server run prisma:generate`.

### One-time Super Admin bootstrap

After migrations are applied and Supabase Auth is configured, set `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_NAME`, and `SUPER_ADMIN_PASSWORD` only in the current secure shell environment, then run `npm run bootstrap:super-admin` from `server/`. The password must be at least 12 characters. The script prints no credential values, creates the Auth user and profile under a database advisory lock, and rolls both back if profile creation or the required audit write fails. A second active Super Admin is refused by default; `-- --allow-existing-super-admin` is an explicit override when intentionally creating another. Unset the temporary environment variables immediately afterward. Do not put these bootstrap values in `.env`, source control, or command history.

## Documentation

| File | Purpose |
|---|---|
| `docs/PRD.md` | What we build and why; open questions; decision log |
| `docs/TECHNICAL_ARCHITECTURE.md` | Architecture, API conventions, schema, auth flow |
| `docs/Rules.md` | Mandatory implementation rules, including AI-assistant rules |
| `docs/SECURITY_AND_ACCESS.md` | Security model, roles, Supabase controls |
| `docs/FRONTEND_SPECIFICATION.md` | UI and interaction specification |
| `docs/FEATURE_TICKETS.md` | Implementable tickets (URJ-001 to URJ-073) |
| `docs/Phases.md` | Delivery plan |
| `docs/DUMMY_DATA_REGISTER.md` | Every dummy item and how to replace it |
| `docs/Memory.md` | Current progress, decisions, blockers, next action |

## Working agreement (summary of `docs/Rules.md`)

- One ticket per branch and pull request. Branch name: `type/URJ-123-short-name`.
- Commit messages use Conventional Commits with the ticket ID, for example `feat(leads): add lead search filters (URJ-040)`.
- `main` is protected (set this up when the repository host is chosen): pull request and review required, CI must pass, no direct pushes, no force-push.
- A pull request states the ticket ID, what changed, how it was tested **with real command output**, screenshots for UI, migration notes, and which docs were updated.
- Update the relevant document in the same pull request as any change to behaviour, data model, API, permissions or environment variables.
- Never commit secrets, `.env` files, `node_modules`, build output, uploads or database dumps.
- Ticket done means the Definition of Done in `docs/Rules.md` section 16.

## Security

Report vulnerabilities privately to the project owner, not in public issues. Security rules live in `docs/SECURITY_AND_ACCESS.md`.
