# Feature Tickets

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 06 of 07 · `docs/FEATURE_TICKETS.md`
**Status:** Draft v0.2 (11 Dec 2026) — tickets derive from `PRD.md`; Supabase stack and dummy-data build approved (PRD §19). **Dummy-data rule:** where a ticket says content or a rule is "supplied", "confirmed" or "signed off", the build uses the dummy pack (Rules §17) and the real value is required before launch (URJ-073). Tickets still say when a Pending decision truly blocks work.

---

## 1. How to use this document

- One ticket = one coding prompt = one branch/PR (`Rules.md` §12). Do tickets in dependency order.
- **Priority:** **P0** required for the agreed MVP or necessary security foundation · **P1** important, can follow the foundation · **P2** enhancement or later phase.
- **Effort** is a range in _developer-days for one developer_ (excludes review waiting time and client response time). Tickets flagged **⚠ uncertain** depend on unresolved requirements and their range may change materially. No calendar dates are promised because team availability is unknown.
- Common test and quality requirements are defined once below and apply to every ticket in addition to its own list.
- Phase mapping: see `Phases.md`. Milestone → Phase: M1→1 · M2→0 and 2 · M3→2 · M4→3 · M5→4 · M6→5 · M7→6 · M8→6 · M9→7 · M10→7 · M11→8.

### Global Definition of Done (from `Rules.md` §16)

Acceptance criteria met and demonstrated · required tests written and passing with real results recorded · lint/build pass · no secrets committed · validation/authorisation/error states implemented where applicable · accessibility and responsive checks done for UI · docs and `.env.example` updated · `Memory.md` updated · reviewed and merged via PR.

### Ticket template

`ID — Name` · Priority · Milestone/Phase · Effort · Description · Business purpose · Prerequisites · Files/modules · Implementation requirements · Acceptance criteria · Required tests · Definition of Done (global + ticket-specific).

---

## Milestone 1 — Project setup and tooling (Phase 1)

### URJ-001 — Repository bootstrap and `Memory.md`

- **Implementation status (21 Dec 2026):** Complete. Root tooling and documentation are present; `.gitignore`, `.env.example`, `.nvmrc`, `README.md`, and `docs/Memory.md` meet the ticket acceptance criteria. Ignore patterns for env files, dependencies, build output, logs, uploads, dumps and private keys were rechecked, and no real secret findings were found in the repository secret-pattern scan recorded in `docs/Memory.md`.
- **Priority:** P0 · **Milestone/Phase:** M1 / 1 · **Effort:** 0.5–1 day
- **Description:** Initialise the repository structure, root tooling files and project memory log.
- **Business purpose:** Gives every later ticket a consistent, safe starting point.
- **Prerequisites:** Documents 01–07 approved; first implementation ticket approved by the client/owner.
- **Files/modules:** `.gitignore`, `.env.example` (placeholders only), `README.md`, `.nvmrc`, `.editorconfig`, `docs/Memory.md`, empty `client/`, `server/` folders.
- **Implementation requirements:** `.gitignore` excludes env files, `node_modules`, builds, uploads, logs, DB dumps. `README.md` explains purpose, prerequisites, how to run (filled as tickets land), link to `docs/`. `.env.example` lists variables from Architecture §15 with placeholders. Create `Memory.md` with the fields required by the brief (current phase, completed tickets, current ticket/files, approved decisions, known bugs/blockers, pending client decisions, next action, latest verification results). Pin Node LTS version in `.nvmrc`.
- **Acceptance criteria:** Fresh clone shows documented structure; no secret-like values in `.env.example`; `Memory.md` exists and records URJ-001 as complete; branch protection/PR template notes documented.
- **Required tests:** Manual check that `git status` ignores `.env` and `node_modules`; secret-pattern scan of repository shows none.
- **Definition of Done:** Global + `Memory.md` accurately reflects state.

### URJ-002 — Client scaffold (Vite + React + Tailwind + lint/format)

- **Implementation status (21 Dec 2026):** Complete. The React/Vite/Tailwind client scaffold exists; client tests pass 24/24, lint passes, and the production build passes.
- **Priority:** P0 · **Milestone/Phase:** M1 / 1 · **Effort:** 1–2 days
- **Description:** Create the `client/` app with Vite, React (JavaScript), Tailwind CSS, ESLint, Prettier.
- **Business purpose:** Establish the approved frontend foundation.
- **Prerequisites:** URJ-001.
- **Files/modules:** `client/package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/styles/`, `eslint` and `prettier` config.
- **Implementation requirements:** Pin versions via lockfile (verify versions exist in the registry before adding). Configure dev proxy to the API base URL via env. Tailwind configured with content paths. Add `lint`, `format`, `build`, `dev`, `preview` scripts. Placeholder app renders a neutral "URJAVYA POWER" shell page. No TypeScript.
- **Acceptance criteria:** `npm run dev`, `lint`, `build` succeed; placeholder page renders; no unused starter assets or demo branding.
- **Required tests:** Run and record `npm ci`, `npm run lint`, `npm run build` outputs.
- **Definition of Done:** Global + dependency purposes recorded in Architecture §19.

### URJ-003 — Server scaffold (Express app, config, health, error handling)

- **Implementation status (21 Dec 2026):** Complete. The Express app/server split, validated config, health/readiness routes, standard error handling and request middleware are implemented. Server tests pass 94/94, lint passes, and the syntax build check passes. Earlier runtime evidence is recorded in `docs/Memory.md`.
- **Priority:** P0 · **Milestone/Phase:** M1 / 1 · **Effort:** 1–2 days
- **Description:** Create `server/` with `app.js`/`server.js` split, validated config, request ID, logging, health endpoints, central error handler, standard response helpers.
- **Business purpose:** Establish the approved backend foundation and API conventions.
- **Prerequisites:** URJ-001.
- **Files/modules:** `server/package.json`, `src/app.js`, `src/server.js`, `src/config/`, `src/middleware/(requestId, errorHandler, notFound)`, `src/routes/index.js`, `src/utils/(logger, errors)`.
- **Implementation requirements:** ES modules. Env validation fails fast. `GET /api/v1/health` and `/ready` (DB check stubbed until URJ-021). JSON body limit. Error envelope per Architecture §7; 404 handler; graceful shutdown. No database code yet.
- **Acceptance criteria:** Server starts with valid env and refuses to start without required env; `/health` returns success envelope; unknown route returns standard 404 envelope; thrown errors never leak stack traces in production mode.
- **Required tests:** Integration tests for health, 404, error handler (including production-mode redaction), config validation unit tests.
- **Definition of Done:** Global.

### URJ-004 — Test tooling for client and server

- **Implementation status (16 Dec 2026):** Complete and merged to `main` in PR #2. Client uses Vitest/React Testing Library; server uses Node's built-in test runner with Supertest, separated unit/integration folders, and coverage reporting. All 28 server tests pass.
- **Priority:** P0 · **Milestone/Phase:** M1 / 1 · **Effort:** 1 day
- **Description:** Configure Vitest + React Testing Library (client), a test runner + supertest (server), coverage reporting, and an example test in each.
- **Business purpose:** Makes "required tests" enforceable for all tickets.
- **Prerequisites:** URJ-002, URJ-003.
- **Files/modules:** test config files, `client/src/**/__tests__/`, `server/tests/`.
- **Implementation requirements:** `npm test` in each package; separate unit/integration folders on the server; test env variables isolated.
- **Acceptance criteria:** Both suites run green locally; failing test fails the command.
- **Required tests:** One sample component test; one sample API test.
- **Definition of Done:** Global.

### URJ-005 — Continuous integration pipeline

- **Implementation status (16 Dec 2026):** Complete and merged to `main` in PR #3. Client/server frozen installs, lint, formatting, tests, builds, audits, Gitleaks, and post-merge CI pass. The active `main` ruleset requires PRs and `verify` plus `secret scan`, with no bypass actors and force-push/deletion blocked. Acceptance demonstrated in PR #4: the intentional server test failed `verify`, `secret scan` passed, and GitHub disabled merging. PR #4 was closed without merging and its temporary branch deleted.
- **Priority:** P1 · **Milestone/Phase:** M1 / 1 · **Effort:** 0.5–1.5 days · **⚠ uncertain** (depends on Git host, REQ-016)
- **Description:** CI runs install (frozen lockfile), lint, tests, build for both packages and a dependency audit on every PR.
- **Business purpose:** Prevent regressions and enforce rules automatically.
- **Prerequisites:** URJ-004; repository host chosen.
- **Files/modules:** `.github/workflows/ci.yml` (or equivalent for the chosen host).
- **Implementation requirements:** Cache dependencies; run on PR and `main`; fail on lint/test/build errors; audit step reports and fails on high/critical per policy; secret scanning step.
- **Acceptance criteria:** Met. Green PR #3 and post-merge `main` runs pass. Deliberately failing PR #4 was blocked by the required check. Evidence: [PR #3](https://github.com/DevelopWithAnuj/Corporate-Website-and-Internal-Business-System/pull/3), [PR #4](https://github.com/DevelopWithAnuj/Corporate-Website-and-Internal-Business-System/pull/4), [failure workflow run](https://github.com/DevelopWithAnuj/Corporate-Website-and-Internal-Business-System/actions/runs/49726308119).
- **Required tests:** Demonstrate one failing and one passing run.
- **Definition of Done:** Global.

---

## Milestone 2 — Requirements validation and UI foundation (Phases 0 and 2)

### URJ-006 — Client discovery and blocker resolution

