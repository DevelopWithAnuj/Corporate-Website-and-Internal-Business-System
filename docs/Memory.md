# Project Memory

Concise progress record. Do not copy other documents into it; link to them. Update after every meaningful milestone, with accurate status only (`docs/Rules.md` §14, §15).

**Last updated:** 21 Dec 2026 (Phase 3 frontend auth and recovery implementation completed locally)

## Current project phase

**Phase 3: Database, authentication and permissions** (`docs/Phases.md`) is in progress. URJ-023–027 have local implementations but remain incomplete pending acceptance and live Supabase verification; URJ-028–030 remain.

## Completed ticket IDs

URJ-001, URJ-002 and URJ-003 are Complete. URJ-004 and URJ-005 are Done after review and merge (Rules §16).

## Implemented, awaiting owner review

| Ticket                                     | State                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URJ-020 Supabase project setup             | Server-side Supabase config validation and client-build secret scan implemented. Dashboard evidence confirms developer org `DevelopWithAnuj's Org`, client/owner `URJAVYA POWER PRIVATE LIMITED`, current Free plan, West EU (Ireland) region, and no backups. The owner supplied answers for planned ownership handover, Pro as the future plan, Mailtrap sandbox SMTP, local redirect, and security settings; live evidence, separate dev/staging projects, exact future plan, backup/PITR, and security settings remain Pending. |
| URJ-021 Database access layer              | Prisma ORM, initial schema/migration, RLS setup, startup probe, and database-aware `/ready` implemented; live migration and connection verification remain blocked by the IPv6-only direct database host.                                                                                                                                                                                                                                                                                                                           |
| URJ-022 Security middleware baseline       | Helmet headers, exact-origin CORS, fail-closed CSRF checks, configurable trusted proxy, rate limiting, body-size handling, and Zod validation implemented and tested.                                                                                                                                                                                                                                                                                                                                                               |
| URJ-023 Authentication API                 | Login/logout/`/auth/me`, atomic rotation, parallel-request grace, old-token reuse revocation, owner-approved account/IP throttling and auth audit writes implemented locally. Live database verification and remaining acceptance checks are pending.                                                                                                                                                                                                                                                                               |
| URJ-024 RBAC middleware and permission map | Provisional permission matrix, deny-by-default auth middleware, own/team/all scope helper, and route declaration checks implemented locally. REQ-015 remains provisional; owner review and live integration are pending.                                                                                                                                                                                                                                                                                                            |
| URJ-025 Audit log service                  | Redacted audit writes, keyed IP hashes, append-only `app_role` grant and paginated/filterable `audit:read` endpoint implemented locally. Live migration and database authorization verification remain pending.                                                                                                                                                                                                                                                                                                                     |
| URJ-026 Super Admin bootstrap              | One-time CLI, advisory lock, duplicate-active-admin guard, password policy, profile/Auth compensation and audit write implemented locally; live execution remains pending DB connectivity.                                                                                                                                                                                                                                                                                                                                          |
| URJ-027 User management API                | Invite/list/update/role/disable endpoints, one-hour hashed invite links (D-12), role limits, last-Super-Admin protection, session revocation, audit events and recovery-link generation implemented locally. SMTP delivery, frontend invite/recovery pages, full role-by-endpoint checks, and live DB/Auth validation remain pending.                                                                                                                                                                                               |
| URJ-009 Design tokens and Tailwind theme   | Implemented locally with the dev-only showcase, licensed self-hosted fonts, and automated contrast coverage. Ticket acceptance checks pass; global review/merge remains pending.                                                                                                                                                                                                                                                                                                                                                    |

## Current ticket and files

**URJ-002 is implemented.** `client/package.json` and `client/package-lock.json` contain React, Vite, Tailwind CSS, ESLint and Prettier dependencies. `client/src/main.jsx`, `client/src/App.jsx`, `client/src/styles/index.css`, `vite.config.js`, `eslint.config.js`, Prettier configuration and placeholder application are in place.

**URJ-009 is implemented locally.** Tailwind CSS v4 tokens are defined in `client/src/styles/tokens.css` and imported by `client/src/styles/index.css`. The `/_dev/tokens` development path shows token-driven colors, typography, spacing and radii. Inter and Poppins Latin WOFF2 files and SIL OFL licenses are self-hosted under `client/public/fonts/`. Focused contrast tests cover text and essential control-boundary pairs; see the frontend spec for measurements.

**URJ-010 is implemented locally.** The reusable primitives and component showcase cover button, form, status, modal, loading, empty/error, table and pagination states. Interaction and ARIA tests, modal focus/Escape tests and the component-showcase axe scan pass locally.

