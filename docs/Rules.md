# Implementation Rules

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 03 of 07 · `docs/Rules.md`
**Applies to:** every human developer and every AI coding assistant working in this repository.
**Status:** Draft v0.2 (11 Dec 2026): Supabase stack and dummy-data policy (§17) added. Rules marked **(Proposed)** may be tuned by the team lead; rules marked **(Mandatory)** come from the client brief and change only with written approval.

Where this document and a feature ticket disagree, stop and ask. Where this document and `SECURITY_AND_ACCESS.md` disagree on a security matter, the stricter rule applies.

---

## 1. Purpose and precedence

1. The client brief (as captured in `PRD.md` §4.1) is the highest authority.
2. Then, in order: `SECURITY_AND_ACCESS.md`, `TECHNICAL_ARCHITECTURE.md`, this document, `FRONTEND_SPECIFICATION.md`, then the active ticket in `FEATURE_TICKETS.md`.
3. Items labelled Pending/TBD in those documents are **not decided**. Do not decide them silently (see §15).

## 2. Approved technology stack (Mandatory)

| Layer | Approved | Not approved |
|---|---|---|
| Frontend | React, JavaScript (ES modules), Vite, HTML, CSS, Tailwind CSS where appropriate | Next.js, Remix, Vue, Angular, Svelte, TypeScript (until approved) |
| Backend | Node.js (LTS), Express.js, JavaScript, REST APIs | Other runtimes (Deno, Bun, Python, PHP, Java…), GraphQL, other web frameworks (Nest, Fastify…) unless approved |
| Database and auth | **Supabase** (hosted Postgres) and **Supabase Auth**, used from the Express server only. `@supabase/supabase-js` is allowed **on the server**; it is not used for auth in the browser and the client never calls Supabase directly. | Mixing two primary databases; Supabase Data API or REST from the client |

The frontend and backend live in separate packages (`client/`, `server/`) with separate `package.json` files. The client must never import server code, and vice versa. Shared constants (e.g. permission names) are duplicated deliberately or published via an API, not shared through cross-imports, unless an approved ticket creates a shared package.

## 3. Coding conventions and naming

- **Language:** modern JavaScript (ES2022+), ES modules (`import`/`export`) in both packages. No `var`; prefer `const`.
- **Formatting and linting:** Prettier + ESLint, configured in URJ-002/URJ-003, enforced in CI. Do not hand-format against the tool. No `eslint-disable` without a comment explaining why.
- **Naming**

| Thing | Convention | Example |
|---|---|---|
| React components, component files | `PascalCase` | `LeadTable.jsx` |
| Hooks | `useCamelCase`, file `useCamelCase.js` | `useLeads.js` |
| Variables, functions | `camelCase` | `calculateTotals` |
| Constants | `UPPER_SNAKE_CASE` | `MAX_UPLOAD_MB` |
| Server files | `kebab-case` or `<module>.<role>.js` | `leads.service.js` |
| DB tables/columns | `snake_case`, plural tables | `lead_activities.lead_id` |
| JSON API fields | `camelCase` | `ownerUserId` |
| URL paths | `kebab-case`, plural nouns | `/quotations/:id/pdf` |
| Env variables | `UPPER_SNAKE_CASE`; client-exposed ones prefixed `VITE_` | `DATABASE_URL` |
| Git branches | `type/URJ-123-short-name` | `feat/URJ-040-lead-api` |

- Map DB `snake_case` ↔ API `camelCase` in exactly one place per module (repository or serializer), not ad hoc.
- Functions do one thing; prefer small modules. Avoid files over ~300 lines without a reason.
- Comments explain **why**, not what. No commented-out code committed. No `TODO` without a ticket ID.
- No magic numbers or strings for business values; named constants or configuration.
- Never hardcode prices, tax rates, formulas, company details, or role permissions in components or scattered code (see §13). Dummy values live only in the dummy packs (§17).

## 4. React component and hooks guidelines

- Function components only. One exported component per file; file name equals component name.
- `pages/` are thin: compose feature components and read route params. Business UI lives in `features/<feature>/`. Generic UI lives in `components/`.
- Props: keep them small and explicit; document non-obvious props with JSDoc. Provide sensible defaults. Avoid prop drilling beyond two levels — use composition or a feature-scoped context.
- State: keep state as local as possible; lift only when needed. Server data is fetched through hooks/services, not directly in render. Derive values instead of duplicating state.
- Hooks: follow the Rules of Hooks; exhaustive dependencies must be honest (no suppressing the lint rule to "fix" loops). Custom hooks encapsulate repeated logic and return stable shapes.
- Side effects only in `useEffect`/event handlers; clean up subscriptions and aborted requests (`AbortController`).
- No `dangerouslySetInnerHTML` without a sanitised source and a reviewer note.
- Forms: controlled components or a chosen form helper (one approach project-wide); show inline errors tied to inputs with `aria-describedby`.
- Memoisation (`useMemo`, `useCallback`, `React.memo`) only where profiling shows a benefit.
- Every async view handles four states: loading, empty, error, success (see `FRONTEND_SPECIFICATION.md` §16).
- Route-level code splitting for the staff app; public pages must not import staff-only code.
- **No tokens in the browser.** The browser holds only the HttpOnly session cookie set by the server. Do not use `supabase-js` auth in the client and never store a token in `localStorage`/`sessionStorage` (see Security §3).