- **Implementation status (16 Dec 2026):** Owner clarified there is no company affiliation with the reference company; the stated similarity is solar-panel design and work. The client questionnaire is prepared in `docs/CLIENT_DISCOVERY_QUESTIONNAIRE.md` and `docs/CLIENT_DISCOVERY_QUESTIONNAIRE.pdf`. Permission to use reference-site material and the remaining required decisions await client confirmation; this ticket is not Done.
- **Priority:** P0 · **Milestone/Phase:** M2 / 0 · **Effort:** 2–4 days of effort spread over client availability · **⚠ uncertain**
- **Description:** Run discovery sessions to resolve PRD open questions; record answers in the PRD with who decided and when. Not a build blocker (dummy data is used meanwhile, Rules §17); all answers are required before launch.
- **Business purpose:** Avoid building on assumptions.
- **Prerequisites:** None.
- **Files/modules:** `docs/PRD.md` §18.3; decision notes.
- **Implementation requirements:** Cover at minimum REQ-002 to REQ-006, REQ-011, REQ-012, REQ-015, REQ-016, REQ-017, REQ-021, REQ-031, REQ-032 (REQ-001 is already resolved: Supabase). Produce a decision list marking each item Confirmed/Rejected/Still pending. Update affected docs.
- **Acceptance criteria:** Each blocking question has a status and owner; blockers for the next phase are resolved or explicitly deferred with client agreement.
- **Required tests:** Document review checklist (no contradictions across docs).
- **Definition of Done:** Global (docs-only) + client acknowledgement recorded.

### URJ-007 — Brand and content intake

- **Priority:** P0 · **Milestone/Phase:** M2 / 0 · **Effort:** 1–2 days (client-dependent) · **⚠ uncertain**
- **Description:** Collect and catalogue brand assets and public content: logo files, colours, fonts, company details, leadership, awards/certificates with permissions, product data, photography.
- **Business purpose:** Public pages need real, authorised content.
- **Prerequisites:** None.
- **Files/modules:** intake checklist in `docs/`, `client/src/assets/LICENSES.md` once assets exist.
- **Implementation requirements:** Record owner and licence/permission per asset; flag anything unverifiable; no content copied from the reference site.
- **Acceptance criteria:** Checklist shows received / missing for each REQ-008, 009, 010 item.
- **Required tests:** None beyond review.
- **Definition of Done:** Global (docs-only).

### URJ-008 — Complete reference audit with authorised material

- **Priority:** P1 · **Milestone/Phase:** M2 / 0 · **Effort:** 1–2 days · **⚠ uncertain**
- **Description:** Extend `PRD.md` Appendix A using authorised screenshots/access (CRM, remaining pages, mobile views, calculator/WhatsApp behaviour if any).
- **Business purpose:** Replace unverified items with evidence.
- **Prerequisites:** REQ-030 answered (client provides material).
- **Files/modules:** `docs/PRD.md` Appendix A, `docs/FRONTEND_SPECIFICATION.md` §2.
- **Implementation requirements:** Record only what was actually observed, with evidence references; keep "unverified" labels where applicable; do not use credentials not explicitly authorised.
- **Acceptance criteria:** Appendix lists each newly inspected page/feature with evidence.
- **Required tests:** Review.
- **Definition of Done:** Global (docs-only).

### URJ-009 — Design tokens and Tailwind theme

- **Implementation status (19 Dec 2026):** Implemented locally using Tailwind CSS v4's CSS-first theme mapping, with a development-only token showcase, self-hosted SIL OFL font subsets, and automated WCAG contrast tests. The recorded text pairs meet 4.5:1 and control-border pairs meet 3:1; see Frontend Spec §4. Ticket acceptance checks are verified locally; global review/merge remains pending.
- **Priority:** P0 · **Milestone/Phase:** M2 / 2 · **Effort:** 1–1.5 days
- **Description:** Implement colour, typography, spacing and radius tokens as CSS variables mapped into Tailwind; self-host fonts.
- **Business purpose:** Consistent branding and easy rebrand when assets arrive.
- **Prerequisites:** URJ-002; brand assets if available (else provisional tokens per Frontend Spec §4).
- **Files/modules:** `client/src/styles/tokens.css`, `client/src/styles/index.css`, `client/public/fonts/`, `client/src/dev/TokenShowcase.jsx`, `client/src/App.jsx`.
- **Implementation requirements:** No raw hex in components; measure contrast of token pairs and adjust; fonts `font-display: swap`; dark mode not required.
- **Acceptance criteria:** Token showcase renders; recorded contrast results meet AA for text pairs; changing a token updates the showcase.
- **Required tests:** Contrast check results recorded; build passes.
- **Definition of Done:** Global.

### URJ-010 — Base UI component library

- **Implementation status (20 Dec 2026):** Implemented locally with Button, Input, Textarea, Select, Checkbox, FormField, Card, Badge/StatusPill, Alert/Toast, Modal, Spinner, Skeleton, EmptyState, ErrorState, Table/Pagination primitives and a development component showcase. Component interaction, ARIA, modal focus/Escape, pagination and axe showcase checks pass locally; global review/merge remains pending.
- **Priority:** P0 · **Milestone/Phase:** M2 / 2 · **Effort:** 3–5 days
- **Description:** Build Button, Input, Textarea, Select, Checkbox, FormField, Card, Badge/StatusPill, Alert/Toast, Modal, Spinner, Skeleton, EmptyState, ErrorState, Table/Pagination primitives.
- **Business purpose:** Reuse and accessibility across public and staff UIs.
- **Prerequisites:** URJ-009, URJ-004.
- **Files/modules:** `client/src/components/*`.
- **Implementation requirements:** Accessible by default (labels, focus, ARIA patterns); all states; documented props via JSDoc; no feature-specific logic.
- **Acceptance criteria:** Each component has keyboard-accessible behaviour; showcase page lists variants; axe checks show no violations on the showcase.
- **Required tests:** Component tests for interaction/ARIA; automated axe run recorded (with note that it is not full compliance proof).
- **Definition of Done:** Global.

### URJ-011 — Public layout: header, mobile navigation, footer

- **Implementation status (20 Dec 2026):** Implemented locally with `PublicLayout`, skip link, responsive header, data-driven Products disclosure, full-height mobile drawer, scroll locking, Escape/focus restoration, configured-only contact/social/footer values and supplied favicon/logo usage. Browser checks at 360/768/1024/1280 and component/axe tests pass locally; the full-name wordmark is `URJAVYA POWER PRIVATE LIMITED`. Global review/merge remains pending.
- **Priority:** P0 · **Milestone/Phase:** M2 / 2 · **Effort:** 2–3 days
- **Description:** Implement `PublicLayout` with skip link, responsive header/menu, Products dropdown (data-driven placeholder until API exists), footer.
- **Business purpose:** Navigation backbone of the public site.
- **Prerequisites:** URJ-010.
- **Files/modules:** `client/src/layouts/PublicLayout.jsx`, header/footer components, nav config.
- **Implementation requirements:** Follow Frontend Spec §6; company details rendered from a config file with `TBD` placeholders until REQ-009; no invented info; WhatsApp button hidden unless number configured.
- **Acceptance criteria:** Keyboard-only navigation works; mobile menu traps focus and closes with Esc; usable at 360 px; footer shows only configured values.
- **Required tests:** Component tests for menu open/close/focus; responsive manual checks recorded.
- **Definition of Done:** Global.

### URJ-012 — Routing, error boundary, 404 and SEO component

- **Priority:** P0 · **Milestone/Phase:** M2 / 2 · **Effort:** 1–2 days
- **Description:** Route table, lazy-loaded route groups, global error boundary, 404 page, `SEO` head component, focus/title handling on route changes.
- **Business purpose:** Reliable navigation and page metadata.
- **Prerequisites:** URJ-011.
- **Files/modules:** `client/src/routes.jsx`, `components/SEO.jsx`, `pages/NotFound.jsx`, error boundary.
- **Implementation requirements:** Record the SEO rendering decision from Architecture §6.2 (approved option) before building prerender hooks; `noindex` for staff/auth routes.
- **Acceptance criteria:** Unknown path shows 404; thrown render error shows fallback UI; each page sets unique title; focus moves appropriately after navigation.
- **Required tests:** Router tests, error boundary test.
- **Definition of Done:** Global + decision recorded.

### URJ-013 — API client and request-state utilities

- **Implementation status (21 Dec 2026):** Implemented locally with `apiClient`, typed API errors, same-origin credentials, CSRF header, abort support and `useAsync`. Unit tests cover success, envelope errors, network failures and the no-browser-Supabase-package rule.
- **Priority:** P0 · **Milestone/Phase:** M2 / 2 · **Effort:** 1–2 days
- **Description:** Central `apiClient` (base URL, JSON, error normalisation, abort support), `useApi`/`useAsync` hooks for loading/error/data, formatters (date, money, phone).
- **Business purpose:** One consistent way to call the backend.
- **Prerequisites:** URJ-003 (envelope), URJ-010.
- **Files/modules:** `client/src/services/apiClient.js`, `hooks/useAsync.js`, `utils/format.js`.
- **Implementation requirements:** Same-origin calls with `credentials: 'include'` and the CSRF header; no tokens in browser storage; 401 handling hook added in URJ-028; errors expose `code`, `message`, `requestId`.
- **Acceptance criteria:** Calls against the health endpoint work; error envelope converts to a typed error; aborted requests do not set state.
- **Required tests:** Unit tests with mocked fetch (success, error envelope, network failure, abort).
- **Definition of Done:** Global.

---

## Milestone 3 — Public website (Phase 2)

### URJ-014 — Home page

- **Priority:** P0 · **Milestone/Phase:** M3 / 2 · **Effort:** 2–3 days · **⚠ uncertain** (content-dependent)
- **Description:** Build Home per Frontend Spec §8 using client-supplied content/config; sections that depend on missing data render nothing or a clearly marked placeholder (dev only).
- **Business purpose:** First impression and primary conversion path.
- **Prerequisites:** URJ-011, URJ-012, URJ-071.
- **Files/modules:** `pages/Home.jsx`, `features/home/*`, content config.
- **Implementation requirements:** Content comes from the dummy pack (URJ-071); no real-looking claims, statistics or testimonials; CTAs link to Contact/Products; hero image optimised with dimensions set.
- **Acceptance criteria:** Renders responsive layout at 360/768/1280; all copy comes from the content pack (dummy now, real later); Lighthouse results recorded.
- **Required tests:** Render test; link tests; Lighthouse/axe results recorded (actual).
- **Definition of Done:** Global.

### URJ-015 — About page