**URJ-011 is implemented locally.** `PublicLayout`, the responsive header, skip link, Products disclosure, portaled mobile drawer, pinned Contact CTA, and configured-only footer are in place. The supplied favicon/logo image set is used in browser tabs, the header wordmark and mobile drawer; the visible company name is `URJAVYA POWER PRIVATE LIMITED`. Desktop/mobile browser checks found no horizontal overflow at 360/768/1024/1280, and drawer focus/Escape/scroll-lock behavior is verified.

**URJ-003 is implemented.** The server now uses `server/src/app.js` for Express app construction and `server/src/server.js` for process startup. Configuration, middleware, routes and utilities are separated under `server/src/config/`, `server/src/middleware/`, `server/src/routes/` and `server/src/utils/`. Integration and unit tests are under `server/tests/`.

**URJ-004 test tooling is implemented and locally verified.** Client `npm test` runs the sample React component test with Vitest and React Testing Library; `npm run test:coverage` produces a V8 report. Server uses Node's built-in test runner with Supertest for API integration tests; tests are separated under `server/tests/unit/` and `server/tests/integration/`. `npm test` passes 28 tests and `npm run test:coverage` produces a native V8 coverage report.

**URJ-005 workflow is implemented and accepted.** `.github/workflows/ci.yml` runs on pull requests and pushes to `main`, installing locked dependencies and running lint, format, tests, builds, high/critical audits, and Gitleaks. Commit `fc97915` isolates server test database settings. PR #3 merged to `main`; its `verify` and `secret scan` checks passed, and the post-merge `main` workflow passed. The active `main` ruleset requires PRs and both checks, blocks force-pushes/deletion, and has no bypass actors. The intentional failing-test demo in PR #4 produced a failed `verify`, passing `secret scan`, and a disabled merge button; PR #4 was closed without merging and its temporary branch deleted.

**Prisma database access is implemented locally.** The Express server uses Prisma Client with the server-only `DATABASE_URL`, startup runs `SELECT 1`, and graceful shutdown disconnects Prisma. `/api/v1/ready` runs the same probe and returns `database: ok` or a safe `503 SERVICE_UNAVAILABLE`. The initial Prisma migration creates the base tables and enables RLS. Live migration and connection verification remain blocked in the current Windows environment because the direct Supabase database host is IPv6-only and this network has no IPv6 route.

**URJ-001** files and repository controls are established: `.gitignore`, `.editorconfig`, `.nvmrc` (`26`), `.env.example`, `README.md`, `docs/Memory.md`, client/server package roots and documentation. The documentation package remains in `docs/`.

## Important approved decisions

Full list with dates: `docs/PRD.md` §19 (D-01 to D-12). In short: Supabase Postgres and Supabase Auth; Express-issued HttpOnly per-device session cookie, no Supabase token in the browser; staff email and password only; sign-ups off, Data API off, RLS on; site and `/api` on one domain; MFA is P2; build with dummy data first and replace before launch. Login throttle policy is owner-approved; staff invite links expire after one hour. The owner confirmed no company affiliation with the reference company; the stated similarity is solar-panel design and work. This does not approve reuse of its content or branding.
Reading D-03 to D-06 as accepted was an interpretation of a bare "go"; the owner may correct it.

Implementation choice made in URJ-001 (not an owner decision): `.nvmrc` pins Node **26**. Nodejs.org lists v26 as LTS (entered LTS Oct 2026; v24 and v22 are also LTS). It has **not** been tested with the project toolchain; URJ-002 must verify it. Fallback: 24.

## Known bugs and blockers

| #    | Item                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Affects                      |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| B-02 | **Resolved for local validation 13 Dec 2026:** packages were installed and registry access worked.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | URJ-002, URJ-003             |
| B-03 | This machine runs Node v24.22.3; `.nvmrc` pins Node 26, which has not been validated with the toolchain.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | URJ-002 to URJ-005           |
| B-04 | Direct Supabase Postgres connection is currently unavailable from this Windows network because the hostname is IPv6-only and there is no IPv6 route. Prior owner runtime output (15 Dec) showed startup and health success but `/ready` reported `database: not_configured`; it did not verify DB readiness. Dashboard evidence confirms developer org `DevelopWithAnuj's Org`, client/owner `URJAVYA POWER PRIVATE LIMITED`, current Free plan, West EU (`eu-west-1`) region, and no backups. Separate dev/staging projects, exact future plan, production backup/PITR, and live security evidence remain (REQ-031). | URJ-020, URJ-021 and Phase 3 |
| B-05 | SEO rendering strategy (Architecture §6.2) not approved.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | URJ-012, URJ-019             |
| B-06 | Client `npm run format:check` currently reports five files. They were not changed while checking URJ-001–003.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | URJ-002, URJ-005             |