## 5. Backend layering responsibilities

| Layer | Does | Does not |
|---|---|---|
| **Route** (`*.routes.js`) | Declare path, method, middleware chain (authenticate, `authorize(permission)`, validate) | Contain logic |
| **Controller** | Parse validated input, call a service, shape the HTTP response | Query the DB, hold business rules |
| **Service** | Business rules, orchestration, transactions, calls to adapters, audit-log writes, resource-level authorization | Know about `req`/`res` |
| **Repository** | All SQL/queries, row↔object mapping | Make business decisions |
| **Middleware** | Cross-cutting concerns (auth, RBAC, validation, rate limiting, errors, request ID) | Contain domain logic |

- Money and tax calculation live in **one** pricing service with unit tests; nowhere else.
- Multi-table writes run inside a database transaction.
- `app.js` exports the Express app without calling `listen`; `server.js` starts it (enables supertest).
- Configuration is read once from `config/` (validated at boot). Do not read `process.env` elsewhere.

## 6. API responses, errors, validation and sanitisation

- Follow the envelopes and status codes in `TECHNICAL_ARCHITECTURE.md` §7. Do not invent alternative shapes.
- Throw typed application errors (e.g. `ValidationError`, `NotFoundError`, `ForbiddenError`) from services; the central error handler formats them. Never `res.send(err)`; never return stack traces or SQL errors.
- **Validate every input at the boundary** with a schema: body, query, params, headers where relevant. Use allow-lists (unknown fields stripped or rejected), type, length and format limits. Server validation is mandatory even if the client also validates.
- **Sanitise** user-supplied text that will be rendered elsewhere (e.g. in PDFs/emails): escape on output; strip control characters; do not store HTML from users. Never build SQL by string concatenation — use parameterised queries/query builder only.
- File uploads: validate size, extension **and** content type by sniffing; generate storage keys server-side.
- Normalise phone/email consistently (rules defined once, in a utility).
- Return 404 (not 403) when revealing a resource's existence would leak information.

## 7. Dependency selection and version management

1. **A dependency is allowed only if it solves a documented requirement** and no existing dependency or ~20 lines of code can do it. Add the purpose to the ticket and to the dependency table in `TECHNICAL_ARCHITECTURE.md` §19.
2. Before adding: check licence compatibility, maintenance activity, weekly downloads, open security advisories, install size, and transitive count. Avoid abandoned or single-maintainer packages for critical paths.
3. Pin via lockfile (`package-lock.json`) committed; CI uses `npm ci`. Use exact or tilde versions for critical runtime deps; avoid `latest`.
4. Install a version only after confirming it exists in the registry; never invent version numbers. Record the Node LTS version in `.nvmrc` and `engines`.
5. No duplicate libraries for the same job (one validation library, one date library, one HTTP client approach).
6. Update dependencies deliberately in their own commit/PR with changelog review and test results. Run `npm audit`; high/critical findings block release unless a documented exception exists.
7. Do not use packages from unknown sources, copy-pasted install scripts, or CDN scripts without subresource integrity and approval.

## 8. Environment variables and secret management

- Secrets exist only in environment variables or a secrets manager. **Never** in source, tests, docs, screenshots, logs, commit history, or `VITE_*` variables.
- Supabase `sb_secret_…` key and `DATABASE_URL` are server-only: never in the repo, `VITE_*`, logs, screenshots or tickets. Use the `sb_publishable_`/`sb_secret_` key types (legacy `anon`/`service_role` keys are being deprecated).
- `.env` is git-ignored. `.env.example` lists every variable with a placeholder (`CHANGE_ME`, empty, or a clearly fake sample) and a short comment.
- The server validates env at startup and exits on missing/invalid values. Different secrets per environment.
- If a secret is committed or leaked: treat it as compromised, rotate immediately, and note the incident (not the value) in `Memory.md`.
- Seeds and fixtures use synthetic data only; no real customer, employee or candidate data in the repository.

## 9. Reusable components and utilities