- **Priority:** P0 · **Milestone/Phase:** M3 / 2 · **Effort:** 1–1.5 days · **⚠ uncertain**
- **Description:** About page per spec with client-supplied text.
- **Business purpose:** Explain who the company is.
- **Prerequisites:** URJ-011, URJ-071.
- **Files/modules:** `pages/About.jsx`, content config.
- **Implementation requirements:** Dummy text from the content pack; original wording only (no reference-site text).
- **Acceptance criteria:** Page matches spec; semantic headings; responsive.
- **Required tests:** Render + a11y checks.
- **Definition of Done:** Global.

### URJ-016 — Leadership page

- **Priority:** P1 · **Milestone/Phase:** M3 / 2 · **Effort:** 1–1.5 days · **⚠ uncertain**
- **Description:** Data-driven profile grid for client-confirmed leaders.
- **Business purpose:** Credibility.
- **Prerequisites:** URJ-011, URJ-071.
- **Files/modules:** `pages/Leadership.jsx`, `features/leadership/*`, content config (JSON).
- **Implementation requirements:** Dummy people (clearly fake names, generic avatar) from the content pack; alt text required; handles zero/one/many entries.
- **Acceptance criteria:** Renders supplied entries; empty config hides the page link and shows a safe empty page.
- **Required tests:** Render tests with 0/1/many items.
- **Definition of Done:** Global.

### URJ-017 — Awards & Certificates page

- **Priority:** P1 · **Milestone/Phase:** M3 / 2 · **Effort:** 1.5–2 days · **⚠ uncertain**
- **Description:** Gallery/list with accessible lightbox for verified awards/certificates.
- **Business purpose:** Trust signals.
- **Prerequisites:** URJ-011, URJ-071.
- **Files/modules:** `pages/AwardsCertificates.jsx`, `features/awards/*`, content config.
- **Implementation requirements:** Dummy certificates (generated placeholder images titled "Sample Certificate"); lightbox keyboard accessible; images optimised; PDFs linked only if public.
- **Acceptance criteria:** Items open in lightbox, Esc closes, focus returns; empty state safe.
- **Required tests:** Component tests for lightbox focus behaviour.
- **Definition of Done:** Global.

### URJ-018 — Contact page (UI and validation, no submission yet)

- **Priority:** P0 · **Milestone/Phase:** M3 / 2 · **Effort:** 1.5–2 days
- **Description:** Contact layout, form UI with client-side validation, contact details block, map link; submit handler is wired in URJ-038.
- **Business purpose:** Primary enquiry channel.
- **Prerequisites:** URJ-010, URJ-011.
- **Files/modules:** `pages/Contact.jsx`, `features/enquiry/EnquiryForm.jsx`, `features/enquiry/schemas.js`.
- **Implementation requirements:** Fields per Frontend Spec §10; honeypot; consent checkbox; error summary; no third-party embeds by default; `submissionId` generation.
- **Acceptance criteria:** Invalid input shows accessible errors; valid input calls a pluggable `onSubmit`; form usable by keyboard and screen reader; works at 360 px.
- **Required tests:** Component tests for validation and accessibility attributes.
- **Definition of Done:** Global.

### URJ-019 — Accessibility and SEO pass for public pages

- **Priority:** P1 · **Milestone/Phase:** M3 / 2 · **Effort:** 1.5–2.5 days
- **Description:** Audit and fix a11y/SEO on all public pages; add sitemap/robots generation; apply the approved rendering strategy for metadata.
- **Business purpose:** Meet NFR-02/04.
- **Prerequisites:** URJ-014 to URJ-018 (those that exist).
- **Files/modules:** public pages, `public/robots.txt`, sitemap script, SEO config.
- **Implementation requirements:** Axe + manual keyboard/screen-reader checks; unique titles/descriptions; canonical tags; Organization JSON-LD only with verified data.
- **Acceptance criteria:** No critical/serious axe violations; checklist of manual checks completed and recorded; sitemap lists only public routes.
- **Required tests:** Automated axe run; recorded Lighthouse (Accessibility, SEO) results — actual numbers.
- **Definition of Done:** Global.

### URJ-071 — Dummy content pack (frontend)

- **Priority:** P0 · **Milestone/Phase:** M3 / 2 · **Effort:** 2–3 days
- **Description:** Create the clearly fake, swappable content for all public pages and placeholder images.
- **Business purpose:** Lets the whole public site be built and reviewed before real content exists.
- **Prerequisites:** URJ-009, URJ-010.
- **Files/modules:** `client/src/content/dummy/*` (company, about, leadership, awards, home, legal), generated SVG placeholders, `DummyBadge` component, `docs/DUMMY_DATA_REGISTER.md`.
- **Implementation requirements:** Follow Rules §17: `example.com` emails, `0000000000` phones, "Sample Person n", "Sample Certificate", own SVG placeholders, no reference-site text/images, no real-looking registration numbers; one content API used by pages (so real content replaces dummy by editing files); `dummy: true` flags; optional "Demo data" label via `VITE_SHOW_DEMO_BADGE`.
- **Acceptance criteria:** Every public page renders fully from the pack; no page contains business copy outside `content/`; the register lists each item; a script lists every content file still marked dummy.
- **Required tests:** Unit test that every content file declares `dummy`; component test for the badge toggle.
- **Definition of Done:** Global + register updated.

---

## Milestone 4 — Database and authentication (Phase 3)

### URJ-020 — Supabase project setup, hardening and decision record

- **Implementation status (23 Dec 2026):** Supabase Auth settings verified `disable_signup: true` after the owner disabled public sign-ups. All seven checked-in Prisma migrations are applied to the confirmed development Supabase database, including request-scoped RLS and revocation of `PUBLIC`, `anon`, and `authenticated` table grants; production migration status is unverified. Remaining Data API, Auth SMTP, redirect allow-list, security evidence, ownership and environment checks are pending.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 1.5–2.5 days · **⚠ uncertain** (project ownership, plan, region: REQ-031)
- **Description:** Create the development Supabase project, apply the Security §21.1 configuration, and record the stack decision (Supabase DB + Auth, Prisma) in the architecture doc.
- **Business purpose:** Safe, reproducible foundation for data and authentication.
- **Prerequisites:** URJ-003; owner creates/grants the Supabase project (REQ-031).
- **Files/modules:** `docs/TECHNICAL_ARCHITECTURE.md` §8/§11 note, `.env.example`, README setup, `server/src/config/supabase.js`.
- **Implementation requirements:** Disable public sign-ups; disable the Data API; RLS enabled on every table with no permissive policies; use `sb_publishable_`/`sb_secret_` keys; secret key and `DATABASE_URL` only in server env; custom SMTP configured for the environment (a dev inbox is fine); exact redirect URL allow-list; separate dev/staging/prod projects; document least-privilege DB roles (app vs migration). Confirm in the dashboard/docs the items marked "to verify" in Security §21.
- **Acceptance criteria:** A new developer can connect locally from the README; an attempted call with the publishable key cannot read or write any table; a sign-up request directly against Supabase Auth is refused; keys are not present in the repo or client bundle.
- **Required tests:** Recorded manual checks for the three criteria above (real outputs); a script/test that fails if `SUPABASE_SECRET_KEY` appears in the client build.
- **Definition of Done:** Global + Security §21.1 checklist ticked with evidence.

### URJ-021 — Database access layer and base migrations

- **Implementation status (23 Dec 2026):** Prisma runtime role is guarded at startup and must be `app_role` with neither superuser nor `BYPASSRLS`; Prisma CLI uses separate privileged `MIGRATION_DATABASE_URL` credentials. All seven migrations are applied to the confirmed development database; Prisma reported no pending migrations and an empty schema diff. The two customer migrations add the customer role, email verification, customer project tracking, and scoped RLS. Production migration status is unverified. `AsyncLocalStorage` propagates trusted login/session/invite/user scope into transaction-local PostgreSQL settings. A live rollback-only probe verified own-row isolation and denial without context. Direct DB connections had intermittent `P1001` errors; API startup and readiness now pass through the Supavisor session pooler. Full live login/session/invite policy probes remain unverified.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 2–3 days
- **Description:** Connection pooling to Supabase Postgres, migration tooling, readiness check, base tables: `profiles`, `sessions`, `audit_logs`, `files`.
- **Business purpose:** Persistence foundation for auth and later modules.
- **Prerequisites:** URJ-003, URJ-020.
- **Files/modules:** `server/prisma/schema.prisma`, `server/prisma/migrations/*`, `server/src/db/db.js`, `/ready` update.
- **Implementation requirements:** Schema per Architecture §10 (no password or refresh-token tables: Supabase owns credentials); constraints and indexes; RLS enabled with no permissive policies on every table; audit table insert-only for the app role; scheduled cleanup of expired sessions; test DB lifecycle and transaction helpers; migrations applied by a privileged role.
- **Acceptance criteria:** Migrations apply forward cleanly on an empty database and are repeatable; `/ready` reports DB status; every table has RLS on; rollback notes exist.
- **Required tests:** Integration tests running migrations on an ephemeral/test database; constraint tests (unique email, role check); test that the app role cannot update/delete audit rows.
- **Definition of Done:** Global.

### URJ-022 — Security middleware baseline

- **Implementation status (19 Dec 2026):** Helmet security headers, exact-origin CORS, fail-closed Origin/Referer plus custom-header CSRF checks, configurable trusted-proxy hops, request rate limiting, body-size handling, and Zod validation middleware are implemented on the URJ-022 branch. Integration tests cover headers, CORS allow/deny, CSRF, rate limiting, validation, and database readiness.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 1–2 days
- **Description:** Helmet headers, CORS allow-list, rate-limiting framework, body-size limits, request validation middleware.
- **Business purpose:** Secure-by-default API.
- **Prerequisites:** URJ-003.
- **Files/modules:** `server/src/middleware/(security, cors, rateLimit, validate).js`, config.
- **Implementation requirements:** Per Security §8–10 and the CSRF rules in §12 (Origin/Referer check that fails closed, plus a custom header); trust-proxy setting configurable; validation middleware returns standard error envelope; production CORS rejects unknown origins.
- **Acceptance criteria:** Response headers present; disallowed origin blocked; oversized body returns 413; repeated requests hit 429.
- **Required tests:** Integration tests for headers, CORS allow/deny, size and rate limits, validation errors.
- **Definition of Done:** Global.