The client scaffold test/lint/build and server tests/lint/build pass locally; see the verification record below. Live server startup remains blocked by B-04.

## Pending client decisions

Not blocking the build; all needed before launch (URJ-073). Full table: `docs/PRD.md` §18.3.
Near-term: REQ-031 (ownership handover, separate dev/staging projects, exact future paid plan, production backup/PITR), REQ-016 (hosting, one domain), REQ-017 (custom SMTP), REQ-015 (roles matrix), REQ-032 (who supplies each real item).
Content and brand: REQ-006 permissions to use reference-company content/branding, REQ-007 to REQ-010, REQ-014. Business rules: REQ-002, 003, 004, 005, 011, 012, 019, 021 to 023, 025 to 028.

## Next recommended action

**Phase 3 local implementation:** URJ-023–030 are implemented locally and covered by passing unit/integration/component tests. Remaining live dependencies are database migration/connection, Supabase Auth recovery, custom SMTP delivery and owner acceptance. Continue with URJ-012 public routing/SEO, then the remaining Phase 2 public pages.

**URJ-022 security middleware is implemented.** The Express API now uses Helmet headers, exact-origin CORS, fail-closed Origin/Referer and custom-header CSRF checks, configurable trusted-proxy hops, request rate limiting, and Zod validation middleware. Tests cover headers, CORS allow/deny, CSRF, rate limiting, validation, and database readiness.

**URJ-023 session rotation is implemented locally.** Session tokens rotate atomically every 15 minutes; the previous SHA-256 token hashes remain available for the 10-second parallel-request grace and later reuse detection. `/auth/me` refreshes the cookie when a rotation succeeds, and idle expiry never extends beyond the absolute expiry.

## Latest verification and test results

**URJ-028–030 local verification on 21 Dec 2026:** client tests passed 31/31, client lint/build passed, server tests passed 98/98, server lint/build passed and the client dependency audit reported 0 vulnerabilities. Verified flows cover login guards, 403 states, API envelope/network handling, no browser Supabase import, forgot-password enumeration-safe response, reset-password cookie clearing and reset session revocation. Live database, Supabase recovery email, SMTP delivery and owner acceptance remain unverified.

**URJ-001–003 final acceptance retest on 21 Dec 2026:** URJ-001 repository structure, ignore rules, environment template, documentation and secret-pattern controls are complete. URJ-002 client scaffold passed 24/24 tests, client lint and production build. URJ-003 server scaffold passed 94/94 tests, server lint and syntax build. No commit or merge was created; the ticket statuses were updated in documentation only.

**URJ-021 Prisma verification on 18 Dec 2026:**

| Check                        | Result                                                                                                                                                                    |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Server tests                 | `npm test` passed 33/33 tests, including database-aware readiness success/failure cases.                                                                                  |
| Server lint and syntax build | `npm run lint` and `npm run build` passed.                                                                                                                                |
| Prisma schema and client     | `prisma validate` passed and `prisma generate` generated the client successfully.                                                                                         |
| Server dependency audit      | `npm audit --audit-level=high` reported 0 vulnerabilities.                                                                                                                |
| Live migration/startup probe | `npm run prisma:migrate` and `npm start` were attempted but failed with `P1001` because the direct database host is IPv6-only and this Windows network has no IPv6 route. |

**URJ-022 security middleware verification on 19 Dec 2026:**

| Check                        | Result                                                                                              |
| ---------------------------- | --------------------------------------------------------------------------------------------------- |
| Server tests                 | `npm test` passed 40/40 tests.                                                                      |
| Server lint and syntax build | `npm run lint` and `npm run build` passed.                                                          |
| Server dependency audit      | `npm audit --audit-level=high` reported 0 vulnerabilities.                                          |
| Targeted formatting          | Prettier passed for all touched server files.                                                       |
| Full format check            | Not green because unrelated pre-existing files remain unformatted; no unrelated files were changed. |

**URJ-001–003 verification on 19 Dec 2026:** `.gitignore` checks confirmed env files, dependencies, logs, uploads, build output, dumps and private keys are ignored; the earlier repository secret-pattern scan is recorded above. Client `npm test` passed 1/1, lint and build passed; `format:check` reports the five files in B-06. The final server suite passed 94/94, lint, syntax build and Prisma validation passed. Node v24.22.3 is active; `.nvmrc` pins v26 and is not validated here. No fresh-clone install (`npm ci`) or live server startup was run during this check.