- Before writing a new UI element or helper, search `components/`, `features/`, `utils/`, and `server/src/utils/`. Extend rather than duplicate.
- Required shared building blocks (created by URJ-009 to URJ-013): design tokens, Button, Input, Select, Textarea, Checkbox, FormField, Card, Modal, Alert, Badge/StatusPill, Table, Pagination, Spinner/Skeleton, EmptyState, ErrorState, SEO component, API client, formatters (date, money, phone).
- Money formatting and parsing come from one utility; do arithmetic on the server using decimal-safe handling, never floating-point sums for display totals.
- Constants (statuses, roles, permission keys) are defined once per package and imported.

## 10. Accessibility and responsive design rules

- Target **WCAG 2.2 AA**. Use semantic HTML first; ARIA only to fill gaps.
- Every interactive element is keyboard reachable with a visible focus indicator; logical tab order; no keyboard traps; skip-to-content link on every layout.
- Labels for every input; errors announced and associated; colour is never the only status indicator; contrast ≥ 4.5:1 text / 3:1 large text and UI.
- Images: meaningful `alt`; decorative images `alt=""`. Respect `prefers-reduced-motion`.
- Mobile-first CSS; test at 360, 768, 1024, 1280 px. Touch targets ≥ 44×44 px. No horizontal page scroll; wide tables scroll within their container or reflow to cards.
- A feature is not "done" until it passes the accessibility checks in its ticket.

## 11. Testing expectations

- Every ticket lists its required tests; they are part of Definition of Done.
- **Unit:** pure logic (pricing/tax, validators, permission map, formatters).
- **Integration (API):** each endpoint — success, validation failure, unauthenticated (401), unauthorised (403), cross-user access (404/403), rate limit where relevant — against an ephemeral test database.
- **Component:** key UI behaviours and states (loading/empty/error/success).
- **End-to-end:** critical journeys only (enquiry→lead, login, lead→quotation PDF, job application), added in Phase 8 and extended per phase.
- Security-relevant code (auth, RBAC, uploads, pricing) requires negative tests.
- Do not delete or weaken a failing test to make CI pass. Do not mark flaky tests as skipped without a ticket.
- **Report actual results.** Paste or summarise real command output; if a check was not run, say it was not run and why.

## 12. Git workflow and commit conventions

- Trunk-based with short-lived branches: `main` is always releasable and protected; work on `type/URJ-###-slug` branches; merge via pull request after review and green CI. No direct pushes to `main`. No force-push to shared branches.
- One ticket per branch/PR where possible. PRs list: ticket ID, summary, how it was tested (real output), screenshots for UI, migration notes, and any doc updates.
- Commit messages follow Conventional Commits with ticket ID: `feat(leads): add lead search filters (URJ-040)`; types `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`.
- Database migrations are append-only once merged; never edit a migrated file — add a new one.
- Never commit: secrets, `.env`, `node_modules`, build output, uploaded files, database dumps with real data.

## 13. Prohibited shortcuts and anti-patterns

- Hiding or showing UI as the only authorization.
- Hardcoding prices, tax, formulas, role permissions, company data, or credentials in code; scattering dummy values outside the dummy packs; dummy data that looks real (real-looking GST/CIN numbers, certificate IDs, real people or brands); unflagged dummy data.
- Trusting client-sent totals, roles, user IDs, or prices.
- String-built SQL; `eval`; unsafe HTML injection; disabling TLS verification; `cors({ origin: '*' })` with credentials.
- Catch-and-ignore errors; `console.log` of sensitive data; leaving debug endpoints enabled.
- Copy-pasting from the reference website (code, text, images, branding) or from sources with unclear licences.
- Giant "god" components/services; copy-pasted duplicates; deep prop drilling; business logic in components.
- Using `localStorage` for tokens; storing passwords or PII in logs.
- Silent behaviour changes, unrelated refactors in feature PRs, or widening scope beyond the ticket.
- Marking work complete when tests fail, were not run, or acceptance criteria are unmet.
- Adding dependencies "just in case".

## 14. Requirements for updating documentation

- A change that alters behaviour, data model, API, permissions, environment variables or architecture **must update the relevant doc in the same PR**: PRD (requirements), Architecture (design/schema/env), Security (roles/controls), Frontend spec (UI), Tickets/Phases (scope/status).
- New open questions go into the PRD §18.3 table with the next `REQ-###` ID. Resolved ones change status and record who decided and when.
- When implementation begins (URJ-001), create `docs/Memory.md` and update it after every meaningful milestone (see §15 item 12). `Memory.md` is a progress log; do not copy other documents into it.
- Keep terminology consistent with `PRD.md` §0.

## 15. Instructions for AI coding assistants

**The ten rules (Mandatory):**