### URJ-023 — Authentication API (Supabase verification + Express sessions)

- **Implementation status (23 Dec 2026):** Core local implementation includes Supabase credential verification, active-profile checks, Secure `__Host-` cookies, atomic 15-minute token rotation with 10-second parallel-request grace, persistent reuse detection/revocation, idle/absolute expiry, office-friendly account/IP progressive delays (owner-approved), and redacted auth audit writes. The selected Super Admin's profile and confirmed Auth user are reconciled to the same ID. A failed-login audit exposed Prisma `RETURNING` being blocked by the admin-only audit SELECT policy; the service now uses a parameterized non-returning INSERT. Server tests and the rollback-only live audit write pass. Live login, `/auth/me`, session/logout and RLS acceptance remain pending. This ticket is not Done.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 3–4 days
- **Description:** Login, logout, `GET /auth/me`, per-device sessions with rotation, reuse detection, idle and absolute expiry, throttling.
- **Business purpose:** Secure staff access with immediate revocation and no token in the browser.
- **Prerequisites:** URJ-021, URJ-022, URJ-020.
- **Files/modules:** `server/src/modules/auth/*`, `services/auth/session.js`, `services/auth/supabaseAuth.js`.
- **Implementation requirements:** Follow Architecture §11 and Security §3. Verify credentials with Supabase Auth server-side; never return Supabase tokens to the browser; require an active `profiles` row; cookie `__Host-sid` (`HttpOnly; Secure; SameSite=Strict; Path=/`, no `Domain`), only SHA-256 stored; rotation via atomic `UPDATE … RETURNING` with a ~10 s grace; absolute lifetime never extended and idle timeout from config; generic login errors with equal work for unknown emails; progressive throttle per account and IP (sized for a shared office IP); audit login success/failure and session reuse; redact query strings in logs.
- **Acceptance criteria:** Valid login sets the cookie and returns the profile only; wrong password and unknown email are indistinguishable; user without an active profile or a disabled user cannot get or keep a session; reuse of a rotated cookie outside the grace window revokes that session; session dies at idle and absolute limits; logout revokes.
- **Required tests:** Integration and unit tests for every criterion, plus a parallel-rotation test, expiry boundaries, and "Supabase user without profile".
- **Definition of Done:** Global + Security §20.1 and §21.3 checks passed.

### URJ-024 — RBAC middleware and permission map

- **Implementation status (19 Dec 2026):** Provisional server-side permission matrix, deny-by-default `authorize(permission)`, session authentication middleware, own/team/all query-scope helpers, and a route registry that rejects protected routes without a known permission are implemented locally. Tests cover every role/permission pair in the implemented matrix, route declaration failures, and 401/403/allowed access. The client roles matrix remains provisional (REQ-015); owner review and live database integration remain pending. Not Done.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 1.5–2.5 days · **⚠ uncertain** (matrix pending REQ-015)
- **Description:** Single permission map, `authorize(permission)` middleware, scope helpers (own/team/all), startup check that non-public routes declare permissions.
- **Business purpose:** Enforce access rules on the backend.
- **Prerequisites:** URJ-023; matrix approved or explicitly marked provisional by client.
- **Files/modules:** `server/src/modules/auth/permissions.js`, `middleware/authorize.js`, route registry check.
- **Implementation requirements:** Matches `SECURITY_AND_ACCESS.md` §4.2; deny by default; unit tests mirror the matrix.
- **Acceptance criteria:** Every role/permission combination in the matrix is tested; route without permission declaration fails the startup/test check.
- **Required tests:** Table-driven unit tests; integration tests for 401/403.
- **Definition of Done:** Global.

### URJ-025 — Audit log service

- **Implementation status (23 Dec 2026):** Redacted audit writes, keyed IP hashes, paginated/filterable audit reads, and an `audit:read`-protected endpoint for Super Admin/Administrator are implemented. Database grants remain append-only for `app_role`; request-scoped audit policy allows actor writes and admin reads. Login-scope writes now use parameterized non-returning SQL to avoid RLS `RETURNING` failures. The live audit write passed a rollback-only probe; full endpoint/read acceptance remains pending.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 1–1.5 days
- **Description:** `auditService.record()` with redaction, request ID, actor, entity; read endpoint for authorised roles.
- **Business purpose:** Traceability of sensitive actions.
- **Prerequisites:** URJ-021, URJ-024.
- **Files/modules:** `server/src/services/audit.js`, `modules/audit/*`.
- **Implementation requirements:** Redacts passwords/tokens/personal payloads per Security §17; failures to write audit for sensitive actions fail the action (or are escalated — decision recorded); pagination and filters on read.
- **Acceptance criteria:** Auth events and user changes create entries; entries cannot be updated/deleted via the app DB role; reads limited to permitted roles.
- **Required tests:** Unit redaction tests; integration tests for write/read/permissions.
- **Definition of Done:** Global.

### URJ-026 — Super Admin bootstrap script

- **Implementation status (23 Dec 2026):** One-time CLI bootstrap, 12-character minimum password validation, transactional advisory lock, duplicate-active-admin refusal with explicit override, Supabase-user/profile compensation, and required audit write implemented. A Prisma P2010 caused by selecting PostgreSQL `void` from the advisory lock was fixed across bootstrap and user-lifecycle queries; the live scalar-query check and server tests pass. Public sign-ups are disabled and the owner selected the initial identity (`anujprajapati48031@gmail.com`, `Developer`). The confirmed Auth user and active `super_admin` profile now have matching IDs. Do not rerun bootstrap. Live login, `/auth/me`, and an active session remain to be recorded. Not Done until live acceptance passes.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 0.5–1 day
- **Description:** One-time CLI script that creates the first Super Admin (Supabase user via admin API plus the `profiles` row).
- **Business purpose:** Safe initial access without default credentials.
- **Prerequisites:** URJ-023.
- **Files/modules:** `server/scripts/create-super-admin.js`, README section.
- **Implementation requirements:** Refuses to run if a Super Admin exists (unless an explicit flag); takes credentials from prompt/env; enforces the password policy; compensates if the second step fails; no credentials printed or logged; used for production (dev uses dummy users).
- **Acceptance criteria:** Exactly one active Super Admin is created and can sign in; a second run is rejected; an audit entry exists.
- **Required tests:** Integration test of the script logic, including partial-failure compensation.
- **Definition of Done:** Global.

### URJ-027 — User management API (invites, roles, disable)

- **Implementation status (19 Dec 2026):** Local API/service work provides user invite/list/profile update/role change/disable, invite resend and acceptance, Admin/Super Admin role restrictions, last-active-Super-Admin protection, session revocation, redacted audit events, and administrator-generated Supabase recovery links. Invite tokens are stored hashed and delivered in the URL fragment; the owner selected a one-hour lifetime (D-12). Unit/API tests cover role denial, invite expiry/reuse, audit failure compensation, and disabling pending invites. This is not Done: email delivery/custom SMTP, frontend acceptance/reset pages, complete role-by-endpoint integration coverage, and live Supabase/Postgres verification remain pending.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 2.5–3.5 days
- **Description:** Invite, list, update, disable users; role assignment rules; admin-initiated recovery.
- **Business purpose:** Staff onboarding and offboarding without public sign-up.
- **Prerequisites:** URJ-024, URJ-025, URJ-023.
- **Files/modules:** `server/src/modules/users/*`, `/auth/accept-invite`.
- **Implementation requirements:** Create the Supabase user through the admin API and the `profiles` row as one service with compensation/reconcile; one-time invite link with the approved one-hour expiry; link users by UUID, never by email; privilege-escalation rules (Security §6); cannot disable the last Super Admin; disabling sets `is_active=false`, bans the Supabase user and revokes all sessions (including revoking an unaccepted invite); all changes audited; role never read from `user_metadata`. Until custom SMTP is configured, the API returns the one-time invite/recovery URL to the authorized caller; distribute it only through a trusted channel.
- **Acceptance criteria:** Matrix rules enforced via the API; Administrator cannot create or modify a Super Admin; invite works once and expires; disabled user loses access immediately.
- **Required tests:** Integration tests per role for each endpoint including escalation attempts, invite reuse/expiry, and failure between the two creation steps.
- **Definition of Done:** Global + security checklist.

### URJ-028 — Frontend authentication (login, session, route guards)

- **Implementation status (21 Dec 2026):** Implemented locally with login, `/auth/me` session bootstrap, logout, accept-invite, forgot/reset pages, `RequireAuth`, permission guards and no browser Supabase package. Live login/reset behavior still requires a reachable Supabase/Postgres environment.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 2–3 days
- **Description:** Login page, `AuthProvider` (state from `GET /auth/me`), `RequireAuth`/`RequirePermission`, accept-invite, change-password, logout, session-expired handling.
- **Business purpose:** Usable and safe staff sign-in.
- **Prerequisites:** URJ-013, URJ-023.
- **Files/modules:** `features/auth/*`, `routes.jsx`, `services/apiClient.js`.
- **Implementation requirements:** No Supabase library and no token in the browser; calls go to the same-origin `/api`; send the CSRF header; on 401 redirect to login and keep the intended route; generic error messages; guards documented as UX-only.
- **Acceptance criteria:** Login/logout works; a revoked or expired session returns the user to login; protected routes are inaccessible when signed out; nothing sensitive in web storage (checked in dev tools).
- **Required tests:** Component tests for guards and error states; mocked-API flow tests; a test that fails if the client imports a Supabase package.
- **Definition of Done:** Global.

### URJ-029 — Staff dashboard shell and user management UI

