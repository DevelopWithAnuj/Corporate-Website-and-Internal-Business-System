# Project Memory

Concise progress record. Do not copy other documents into it; link to them. Update after every meaningful milestone, with accurate status only (`docs/Rules.md` §14, §15).

**Last updated:** 18 Dec 2026 (URJ-021 Prisma data layer implemented; live database connection pending)

## Current project phase

**Phase 1: Architecture, repository setup and development foundation** (`docs/Phases.md`).
Phase 0 (client discovery) runs in parallel and does not block the build (dummy-data approach, PRD §19 D-07). It gates launch via URJ-073.

## Completed ticket IDs

URJ-004 and URJ-005 are Done after review and merge (Rules §16).

## Implemented, awaiting owner review

| Ticket                                       | State                                                                                                                            |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| URJ-001 Repository bootstrap and `Memory.md` | Implemented 12 Dec 2026. Repository and commit workflow established.                                                             |
| URJ-002 Client scaffold                      | Implemented and locally verified 13 Dec 2026: dependencies restored, lint, format check and Vite build pass.                     |
| URJ-003 Server scaffold                      | Implemented and locally verified 13 Dec 2026: app starts, health and ready endpoints respond, lint/tests/format pass.            |
| URJ-020 Supabase project setup                | Server-side Supabase config validation and client-build secret scan implemented. Dashboard evidence confirms developer org `DevelopWithAnuj's Org`, client/owner `URJAVYA POWER PRIVATE LIMITED`, current Free plan, West EU (Ireland) region, and no backups. The owner supplied answers for planned ownership handover, Pro as the future plan, Mailtrap sandbox SMTP, local redirect, and security settings; live evidence, separate dev/staging projects, exact future plan, backup/PITR, and security settings remain Pending. |
| URJ-021 Database access layer                 | Prisma ORM, initial schema/migration, RLS setup, startup probe, and database-aware `/ready` implemented; live migration and connection verification remain blocked by the IPv6-only direct database host. |
| URJ-022 Security middleware baseline          | Helmet headers, exact-origin CORS, fail-closed CSRF checks, configurable trusted proxy, rate limiting, body-size handling, and Zod validation implemented and tested. |

## Current ticket and files

**URJ-002 is implemented.** `client/package.json` and `client/package-lock.json` contain React, Vite, Tailwind CSS, ESLint and Prettier dependencies. `client/src/main.jsx`, `client/src/App.jsx`, `client/src/styles/index.css`, `vite.config.js`, `eslint.config.js`, Prettier configuration and placeholder application are in place.

**URJ-003 is implemented.** The server now uses `server/src/app.js` for Express app construction and `server/src/server.js` for process startup. Configuration, middleware, routes and utilities are separated under `server/src/config/`, `server/src/middleware/`, `server/src/routes/` and `server/src/utils/`. Integration and unit tests are under `server/tests/`.

**URJ-004 test tooling is implemented and locally verified.** Client `npm test` runs the sample React component test with Vitest and React Testing Library; `npm run test:coverage` produces a V8 report. Server uses Node's built-in test runner with Supertest for API integration tests; tests are separated under `server/tests/unit/` and `server/tests/integration/`. `npm test` passes 28 tests and `npm run test:coverage` produces a native V8 coverage report.

**URJ-005 workflow is implemented and accepted.** `.github/workflows/ci.yml` runs on pull requests and pushes to `main`, installing locked dependencies and running lint, format, tests, builds, high/critical audits, and Gitleaks. Commit `fc97915` isolates server test database settings. PR #3 merged to `main`; its `verify` and `secret scan` checks passed, and the post-merge `main` workflow passed. The active `main` ruleset requires PRs and both checks, blocks force-pushes/deletion, and has no bypass actors. The intentional failing-test demo in PR #4 produced a failed `verify`, passing `secret scan`, and a disabled merge button; PR #4 was closed without merging and its temporary branch deleted.

**Prisma database access is implemented locally.** The Express server uses Prisma Client with the server-only `DATABASE_URL`, startup runs `SELECT 1`, and graceful shutdown disconnects Prisma. `/api/v1/ready` runs the same probe and returns `database: ok` or a safe `503 SERVICE_UNAVAILABLE`. The initial Prisma migration creates the base tables and enables RLS. Live migration and connection verification remain blocked in the current Windows environment because the direct Supabase database host is IPv6-only and this network has no IPv6 route.

**URJ-001** files and repository controls are established: `.gitignore`, `.editorconfig`, `.nvmrc` (`26`), `.env.example`, `README.md`, `docs/Memory.md`, client/server package roots and documentation. The documentation package remains in `docs/`.