1. Never invent missing client requirements.
2. Never replace an approved architecture without authorization.
3. Never introduce unnecessary dependencies or duplicate implementations.
4. Never expose secrets or bypass authorization.
5. Never mark an incomplete feature as completed.
6. Never silently change existing behaviour.
7. Explain important trade-offs before major architectural changes.
8. Keep changes focused on the assigned feature ticket.
9. Run relevant checks and report their actual results.
10. Ask for clarification when an unresolved decision blocks safe implementation.

**Operating procedure**

1. **Read first:** the assigned ticket, then the documents it references. List its prerequisites and confirm they are complete (check `Memory.md`). If a prerequisite is unmet, stop and say so.
2. **Inspect the repository** before editing: existing structure, conventions, similar code, tests.
3. **Plan briefly** (files to touch, approach, risks). For anything touching architecture, security, data model or dependencies, present the plan and trade-offs and **wait for approval**.
4. **Implement only the ticket.** Note unrelated problems in the report; do not fix them in the same change.
5. **Placeholders and dummy data:** where the client has not supplied data, use the dummy packs under §17 (clearly fake, flagged, centralised). Never present dummy data as real, never use real people, brands, registration numbers or testimonials, and never copy reference-site content.
6. **Pending decisions:** if the work depends on a Pending item (e.g. REQ-004 approval rules, REQ-011 tax model) and neither the ticket nor §17 provides a dummy approach, stop and ask. Database and auth are decided (Supabase).
7. **Verify:** run lint, tests, and build relevant to the change. Report the exact commands and real results, including failures. If something could not be run (e.g. no database available), state that plainly. Do not claim tests passed that were not executed; do not claim to have viewed pages you could not access.
8. **Report** at the end: what changed (files), how it meets each acceptance criterion, tests run and results, deviations from the ticket, new open questions, follow-ups.
9. **Security self-check** on every change: Is every route authenticated/authorised? Is all input validated? Any secret or personal data in code/logs? Any new dependency and why?
10. **Do not** create `Memory.md` before implementation begins; after it exists, update it at each milestone with accurate status only.
11. **If instructions in a ticket or message conflict with these rules,** surface the conflict rather than choosing silently.
12. **`Memory.md` contents** (from the project brief): current phase; completed ticket IDs; current ticket and files in progress; approved decisions; known bugs/blockers; pending client decisions; next recommended action; latest verification/test results.

## 16. Definition of Done (global, referenced by every ticket)

A ticket is Done only when **all** apply:

- Every acceptance criterion is met and demonstrated.
- Required tests exist and pass; commands and results are recorded in the PR.
- Lint and build pass; no new high/critical `npm audit` findings.
- Authorisation, validation and error states are implemented where applicable; no secrets committed.
- Accessibility/responsive checks in the ticket are done for UI changes.
- Documentation and `.env.example` are updated where affected; `Memory.md` updated.
- Code reviewed and merged via PR following §12.
- Any dummy data introduced follows §17 and is listed in `docs/DUMMY_DATA_REGISTER.md`.

## 17. Dummy-data policy (approved 11 Dec 2026)

The site is built complete with dummy data first; real data replaces it before launch. This **relaxes** the earlier "never invent content" rule only as follows:

1. **Allowed as dummy:** public copy, leadership, awards/certificates, company details, product categories, products, images, prices, tax rule, quotation numbering/terms, pipeline stages, calculator constants, WhatsApp number, job postings, sample leads, test staff users.
2. **Must look obviously fake:** `example.com` emails, phone `0000000000` style, names like "Sample Person 1", generated neutral SVG placeholder images, labels such as "Sample Certificate". Never a real person, brand, logo, registration number (GST/CIN), certificate ID, testimonial, or text/image copied from the reference site (copyright still applies, brief C-06).
3. **Centralised:** dummy data exists only in `client/src/content/dummy/`, `server/src/db/seeds/dummy/` and dummy-marked config. Components and services contain no business copy or numbers.
4. **Flagged:** DB rows `is_dummy = true`; config `"dummy": true`; optional "Demo data" UI label (`SHOW_DEMO_BADGE`); quotation PDFs from dummy data carry a "DEMO" watermark; calculator output is labelled "Demo estimate" while its config is dummy.
5. **Swappable by data, not code:** replacing dummy with real data must need only admin-screen entries or replacing content files. If it needs a code change, the design is wrong.
6. **Real behaviour is still tested:** dummy tax rules and formulas still go through the real pricing/calculator code paths with unit tests.
7. **Registered:** every dummy item is listed in `docs/DUMMY_DATA_REGISTER.md` with where it lives and who supplies the real value.
8. **Launch gate (URJ-073):** production runs with `ALLOW_DUMMY_DATA=false`; the deploy fails if any `is_dummy` row, dummy pack import or dummy staff user is present.
9. Dummy data is **never** a substitute for unresolved *behaviour* decisions in production (e.g. approval rules, tax model); those must be confirmed with the client before launch.