- **Implementation status (21 Dec 2026):** Implemented locally with a responsive role-aware staff layout, dashboard shell and user list/invite/disable flows against the existing user API. Live end-to-end CRUD remains dependent on a reachable database/Supabase environment.
- **Priority:** P0 · **Milestone/Phase:** M4 / 3 · **Effort:** 3–4 days
- **Description:** `StaffLayout` (sidebar, top bar, role-aware nav), placeholder dashboard, user list/create/edit/disable screens.
- **Business purpose:** Operable admin area.
- **Prerequisites:** URJ-027, URJ-028.
- **Files/modules:** `layouts/StaffLayout.jsx`, `features/users/*`, `pages/app/*`.
- **Implementation requirements:** Navigation items limited by permissions; forms follow component rules; confirmation dialogs for destructive actions; responsive drawer sidebar.
- **Acceptance criteria:** Each role sees only permitted nav entries; user CRUD works end to end against the real API; 403 states handled gracefully.
- **Required tests:** Component tests per role for nav; API-mocked flow tests; manual end-to-end check recorded.
- **Definition of Done:** Global.

### URJ-030 — Password reset and account recovery

- **Implementation status (21 Dec 2026):** Implemented locally with enumeration-safe forgot/reset endpoints, Supabase recovery-link generation, reset-session revocation and audit writes. Mailtrap sandbox SMTP configuration is present, `npm run verify:smtp` passes, and invite/recovery emails use Nodemailer. Unit/integration coverage passes 100/100; live email delivery and recovery-link execution remain pending reachable Supabase configuration.
- **Priority:** P1 · **Milestone/Phase:** M4 / 3 · **Effort:** 1.5–2.5 days · **⚠ uncertain** (custom SMTP, REQ-017)
- **Description:** Forgot/reset flow using Supabase's reset email; the new password is set through Express so sessions are revoked.
- **Business purpose:** Self-service recovery without exposing passwords.
- **Prerequisites:** URJ-023, URJ-028; SMTP configured (a dev inbox is enough while dummy).
- **Files/modules:** `modules/auth/reset.*`, `features/auth/ForgotPassword.jsx`, `ResetPassword.jsx`.
- **Implementation requirements:** Identical response whether or not the account exists, sent in the background; per-IP and per-email cooldown; exact redirect URL to our page; completing a reset revokes all sessions and writes an audit entry; links are single-use.
- **Acceptance criteria:** Reset works once; expired/used link fails; old sessions die; no user enumeration.
- **Required tests:** Integration tests for expiry, reuse, enumeration parity, cooldown, session revocation.
- **Definition of Done:** Global + security checklist.

---

## Milestone 5 — Product catalogue and enquiries (Phase 4)

### URJ-031 — Product and category schema with staff API

- **Priority:** P0 · **Milestone/Phase:** M5 / 4 · **Effort:** 2–3 days · **⚠ uncertain** (REQ-007, REQ-014)
- **Description:** Migrations and staff CRUD API for `product_categories`, `products`, `product_images` (metadata).
- **Business purpose:** Manage the catalogue without code changes.
- **Prerequisites:** URJ-024, URJ-025, URJ-021.
- **Files/modules:** `db/migrations/*`, `server/src/modules/products/*`.
- **Implementation requirements:** Schema per Architecture §10; unique slugs; soft delete; `list_price` and `price_visible` handled per REQ-014 (default hidden); price changes audited; JSONB `specifications` validated by schema; dummy categories and products come only from the dummy seed pack (URJ-072) and carry `is_dummy = true`.
- **Acceptance criteria:** Authorised roles can create/edit/deactivate; others receive 403; slugs unique; audit entries written for price changes.
- **Required tests:** Integration tests for CRUD, permissions, slug uniqueness, validation, price audit.
- **Definition of Done:** Global.

### URJ-032 — Public catalogue read API

- **Priority:** P0 · **Milestone/Phase:** M5 / 4 · **Effort:** 1–1.5 days
- **Description:** Public `GET /product-categories`, `GET /products`, `GET /products/:slug` returning only active, public-safe fields.
- **Business purpose:** Feed the public site.
- **Prerequisites:** URJ-031.
- **Files/modules:** `modules/products/public.routes.js`, serializers.
- **Implementation requirements:** Never return inactive items or hidden prices; pagination caps; cache headers; rate limit.
- **Acceptance criteria:** Inactive/deleted products never appear; prices appear only if `price_visible`.
- **Required tests:** Integration tests for visibility rules, pagination, 404s.
- **Definition of Done:** Global.

### URJ-033 — Public product listing and detail pages

- **Priority:** P0 · **Milestone/Phase:** M5 / 4 · **Effort:** 3–4 days
- **Description:** Category grid, product list, product detail with specs and "Request a quote" action; wire Products dropdown to real categories.
- **Business purpose:** Let visitors discover offerings and start an enquiry.
- **Prerequisites:** URJ-032, URJ-011, URJ-013, URJ-072.
- **Files/modules:** `pages/Products*.jsx`, `features/products/*`.
- **Implementation requirements:** Spec §9; loading/empty/error states; image lazy-loading with dimensions; breadcrumbs; JSON-LD only with verified fields; no invented data when catalogue is empty.
- **Acceptance criteria:** Works with 0, 1 and many products/categories; unknown slug shows 404; mobile layout verified; quote button carries product reference.
- **Required tests:** Component tests for states; routing tests.
- **Definition of Done:** Global.

### URJ-034 — Staff product management UI

- **Priority:** P1 · **Milestone/Phase:** M5 / 4 · **Effort:** 3–4 days
- **Description:** Category and product list/editor screens including specification editor and image management.
- **Business purpose:** Staff-maintained catalogue.
- **Prerequisites:** URJ-031, URJ-029, URJ-035.
- **Files/modules:** `features/staffProducts/*`, `pages/app/Products*.jsx`.
- **Implementation requirements:** Permission-aware; warns on unusual price/discount ratios; alt text required for images; unsaved-changes guard.
- **Acceptance criteria:** CRUD works end to end; validation errors surfaced inline.
- **Required tests:** Component tests; recorded manual run-through.
- **Definition of Done:** Global.

### URJ-035 — File storage service and product image upload

- **Priority:** P1 · **Milestone/Phase:** M5 / 4 · **Effort:** 2–3 days · **⚠ uncertain** (storage provider)
- **Description:** Storage adapter (local + approved production driver), upload pipeline with content sniffing, public/private visibility, product image endpoints.
- **Business purpose:** Safe handling of files, reused by Careers.
- **Prerequisites:** URJ-021; provider decision.
- **Files/modules:** `server/src/services/storage/*`, `modules/files/*`.
- **Implementation requirements:** Security §13 controls; random keys; size/type allow-lists; private files only via authorised endpoints; cleanup of orphans.
- **Acceptance criteria:** Disallowed types rejected even when renamed; private file URL not directly reachable; deletion removes object and metadata.
- **Required tests:** Integration tests including polyglot/wrong-extension/oversize/path-traversal cases.
- **Definition of Done:** Global + security checklist.

### URJ-036 — Customers, leads and lead activities schema

- **Priority:** P0 · **Milestone/Phase:** M5 / 4 · **Effort:** 1.5–2 days · **⚠ uncertain** (REQ-021 status values)
- **Description:** Migrations and repositories for `customers`, `leads`, `lead_activities`; configurable lead-status list.
- **Business purpose:** Lead capture needs somewhere to land; CRM builds on it.
- **Prerequisites:** URJ-021; REQ-003 (assumed "build new") and REQ-021 are provisional: dummy pipeline stages and sources are used until answered.
- **Files/modules:** migrations, `modules/leads/*.repository.js`, status configuration.
- **Implementation requirements:** Schema per Architecture §10; statuses in configuration/table not hardcoded in UI; indexes; `submission_id` unique for dedupe; no seeded business data except structural config approved by client.
- **Acceptance criteria:** Migrations apply cleanly; repositories support create/read/update with scoping parameters.
- **Required tests:** Repository integration tests; constraint tests.
- **Definition of Done:** Global.

### URJ-037 — Public enquiry API (creates Lead)

- **Priority:** P0 · **Milestone/Phase:** M5 / 4 · **Effort:** 1.5–2 days
- **Description:** `POST /enquiries` validates and creates a Lead with source/product reference, consent timestamp and activity entry.
- **Business purpose:** Capture every website enquiry reliably and safely.
- **Prerequisites:** URJ-036, URJ-022.
- **Files/modules:** `modules/enquiries/*`.
- **Implementation requirements:** Strict schema; honeypot and timing checks; rate limit; `submissionId` idempotency; hash IP; sanitise text; generic success response; no staff data in response.
- **Acceptance criteria:** Valid post → 201 and Lead exists with source; duplicate `submissionId` returns same success without duplicate; abusive volume returns 429; invalid payload returns field errors.
- **Required tests:** Integration tests for success, validation, honeypot, duplicate, rate limit, injection strings.
- **Definition of Done:** Global + security checklist.

### URJ-038 — Wire Contact and product enquiry forms

- **Priority:** P0 · **Milestone/Phase:** M5 / 4 · **Effort:** 1–1.5 days
- **Description:** Connect `EnquiryForm` to the API; success/error/rate-limit states; product prefill.
- **Business purpose:** Complete the visitor-to-lead path.
- **Prerequisites:** URJ-018, URJ-037, URJ-033.
- **Files/modules:** `features/enquiry/*`, pages.
- **Implementation requirements:** Disable submit while pending; announce results to assistive tech; clear form on success; preserve input on error.
- **Acceptance criteria:** Submitting creates a Lead visible via API; all error branches produce friendly messages.
- **Required tests:** Component tests with mocked API; one recorded manual end-to-end test.
- **Definition of Done:** Global.

### URJ-039 — Enquiry email notification

- **Priority:** P2 · **Milestone/Phase:** M5 / 4 · **Effort:** 1–1.5 days · **⚠ uncertain** (REQ-017)
- **Description:** Notify a configured inbox/role when a new lead arrives.
- **Business purpose:** Faster first response.
- **Prerequisites:** URJ-037, URJ-030 (mail adapter).
- **Files/modules:** `services/mail.js`, enquiry service hook.
- **Implementation requirements:** Failure to send must not fail the enquiry; escape all user text; recipient configured by env/config.
- **Acceptance criteria:** Email dispatched via adapter (dev transport logs); enquiry still succeeds if mail fails.
- **Required tests:** Unit tests with mocked transport including failure path.
- **Definition of Done:** Global.