## Important approved decisions

Full list with dates: `docs/PRD.md` §19 (D-01 to D-10). In short: Supabase Postgres and Supabase Auth; Express-issued HttpOnly per-device session cookie, no Supabase token in the browser; staff email and password only; sign-ups off, Data API off, RLS on; site and `/api` on one domain; MFA is P2; build with dummy data first and replace before launch. The owner confirmed no company affiliation with the reference company; the stated similarity is solar-panel design and work. This does not approve reuse of its content or branding.
Reading D-03 to D-06 as accepted was an interpretation of a bare "go"; the owner may correct it.

Implementation choice made in URJ-001 (not an owner decision): `.nvmrc` pins Node **26**. Nodejs.org lists v26 as LTS (entered LTS Oct 2026; v24 and v22 are also LTS). It has **not** been tested with the project toolchain; URJ-002 must verify it. Fallback: 24.

## Known bugs and blockers

| #    | Item                                                                                                            | Affects                    |
| ---- | --------------------------------------------------------------------------------------------------------------- | -------------------------- |
| B-02 | **Resolved for local validation 13 Dec 2026:** packages were installed and registry access worked.              | URJ-002, URJ-003           |
| B-03 | Toolchain validation was local; runtime use of the repository's pinned Node 26 is not yet separately confirmed. | URJ-002 to URJ-005         |
| B-04 | Supabase Postgres connection succeeds locally. Dashboard evidence confirms developer org `DevelopWithAnuj's Org`, client/owner `URJAVYA POWER PRIVATE LIMITED`, current Free plan, West EU (`eu-west-1`) region, and no backups. The owner supplied answers for planned ownership handover, Pro as the future plan, Mailtrap sandbox SMTP, local redirect, and security settings. Separate dev/staging projects, exact future plan, production backup/PITR, and live security evidence remain (REQ-031). | URJ-020 and Phase 3 |
| B-05 | SEO rendering strategy (Architecture §6.2) not approved.                                                        | URJ-012, URJ-019           |

No defects are known in the verified client scaffold or server foundation.

## Pending client decisions

Not blocking the build; all needed before launch (URJ-073). Full table: `docs/PRD.md` §18.3.
Near-term: REQ-031 (ownership handover, separate dev/staging projects, exact future paid plan, production backup/PITR), REQ-016 (hosting, one domain), REQ-017 (custom SMTP), REQ-015 (roles matrix), REQ-032 (who supplies each real item).
Content and brand: REQ-006 permissions to use reference-company content/branding, REQ-007 to REQ-010, REQ-014. Business rules: REQ-002, 003, 004, 005, 011, 012, 019, 021 to 023, 025 to 028.

## Next recommended action

**In progress:** URJ-006 client discovery and blocker resolution. The owner clarified there is no company affiliation with the reference company; the stated similarity is solar-panel design and work. A plain-language client questionnaire is prepared in `docs/CLIENT_DISCOVERY_QUESTIONNAIRE.md` and `docs/CLIENT_DISCOVERY_QUESTIONNAIRE.pdf`. Permission to reuse reference-site material and the remaining URJ-006 decisions are Pending; the ticket is not complete until client answers and acknowledgement are recorded. URJ-020 Supabase setup and hardening is in progress: server-side configuration validation and the client-build secret scan are implemented, but live dashboard security evidence remains Pending. URJ-021 now uses Prisma: the schema, initial migration, RLS setup, startup probe, database-aware `/ready`, and tests are implemented. Live migration and connection verification remain blocked because the direct database host is IPv6-only and this Windows network has no IPv6 route. Collect real content through URJ-007. URJ-004 and URJ-005 are merged and complete.

**URJ-022 security middleware is implemented.** The Express API now uses Helmet headers, exact-origin CORS, fail-closed Origin/Referer and custom-header CSRF checks, configurable trusted-proxy hops, request rate limiting, and Zod validation middleware. Tests cover headers, CORS allow/deny, CSRF, rate limiting, validation, and database readiness.

## Latest verification and test results

**URJ-021 Prisma verification on 18 Dec 2026:**

| Check | Result |
|---|---|
| Server tests | `npm test` passed 33/33 tests, including database-aware readiness success/failure cases. |
| Server lint and syntax build | `npm run lint` and `npm run build` passed. |
| Prisma schema and client | `prisma validate` passed and `prisma generate` generated the client successfully. |
| Server dependency audit | `npm audit --audit-level=high` reported 0 vulnerabilities. |
| Live migration/startup probe | `npm run prisma:migrate` and `npm start` were attempted but failed with `P1001` because the direct database host is IPv6-only and this Windows network has no IPv6 route. |