**URJ-023 local verification on 19 Dec 2026:** `npm test` passed 59/59; `npm run lint`, `npm run build`, Prisma validation/client generation and targeted Prettier checks passed. Live migration and database-backed behavior remain unverified because the Supabase database connection is unavailable from this network.

**URJ-024 local verification on 19 Dec 2026:** full server suite passed 69/69, lint/build/Prisma validation and targeted formatting passed. The permission matrix is provisional; no live DB authorization test was possible.

**URJ-009 local verification on 19 Dec 2026:** `npm --prefix client test -- --reporter=verbose` passed 14/14; `npm --prefix client run lint`, `npm --prefix client run build`, targeted Prettier check and `npm audit --prefix client --audit-level=high` passed (0 vulnerabilities). The build output contains all four font files and both license files. Contrast ratios and thresholds are recorded in Frontend Spec §4. No manual viewport or screen-reader review was in scope.

**URJ-025 local verification on 19 Dec 2026:** targeted audit and route-registry tests passed 10/10; the final full server suite passed 94/94; lint/build, Prisma validation, targeted formatting and `npm audit --audit-level=high` passed (0 vulnerabilities). The full server format check still flags 13 unrelated files. Live DB migration and app-role grant behavior remain unverified.

**URJ-026 local verification on 19 Dec 2026:** bootstrap tests cover creation, duplicate prevention/explicit override, password policy and compensation on profile/audit failures. The full server suite passed 94/94, lint/build, Prisma validation/client generation, targeted formatting, and `npm audit --audit-level=high` passed (0 vulnerabilities). Live Supabase Auth/Admin API and transactional behavior remain unverified.

**URJ-027 local verification on 19 Dec 2026:** server suite passed 94/94; lint/build, Prisma validation/client generation, targeted Prettier checks and high-severity dependency audit passed (0 vulnerabilities). Tests cover one-hour invite expiry/reuse/resend, role restrictions, manager validation, recovery-link authorization, last-Super-Admin prevention, pending-invite revocation, session revocation, and compensation for audit failures. Full format check reports 13 unrelated files; live migration/Supabase Auth and SMTP email delivery are unverified.

**URJ-010–011 local verification on 20 Dec 2026:** the complete frontend suite passed 24/24 tests; lint, production build and targeted Prettier checks passed, and `npm audit --audit-level=high` reported 0 vulnerabilities. Axe ran against the component and public layouts with the JSDOM canvas-only color scan disabled; token relative-luminance checks cover text/UI contrast separately. Browser checks at 360/768/1024/1280 showed no horizontal overflow, the desktop menu appeared at `lg`, the mobile drawer opened and trapped focus, Escape restored focus, scroll lock released, Products expanded, and the pinned Contact CTA remained visible. The favicon/logo asset set and full company name are used in the browser metadata, header and drawer.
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

| Check                  | Result                                                                                                                                       |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Database startup probe | Log reports `database connection verified` after `SELECT 1`.                                                                                 |
| Express startup        | Log reports listening on `127.0.0.1:4000` in development.                                                                                    |
| Health endpoint        | `GET /api/v1/health` returned HTTP 200.                                                                                                      |
| Ready endpoint         | `GET /api/v1/ready` returned HTTP 200; current handler still reports `database: not_configured`, so this does not verify database readiness. |

**URJ-004 test tooling verification on 15 Dec 2026:**

| Check                                 | Result                                                                                  |
| ------------------------------------- | --------------------------------------------------------------------------------------- |
| Client component test and coverage    | `npm test` passed 1 test; `npm run test:coverage` reported 100% coverage for `App.jsx`. |
| Server unit and API integration tests | `npm test` passed 28/28 tests using Supertest for API requests.                         |
| Server coverage                       | `npm run test:coverage` passed; Node's V8 report showed 95.66% line coverage overall.   |

**URJ-005 local workflow-command verification on 15 Dec 2026:**

| Package | Result                                                                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Client  | `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, and `npm audit --audit-level=high` passed; 0 vulnerabilities.           |
| Server  | `npm ci`, `npm run lint`, `npm run format:check`, `npm test`, `npm run build`, and `npm audit --audit-level=high` passed; 28 tests, 0 vulnerabilities. |

Hosted workflow on URJ-005 PR #3 (16 Dec 2026): `verify` and `secret scan` passed; the post-merge `main` workflow also passed. Intentional failure demo PR #4: `verify` failed, `secret scan` passed, and GitHub disabled merging because a required check failed. The demo PR was closed without merging and its branch deleted. Owner-run `npm --prefix server test` on 16 Dec 2026 passed 28/28 tests. README setup guidance merged in PR #6. Not run: database integration (not yet in scope) and production deployment.