### URJ-072 — Dummy database seed framework and catalogue seeds

- **Priority:** P0 · **Milestone/Phase:** M5 / 4 · **Effort:** 1.5–2.5 days
- **Description:** A `seed:dummy` command with one seeder file per module, the `is_dummy` convention, and the first seeders: 10 working product categories (following the reference range), dummy products with generated placeholder images, fake prices.
- **Business purpose:** Gives every later phase realistic data to build and test with.
- **Prerequisites:** URJ-021, URJ-031.
- **Files/modules:** `server/src/db/seeds/dummy/*`, `server/scripts/seed-dummy.js`, `docs/DUMMY_DATA_REGISTER.md`.
- **Implementation requirements:** Refuses to run when `ALLOW_DUMMY_DATA` is not `true` or `NODE_ENV=production`; idempotent; every row `is_dummy = true`; names/prices obviously fake; later module tickets (036, 048, 062) add their own seeder file (sample leads dev-only, one dummy tax rule, dummy jobs); includes a `purge:dummy` command that removes only flagged rows.
- **Acceptance criteria:** Running the seed twice leaves the same data; production refuses; `purge:dummy` removes seeded rows without touching real rows.
- **Required tests:** Integration tests for idempotency, production refusal and purge isolation.
- **Definition of Done:** Global + register updated.

---

## Milestone 6 — CRM (Phase 5)

### URJ-040 — Lead management API (list, search, filter, update, assign)

- **Priority:** P0 · **Milestone/Phase:** M6 / 5 · **Effort:** 3–4 days
- **Description:** Staff endpoints for leads with scoped visibility (own/team/all), search/filter/sort/pagination, manual create, update, assign/reassign, soft delete.
- **Business purpose:** Core of the CRM.
- **Prerequisites:** URJ-036, URJ-024, URJ-025.
- **Files/modules:** `modules/leads/*`.
- **Implementation requirements:** Scope enforced in queries; allow-listed filters/sorts; mass-assignment protection; assignment creates activity + audit; 404 for out-of-scope IDs.
- **Acceptance criteria:** Matrix behaviour verified per role; Sales Executive cannot read/modify others' leads by ID; filters/pagination correct.
- **Required tests:** Integration tests per role, IDOR attempts, injection strings, pagination bounds.
- **Definition of Done:** Global + security checklist.

### URJ-041 — Lead list UI

- **Priority:** P0 · **Milestone/Phase:** M6 / 5 · **Effort:** 3–4 days
- **Description:** Lead table with search, filters, sort, pagination, status pills, mobile card layout, URL-synced filters.
- **Business purpose:** Daily working view for sales staff.
- **Prerequisites:** URJ-040, URJ-029, URJ-010.
- **Files/modules:** `features/leads/LeadList*`, `pages/app/Leads.jsx`.
- **Implementation requirements:** Spec §11; debounced search; skeleton/empty/error states; status labels from configuration.
- **Acceptance criteria:** Works at 360 px and desktop; keyboard accessible; filters shareable via URL.
- **Required tests:** Component tests for filters/states; a11y check recorded.
- **Definition of Done:** Global.

### URJ-042 — Lead detail and activity timeline

- **Priority:** P0 · **Milestone/Phase:** M6 / 5 · **Effort:** 3 days
- **Description:** Lead detail page with contact/source info, timeline, add-activity form (note/call/follow-up), edit fields.
- **Business purpose:** Record every interaction.
- **Prerequisites:** URJ-040, URJ-041.
- **Files/modules:** `features/leads/LeadDetail*`, activity API in `modules/leads`.
- **Implementation requirements:** Activities immutable after creation except follow-up completion; authorship and timestamps server-set; optimistic UI only where safe.
- **Acceptance criteria:** Added activities appear in chronological order; unauthorised users see 403/404 states.
- **Required tests:** API integration tests for activities; component tests for timeline/form.
- **Definition of Done:** Global.

### URJ-043 — Lead status workflow and assignment rules

- **Priority:** P0 · **Milestone/Phase:** M6 / 5 · **Effort:** 1.5–2.5 days · **⚠ uncertain** (REQ-021)
- **Description:** Enforce allowed status transitions from configuration; require reason when marking lost; assignment UI for permitted roles.
- **Business purpose:** Consistent pipeline.
- **Prerequisites:** URJ-040; dummy stage list until REQ-021 is confirmed.
- **Files/modules:** `modules/leads/workflow.js`, UI controls.
- **Implementation requirements:** Transition table stored in config/DB; invalid transitions rejected with 422; every change logged to timeline and audit.
- **Acceptance criteria:** Only defined transitions succeed; lost requires reason (if so configured).
- **Required tests:** Table-driven unit tests; API tests.
- **Definition of Done:** Global.

### URJ-044 — Customer records and lead conversion

- **Priority:** P1 · **Milestone/Phase:** M6 / 5 · **Effort:** 2–3 days
- **Description:** Customer list/detail and "Convert to customer" action linking leads and quotations.
- **Business purpose:** Maintain a master record per customer.
- **Prerequisites:** URJ-040.
- **Files/modules:** `modules/customers/*`, `features/customers/*`.
- **Implementation requirements:** Duplicate detection prompts (phone/email); scoped visibility; transactional conversion.
- **Acceptance criteria:** Conversion creates/links a customer and logs activity; duplicates flagged.
- **Required tests:** Integration tests for conversion and scoping.
- **Definition of Done:** Global.

### URJ-045 — Follow-ups and reminders

- **Priority:** P1 · **Milestone/Phase:** M6 / 5 · **Effort:** 2 days
- **Description:** Follow-up dates on activities, "due/overdue" lists, dashboard widget.
- **Business purpose:** Prevent forgotten leads.
- **Prerequisites:** URJ-042.
- **Files/modules:** leads module, dashboard widget.
- **Implementation requirements:** Time zone handling documented; overdue indicator with text+icon; email reminders out of scope (P2 later).
- **Acceptance criteria:** Due items listed per user scope; completing a follow-up updates lists.
- **Required tests:** API and component tests including time boundary cases.
- **Definition of Done:** Global.

### URJ-046 — CRM dashboard metrics

- **Priority:** P1 · **Milestone/Phase:** M6 / 5 · **Effort:** 2–3 days · **⚠ uncertain** (metrics to confirm)
- **Description:** Aggregated counts by status/source/owner scoped by role.
- **Business purpose:** Pipeline visibility.
- **Prerequisites:** URJ-040; metric list agreed.
- **Files/modules:** `modules/dashboard/*`, dashboard UI.
- **Implementation requirements:** Aggregation queries indexed; scope respected; no hidden global counts for scoped roles.
- **Acceptance criteria:** Numbers match direct DB counts in tests; scoped users see only their scope.
- **Required tests:** Integration tests against seeded synthetic data.
- **Definition of Done:** Global.

### URJ-047 — Lead CSV export

- **Priority:** P2 · **Milestone/Phase:** M6 / 5 · **Effort:** 1–1.5 days
- **Description:** Permissioned, audited export of the filtered lead list.
- **Business purpose:** Reporting needs.
- **Prerequisites:** URJ-040.
- **Files/modules:** leads module.
- **Implementation requirements:** Streamed; neutralise spreadsheet formula injection (prefix risky leading characters); audit entry; row cap.
- **Acceptance criteria:** Only permitted roles can export; output safe for spreadsheets.
- **Required tests:** Unit tests for formula-injection neutralisation; permission tests.
- **Definition of Done:** Global.

---

## Milestone 7 — Quotation management (Phase 6)

### URJ-048 — Quotation schema and numbering

- **Priority:** P0 · **Milestone/Phase:** M7 / 6 · **Effort:** 1.5–2.5 days · **⚠ uncertain** (REQ-011, REQ-012)
- **Description:** Migrations for `quotations`, `quotation_items`, `tax_rules` (empty), and transactional numbering.
- **Business purpose:** Reliable quotation records.
- **Prerequisites:** URJ-036, URJ-031; dummy numbering format and dummy tax rule until REQ-011/012 are answered.
- **Files/modules:** migrations, `modules/quotations/*.repository.js`.
- **Implementation requirements:** Exact decimal types; numbering format from configuration (dummy format such as `DUMMY-0001` until REQ-012); no gaps/duplicates under concurrency; one clearly fake tax rule flagged `is_dummy` so totals can be exercised; no tax value hardcoded.
- **Acceptance criteria:** Concurrent creation yields unique sequential numbers; constraints enforced.
- **Required tests:** Concurrency integration test; constraint tests.
- **Definition of Done:** Global.

### URJ-049 — Quotation draft API (create, edit, line items)

- **Priority:** P0 · **Milestone/Phase:** M7 / 6 · **Effort:** 3–4 days
- **Description:** Create/edit draft quotations with line items from catalogue or free text; item snapshots; status transitions up to "draft"/"sent" subject to approval rules.
- **Business purpose:** Core quotation capability.
- **Prerequisites:** URJ-048, URJ-050 (can be developed together in order 050 → 049), URJ-024.
- **Files/modules:** `modules/quotations/*`.
- **Implementation requirements:** Scoped visibility; client totals ignored; snapshot item name/price/tax rate; issued quotations immutable; revision creation; audited.
- **Acceptance criteria:** Created quotation totals equal server calculation; catalogue price change does not alter existing quotation; edit of issued quotation rejected.
- **Required tests:** Integration tests for scoping, immutability, snapshots, tampered totals, audit.
- **Definition of Done:** Global + security checklist.

### URJ-050 — Server-side totals and tax-rule configuration

- **Priority:** P0 · **Milestone/Phase:** M7 / 6 · **Effort:** 2–3 days · **⚠ uncertain** (REQ-011)
- **Description:** Pricing service computing line totals, discounts, taxes, grand total with documented rounding; admin-managed `tax_rules`.
- **Business purpose:** Correct, auditable money calculations without hardcoded tax.
- **Prerequisites:** URJ-048; dummy tax model until REQ-011 (tax, inclusive/exclusive, rounding, currency) is answered.
- **Files/modules:** `server/src/services/pricing.js`, `modules/taxRules/*`.
- **Implementation requirements:** Decimal-safe arithmetic (integers of minor units or a decimal library — choice documented); rules from DB/config only; pure functions; version stamp `calculation_version`.
- **Acceptance criteria:** Table of worked examples reproduces exactly (dummy examples now, client-approved examples before launch); no tax values in code.
- **Required tests:** Extensive unit tests using client-approved examples, rounding edge cases, zero/negative/large values.
- **Definition of Done:** Global + client sign-off of examples recorded.