**URJ-022 security middleware verification on 19 Dec 2026:**

| Check | Result |
|---|---|
| Server tests | `npm test` passed 40/40 tests. |
| Server lint and syntax build | `npm run lint` and `npm run build` passed. |
| Server dependency audit | `npm audit --audit-level=high` reported 0 vulnerabilities. |
| Targeted formatting | Prettier passed for all touched server files. |
| Full format check | Not green because unrelated pre-existing files remain unformatted; no unrelated files were changed. |
Run on 12 Dec 2026 in the sandbox (real output, not assumed):

| Check                                                                                                                                                                                                                                            | Result                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `.gitignore` in a temporary Git repo: `.env`, `server/.env`, `client/.env`, `client/.env.local`, `server/.env.production`, `node_modules/`, `client/node_modules/`, `server/uploads/`, `client/dist/`, `server/logs/`, `backups/*.dump`, `*.pem` | All ignored (12 of 12)                                                                                                                    |
| Files that must stay tracked: `.env.example`, `.nvmrc`, `.editorconfig`, `README.md`, `docs/PRD.md`, `client/.gitkeep`, `server/.gitkeep`                                                                                                        | Not ignored (7 of 7)                                                                                                                      |
| `git status` in the temporary repo after creating those secret and build files                                                                                                                                                                   | Showed only `.editorconfig`, `.env.example`, `.gitignore`, `.nvmrc`, `README.md`, `client/`, `docs/`, `server/`; none of the secret files |
| Secret-pattern scan of 15 files (private keys, JWT-like tokens, AWS keys, real-looking Supabase keys, Postgres URLs with passwords, long tokens, assigned secret values)                                                                         | 0 real findings. 2 matches were a URL path in `docs/PRD.md` (false positive).                                                             |
| `.env.example` contains only placeholders (`CHANGE_ME`, empty values, `example.com`, deliberately invalid phone `910000000000`)                                                                                                                  | Confirmed by the scan and by reading                                                                                                      |

**Run on 13 Dec 2026:**

| Check                                   | Result                                                                                                            |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Client dependency and toolchain install | `npm ls --depth=0` passed after installing React, Vite, Tailwind, ESLint and Prettier dependencies.               |
| Client format, lint and format check    | `npm run format`, `npm run lint` and `npm run format:check` passed.                                               |
| Client production build                 | `npm run build` passed; Vite built 16 modules.                                                                    |
| Server format, lint and format check    | `npm run format`, `npm run lint` and `npm run format:check` passed.                                               |
| Server tests                            | `npm test` passed 28/28 tests.                                                                                    |
| Server runtime                          | `npm start` served `/api/v1/health` and `/api/v1/ready` successfully; the process was stopped after verification. |
| Secret protection                       | `server/.env` and `client/.env` are ignored and were not staged or committed.                                     |

**Owner-provided runtime verification on 15 Dec 2026:**

| Check | Result |
|---|---|
| Database startup probe | Log reports `database connection verified` after `SELECT 1`. |
| Express startup | Log reports listening on `127.0.0.1:4000` in development. |
| Health endpoint | `GET /api/v1/health` returned HTTP 200. |
| Ready endpoint | `GET /api/v1/ready` returned HTTP 200; current handler still reports `database: not_configured`, so this does not verify database readiness. |

**URJ-004 test tooling verification on 15 Dec 2026:**

| Check | Result |
|---|---|
| Client component test and coverage | `npm test` passed 1 test; `npm run test:coverage` reported 100% coverage for `App.jsx`. |
| Server unit and API integration tests | `npm test` passed 28/28 tests using Supertest for API requests. |
| Server coverage | `npm run test:coverage` passed; Node's V8 report showed 95.66% line coverage overall. |

**URJ-005 local workflow-command verification on 15 Dec 2026:**

| Package | Result |
|---|---|
| Client | `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, and `npm audit --audit-level=high` passed; 0 vulnerabilities. |
| Server | `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, and `npm audit --audit-level=high` passed; 28 tests, 0 vulnerabilities. |

Hosted workflow on URJ-005 PR #3 (16 Dec 2026): `verify` and `secret scan` passed; the post-merge `main` workflow also passed. Intentional failure demo PR #4: `verify` failed, `secret scan` passed, and GitHub disabled merging because a required check failed. The demo PR was closed without merging and its branch deleted. Owner-run `npm --prefix server test` on 16 Dec 2026 passed 28/28 tests. README setup guidance merged in PR #6. Not run: database integration (not yet in scope) and production deployment.