### URJ-051 — Quotation editor UI

- **Priority:** P0 · **Milestone/Phase:** M7 / 6 · **Effort:** 4–6 days
- **Description:** Editor per Frontend Spec §12 with line-item grid, product picker, server-refreshed totals, role/status-aware actions.
- **Business purpose:** Efficient quote creation.
- **Prerequisites:** URJ-049, URJ-050, URJ-053 (for preview; may integrate after).
- **Files/modules:** `features/quotations/*`, `pages/app/Quotation*.jsx`.
- **Implementation requirements:** Keyboard-operable grid; unsaved-change guard; disabled actions explain reason; server totals win; read-only for issued quotations.
- **Acceptance criteria:** Can create, edit, save and reload a quotation with identical totals; permission-driven buttons correct per role.
- **Required tests:** Component tests for item add/remove/calculation refresh; a11y check; recorded manual test.
- **Definition of Done:** Global.

### URJ-052 — Quotation list and status UI

- **Priority:** P0 · **Milestone/Phase:** M7 / 6 · **Effort:** 2 days
- **Description:** Searchable/filterable list with status pills, totals, owners.
- **Business purpose:** Find and track quotations.
- **Prerequisites:** URJ-049.
- **Files/modules:** `features/quotations/QuotationList*`.
- **Implementation requirements:** Server-side pagination/filters; money via central formatter.
- **Acceptance criteria:** Scope respected per role; states handled.
- **Required tests:** Component tests.
- **Definition of Done:** Global.

### URJ-053 — Quotation PDF generation

- **Priority:** P0 · **Milestone/Phase:** M7 / 6 · **Effort:** 3–4 days · **⚠ uncertain** (layout REQ-028)
- **Description:** Server-generated PDF from stored data with branding, items, totals, terms; download endpoint and in-app preview.
- **Business purpose:** Professional deliverable to customers.
- **Prerequisites:** URJ-049; approved PDF approach (Architecture §13); sample layout until REQ-028 is answered.
- **Files/modules:** `services/pdf/quotation.js`, route `GET /quotations/:id/pdf`, preview component.
- **Implementation requirements:** Escape all text; fonts embedded with licences; deterministic output; permission-checked; download audited; large item lists paginate across pages; quotations built on dummy data show a "DEMO" watermark.
- **Acceptance criteria:** PDF totals match stored totals; long descriptions don't overflow; unauthorised users cannot fetch; non-Latin text renders if client requires (REQ-018).
- **Required tests:** Unit tests of layout helpers; integration test that PDF response is valid and permission-gated; manual visual review recorded.
- **Definition of Done:** Global.

### URJ-054 — Approval workflow and price-change controls

- **Priority:** P1 · **Milestone/Phase:** M7 / 6 · **Effort:** 3–4 days · **⚠ uncertain** (REQ-004)
- **Description:** Implement the client-approved approval flow, thresholds and approver rules.
- **Business purpose:** Control discounts and issued prices.
- **Prerequisites:** URJ-049; dummy approval rule (one approver role, one dummy threshold) until REQ-004 is confirmed in writing.
- **Files/modules:** `modules/quotations/workflow.js`, UI actions.
- **Implementation requirements:** Transition table enforced server-side; creator cannot approve own quote above threshold; changes after approval create a revision; full audit.
- **Acceptance criteria:** Behaviour matches the configured rules (dummy now, client rules before launch); unauthorised approvals impossible via API.
- **Required tests:** Table-driven transition tests; negative permission tests.
- **Definition of Done:** Global + client sign-off recorded.

### URJ-055 — Send quotation by email / shareable link

- **Priority:** P2 · **Milestone/Phase:** M7 / 6 · **Effort:** 2–3 days · **⚠ uncertain** (REQ-017)
- **Description:** Send the PDF to a customer email or via an expiring secure link; log in timeline.
- **Business purpose:** Faster delivery.
- **Prerequisites:** URJ-053, mail adapter.
- **Files/modules:** quotations module, mail service.
- **Implementation requirements:** Expiring unguessable links; audit; no PDF attachment of unapproved quotations when approval is required.
- **Acceptance criteria:** Email contains correct PDF; expired link denied.
- **Required tests:** Unit/integration with mocked mail.
- **Definition of Done:** Global.

---

## Milestone 8 — Calculator (Phase 6)

### URJ-056 — Calculator specification (demo now, signed-off before launch)

- **Priority:** P0 (the signed-off version gates launch) · **Milestone/Phase:** M8 / 6 · **Effort:** 1–2 days for the demo spec; client sign-off effort is separate · **⚠ uncertain**
- **Description:** Write a clearly labelled DEMO specification so the calculator can be built, then replace it with the client-signed specification (purpose, audience, inputs, units, formulas with sources, outputs, rounding, disclaimers, acceptance examples).
- **Business purpose:** Build the module now without inventing real engineering formulas; the real rules are a data/config swap.
- **Prerequisites:** None for the demo; REQ-002, REQ-025, REQ-026 for the real version.
- **Files/modules:** `docs/PRD.md` §5.5/§12, `docs/FRONTEND_SPECIFICATION.md` §12, `server/src/config/calculator.dummy.js`.
- **Implementation requirements:** Demo spec: input `monthlyBill` (number, currency); output `estimatedSize = monthlyBill ÷ DUMMY_DIVISOR` where the constant lives in the dummy config (obviously fake value) and every result is labelled "Demo estimate". Formulas and constants must be configuration, not code, so the real specification replaces them without code changes. Record the real sign-off requirements (sources, examples) in the PRD.
- **Acceptance criteria:** Demo spec and its worked examples exist; the register lists the calculator as dummy; the real-spec checklist is documented.
- **Required tests:** Review.
- **Definition of Done:** Global (docs plus config) + launch requirement recorded.

### URJ-057 — Calculator engine

- **Priority:** P1 · **Milestone/Phase:** M8 / 6 · **Effort:** 2–4 days · **⚠ uncertain**
- **Description:** Pure calculation module (server and/or shared) implementing exactly the signed-off formulas; constants in configuration.
- **Business purpose:** Correct results.
- **Prerequisites:** URJ-056.
- **Files/modules:** `server/src/services/calculator/*` (and client mirror only if spec requires offline use).
- **Implementation requirements:** No formulas beyond the specification; constants configurable; input validation with ranges; versioned.
- **Acceptance criteria:** All specification examples (demo now, signed-off later) reproduce expected outputs.
- **Required tests:** Unit tests from sign-off examples plus boundary cases.
- **Definition of Done:** Global.

### URJ-058 — Calculator UI

- **Priority:** P1 · **Milestone/Phase:** M8 / 6 · **Effort:** 2–4 days · **⚠ uncertain**
- **Description:** Calculator interface (public and/or staff per REQ-025) with assumptions and disclaimers.
- **Business purpose:** Deliver the Calculator module.
- **Prerequisites:** URJ-057, URJ-010.
- **Files/modules:** `features/calculator/*`, page(s).
- **Implementation requirements:** Accessible live results; units shown; validation; print-friendly result; visible "Demo estimate" label while the dummy config is active.
- **Acceptance criteria:** Matches spec; accessible; results identical to engine tests.
- **Required tests:** Component tests; a11y check.
- **Definition of Done:** Global.

### URJ-059 — Calculator result to lead/quotation handoff

- **Priority:** P2 · **Milestone/Phase:** M8 / 6 · **Effort:** 2–3 days · **⚠ uncertain**
- **Description:** Allow results to create a lead or seed a quotation draft.
- **Business purpose:** Reduce re-entry.
- **Prerequisites:** URJ-058, URJ-049, URJ-037.
- **Files/modules:** calculator + leads/quotations modules.
- **Implementation requirements:** Only data allowed by the spec is stored; consent for public use; source recorded `calculator`.
- **Acceptance criteria:** Handoff creates correct records with traceable source.
- **Required tests:** Integration tests.
- **Definition of Done:** Global.

---

## Milestone 9 — WhatsApp integration (Phase 7)

### URJ-060 — WhatsApp click-to-chat

- **Priority:** P1 · **Milestone/Phase:** M9 / 7 · **Effort:** 0.5–1 day
- **Description:** `WhatsAppButton` (floating and inline) opening `wa.me` with a prefilled message; hidden if no number configured.
- **Business purpose:** Low-friction contact channel.
- **Prerequisites:** URJ-011; dummy number (e.g. `910000000000`, deliberately invalid) until REQ-023 is answered.
- **Files/modules:** `components/WhatsAppButton.jsx`, public config, contact page.
- **Implementation requirements:** Number from `VITE_WHATSAPP_NUMBER` (digits only); URL-encode message; accessible label; does not overlap page content or cookie/consent UI; `rel="noopener noreferrer"`.
- **Acceptance criteria:** Link opens WhatsApp chat with prefilled text on mobile and desktop; absent when unconfigured.
- **Required tests:** Unit tests for URL builder (encoding, invalid numbers); component test for hidden state.
- **Definition of Done:** Global.

### URJ-061 — WhatsApp Business API integration

- **Priority:** P2 · **Milestone/Phase:** M9 / 7 · **Effort:** 5–10 days · **⚠ uncertain** (REQ-005)
- **Description:** Backend adapter and webhook for approved WhatsApp Business functionality (scope defined by client).
- **Business purpose:** Automated/logged conversations if required.
- **Prerequisites:** REQ-005 confirmed in writing; provider account; security review plan.
- **Files/modules:** `services/whatsapp/*`, `modules/whatsapp/*`.
- **Implementation requirements:** Credentials in env only; webhook signature verification; idempotent processing; consent and opt-out handling; message logging to lead timeline; template management out of scope unless specified.
- **Acceptance criteria:** Defined by the written scope; at minimum signature verification and replay protection proven.
- **Required tests:** Unit tests with signed/unsigned payloads; integration tests with mocked provider.
- **Definition of Done:** Global + security checklist.

---

## Milestone 10 — Careers management (Phase 7)

### URJ-062 — Jobs and applications schema with public jobs API

- **Priority:** P1 · **Milestone/Phase:** M10 / 7 · **Effort:** 2 days · **⚠ uncertain** (REQ-022)
- **Description:** Migrations and APIs for `jobs`, `applications`; public read of open jobs.
- **Business purpose:** Foundation for recruitment.
- **Prerequisites:** URJ-021, URJ-035, URJ-072 (seed framework; this ticket adds the jobs dummy seeder).
- **Files/modules:** migrations, `modules/jobs/*`, `modules/applications/*`.
- **Implementation requirements:** Schema per Architecture §10; public API returns only open jobs; application fields per REQ-022; retention fields per REQ-019.
- **Acceptance criteria:** Closed/draft jobs not public; constraints enforced.
- **Required tests:** Integration tests for visibility and constraints.
- **Definition of Done:** Global.

### URJ-063 — Careers page and application form with resume upload

- **Priority:** P1 · **Milestone/Phase:** M10 / 7 · **Effort:** 3–4 days
- **Description:** Public listing and application flow; secure upload; success state.
- **Business purpose:** Receive candidate applications.
- **Prerequisites:** URJ-062, URJ-035, URJ-018 (form patterns).
- **Files/modules:** `pages/Careers.jsx`, `features/careers/*`, `POST /applications` endpoint.
- **Implementation requirements:** Rate limit, honeypot, `submissionId`; resume validated by type/size/content, stored private; consent required; no gender or other discriminatory job wording from the reference; content per client/HR.
- **Acceptance criteria:** Valid application creates record + private file; invalid file rejected with clear message; public cannot retrieve resumes.
- **Required tests:** API tests for upload abuse cases; component tests for form states.
- **Definition of Done:** Global + security checklist.

### URJ-064 — HR screens: jobs and applications management

- **Priority:** P1 · **Milestone/Phase:** M10 / 7 · **Effort:** 3–4 days
- **Description:** Staff UI/API to manage jobs and review applications, change status, add notes, download resumes securely.
- **Business purpose:** Efficient recruitment handling.
- **Prerequisites:** URJ-062, URJ-029.
- **Files/modules:** `features/hr/*`, `modules/applications/*`.
- **Implementation requirements:** HR/Super Admin only (per matrix); resume downloads audited; internal notes private; retention action available per REQ-019.
- **Acceptance criteria:** Role restrictions verified; status changes audited; resume access denied to other roles.
- **Required tests:** Permission integration tests; component tests.
- **Definition of Done:** Global + security checklist.

---

## Milestone 11 — Testing, security and deployment (Phase 8)

### URJ-065 — End-to-end tests for critical journeys

- **Priority:** P1 · **Milestone/Phase:** M11 / 8 · **Effort:** 3–5 days
- **Description:** Automated browser tests: enquiry → lead; login/logout; lead → quotation → PDF; application upload; role restrictions.
- **Business purpose:** Protect core business flows.
- **Prerequisites:** The features under test exist.
- **Files/modules:** `e2e/` (tool choice recorded; adds a dependency requiring approval).
- **Implementation requirements:** Deterministic synthetic data; runs in CI against ephemeral environment.
- **Acceptance criteria:** Suite passes in CI; failures reproduce locally.
- **Required tests:** The suite itself; report actual run results.
- **Definition of Done:** Global.

### URJ-066 — Security review and remediation

- **Priority:** P0 · **Milestone/Phase:** M11 / 8 · **Effort:** 3–6 days · **⚠ uncertain** (findings-dependent)
- **Description:** Execute Security §20 checks; fix findings; document residual risks.
- **Business purpose:** Launch-gate assurance.
- **Prerequisites:** Functional features complete.
- **Files/modules:** various; `docs/` security report.
- **Implementation requirements:** Cover headers, CSP, CORS, auth flows, IDOR, uploads, injection, dependencies, secrets, logs and the Supabase checklist (Security §21); record real tool outputs.
- **Acceptance criteria:** Security acceptance criteria 1–9 met or exceptions signed by the owner.
- **Required tests:** All Security §20.1 tests green; manual checklist recorded.
- **Definition of Done:** Global.

### URJ-067 — Backups, logging and monitoring

- **Priority:** P0 · **Milestone/Phase:** M11 / 8 · **Effort:** 2–4 days · **⚠ uncertain** (hosting, REQ-016)
- **Description:** Configure automated backups, restore drill, structured log shipping, uptime and error monitoring, alerts.
- **Business purpose:** Recoverability and operational visibility.
- **Prerequisites:** Hosting chosen; production-like environment.
- **Files/modules:** infra config/runbook, `docs/` runbook.
- **Implementation requirements:** Targets per Security §19; restore test evidence; alert contacts defined.
- **Acceptance criteria:** Successful restore into a clean environment recorded; alerts fire in a test.
- **Required tests:** Restore drill; alert test.
- **Definition of Done:** Global.

### URJ-068 — Deployment pipeline and environments

- **Priority:** P0 · **Milestone/Phase:** M11 / 8 · **Effort:** 3–5 days · **⚠ uncertain** (REQ-016)
- **Description:** Staging and production deployment with migrations step, env/secret setup, TLS, domain, rollback procedure.
- **Business purpose:** Reliable releases.
- **Prerequisites:** URJ-005, URJ-066 findings addressed, hosting decisions.
- **Files/modules:** CI/CD workflows, deployment config, runbook.
- **Implementation requirements:** Secrets in the host's secret store; SPA and `/api` on one domain; manual approval for production; rollback tested; HSTS and cookie flags verified in production.
- **Acceptance criteria:** Staging deploy from `main` works; production deploy after approval; rollback demonstrated.
- **Required tests:** Smoke tests post-deploy (health, public pages, login).
- **Definition of Done:** Global.

### URJ-069 — Performance and accessibility audit

- **Priority:** P1 · **Milestone/Phase:** M11 / 8 · **Effort:** 2–3 days
- **Description:** Measure and fix against NFR-01/02/03; bundle analysis; image optimisation; keyboard/screen-reader pass.
- **Business purpose:** Meet quality targets.
- **Prerequisites:** Public site and staff app complete.
- **Files/modules:** client code, config.
- **Implementation requirements:** Record actual Lighthouse/axe/bundle numbers; fix regressions; document any accepted exceptions.
- **Acceptance criteria:** Targets in PRD NFRs met or exceptions approved.
- **Required tests:** Recorded measurement runs.
- **Definition of Done:** Global.

### URJ-070 — Handover documentation and operations runbook

- **Priority:** P1 · **Milestone/Phase:** M11 / 8 · **Effort:** 1.5–2.5 days
- **Description:** Final README, admin guide, runbook (deploy, backup/restore, incident response, user offboarding), update all docs to as-built state.
- **Business purpose:** Sustainable ownership.
- **Prerequisites:** URJ-068.
- **Files/modules:** `README.md`, `docs/*`.
- **Implementation requirements:** Remove outdated "Pending" labels or mark remaining ones; confirm `.env.example` complete.
- **Acceptance criteria:** A new maintainer can set up, deploy and restore using only the docs (walkthrough recorded).
- **Required tests:** Walkthrough review.
- **Definition of Done:** Global.

### URJ-073 — Dummy-data replacement and launch gate

- **Priority:** P0 · **Milestone/Phase:** M11 / 8 · **Effort:** 2–4 days (plus client data entry time) · **⚠ uncertain**
- **Description:** Replace every item in `DUMMY_DATA_REGISTER.md` with real data and add an automated check that blocks a production release while any dummy remains.
- **Business purpose:** Guarantees that dummy content, prices, formulas and users never go live.
- **Prerequisites:** All feature tickets in the agreed MVP; real data from the client (REQ-032).
- **Files/modules:** `server/scripts/check-no-dummy.js`, CI/deploy step, `docs/DUMMY_DATA_REGISTER.md`, content files.
- **Implementation requirements:** The check fails if: any table has `is_dummy = true` rows; any `dummy: true` content/config is imported in the production bundle or loaded by the server; `ALLOW_DUMMY_DATA` is not `false`; dummy staff users exist; calculator/quotation/tax/pipeline configs are still dummy. Production Super Admin created with URJ-026. Register statuses updated to `Real`.
- **Acceptance criteria:** The check passes in a staging environment populated with real data and fails when one dummy row or file is reintroduced; every register line is `Real` or `Removed`.
- **Required tests:** Tests for each failure condition of the check; a recorded pass run.
- **Definition of Done:** Global + owner sign-off on the register.

---

## Summary table

| Milestone                                    | Tickets              | P0     | P1     | P2    |
| -------------------------------------------- | -------------------- | ------ | ------ | ----- |
| M1 Project setup and tooling                 | URJ-001–005          | 4      | 1      | 0     |
| M2 Requirements validation and UI foundation | URJ-006–013          | 7      | 1      | 0     |
| M3 Public website                            | URJ-014–019, URJ-071 | 4      | 3      | 0     |
| M4 Database and authentication               | URJ-020–030          | 10     | 1      | 0     |
| M5 Product catalogue and enquiries           | URJ-031–039, URJ-072 | 7      | 2      | 1     |
| M6 CRM                                       | URJ-040–047          | 4      | 3      | 1     |
| M7 Quotation management                      | URJ-048–055          | 6      | 1      | 1     |
| M8 Calculator                                | URJ-056–059          | 1      | 2      | 1     |
| M9 WhatsApp integration                      | URJ-060–061          | 0      | 1      | 1     |
| M10 Careers management                       | URJ-062–064          | 0      | 3      | 0     |
| M11 Testing, security and deployment         | URJ-065–070, URJ-073 | 4      | 3      | 0     |
| **Total**                                    | URJ-001–073          | **47** | **21** | **5** |

_Counts computed from the ticket headers on the date of writing; re-count when tickets change._
