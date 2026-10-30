# Technical Architecture and Implementation Plan

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 02 of 07 · `docs/TECHNICAL_ARCHITECTURE.md`
**Status:** Draft v0.1 — items marked **PENDING APPROVAL** require client/owner sign-off before implementation.

Status labels follow `PRD.md` §0 (Confirmed / Proposed / Pending / Blocked / Rejected). Terminology (Lead, Customer, Quotation, Job, Application, Staff app) is defined there.

---

## 1. Confirmed constraints and decision register

| Decision | Status |
|---|---|
| Frontend: React + JavaScript + Vite + HTML/CSS; Tailwind CSS where appropriate | **Confirmed** |
| Backend: Node.js + Express.js + JavaScript; REST APIs | **Confirmed** |
| Frontend and backend separated | **Confirmed** |
| No Next.js, other frontend framework, other backend runtime, or TypeScript (unless approved later) | **Confirmed** |
| Database | **PENDING APPROVAL** — PostgreSQL recommended (§8) |
| Data access library (Knex vs alternatives) | **PENDING APPROVAL** |
| Auth mechanism (§11) | **PENDING APPROVAL** |
| Public-page SEO strategy (§6.2) | **PENDING APPROVAL** |
| File storage provider (§12) | **PENDING APPROVAL** |
| PDF approach (§13) | **PENDING APPROVAL** |
| Email provider (§14) | **PENDING APPROVAL** (REQ-017) |
| Hosting and CI/CD target (§17) | **PENDING APPROVAL** (REQ-016) |

## 2. System architecture and component boundaries

```mermaid
flowchart LR
  subgraph Browser
    V[Visitor] --> SPA
    S[Staff user] --> SPA
    SPA[React SPA<br/>Vite build]
  end
  SPA -- "HTTPS /api/v1 (JSON)" --> API
  subgraph Server["Node.js + Express (client/server separated)"]
    API[Routes] --> MW[Middleware<br/>security, auth, RBAC,<br/>validation, rate limit]
    MW --> CTRL[Controllers]
    CTRL --> SVC[Services<br/>business rules]
    SVC --> REPO[Repositories<br/>data access]
    SVC --> PDF[PDF service]
    SVC --> MAIL[Email adapter]
    SVC --> FILES[File storage adapter]
    SVC --> WA[WhatsApp adapter<br/>Phase 7]
  end
  REPO --> DB[(Database<br/>PostgreSQL — pending)]
  FILES --> OBJ[(Object/file storage<br/>private + public buckets)]
  MAIL --> SMTP[[Email provider — pending]]
  WA --> WAP[[WhatsApp Business API — pending, P2]]
```

**Boundaries**

- The SPA never talks to the database or to third-party secret-bearing APIs directly.
- The API is the only place where authorization, validation, pricing and tax calculations are decided.
- Third-party integrations (email, WhatsApp, storage) sit behind adapters so they can be replaced or mocked.

## 3. Responsibilities

| Layer | Owns | Must not |
|---|---|---|
| **React frontend** (`client/`) | Rendering, routing, client-side form validation for UX, state, calling the API, accessibility | Enforce security, calculate authoritative totals, hold secrets, trust its own role checks |
| **Express backend** (`server/`) | Authentication, authorization, validation, business rules, totals/tax, PDF generation, audit logging, integrations | Render UI; leak stack traces or internals |
| **Database** | Durable storage, referential integrity, unique constraints, transactions, check constraints, backups | Hold business rules that belong in services (but must enforce integrity) |

Server layering: **route → middleware → controller → service → repository**. Controllers translate HTTP; services hold rules; repositories contain all queries.

## 4. Frontend-to-backend request flow

```mermaid
sequenceDiagram
  participant U as User
  participant C as React component
  participant A as services/apiClient
  participant R as Express route + middleware
  participant S as Service
  participant D as Repository / DB
  U->>C: Submit form
  C->>C: UX validation
  C->>A: call createLead(payload)
  A->>R: POST /api/v1/enquiries (JSON, credentials as needed)
  R->>R: security headers, rate limit, auth, RBAC, schema validation
  R->>S: controller → service
  S->>D: repository (parameterised query, transaction)
  D-->>S: result
  S-->>R: domain result
  R-->>A: { success, data } or { success:false, error }
  A-->>C: normalised result / typed error
  C-->>U: success or inline error state
```

## 5. Recommended folder structure

Starting point from the brief, extended with items required by this plan. Create directories only when a ticket needs them.

```text
urjavya-power/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/               # licensed/owned images, fonts (self-hosted)
│   │   ├── components/           # shared UI (Button, Input, Modal, ...)
│   │   ├── layouts/              # PublicLayout, StaffLayout
│   │   ├── pages/                # route-level pages (thin)
│   │   ├── features/             # auth, products, leads, quotations, careers, calculator
│   │   │   └── <feature>/        # components/, api.js, hooks/, schemas.js
│   │   ├── hooks/                # shared hooks
│   │   ├── services/             # apiClient.js, endpoint wrappers
│   │   ├── utils/                # formatting, constants
│   │   ├── styles/               # tailwind entry, tokens
│   │   ├── routes.jsx            # route table + guards
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/               # env loading + validation, db config
│   │   ├── middleware/           # auth, rbac, validate, rateLimit, errorHandler, requestId
│   │   ├── modules/              # one folder per domain
│   │   │   └── leads/            # leads.routes.js, leads.controller.js,
│   │   │                         # leads.service.js, leads.repository.js, leads.schema.js
│   │   ├── routes/               # index.js mounts module routers under /api/v1
│   │   ├── services/             # cross-cutting: pdf, mail, storage, audit, whatsapp
│   │   ├── utils/                # logger, errors, pagination, ids
│   │   ├── db/                   # migrations/, seeds/ (no production secrets)
│   │   ├── app.js                # Express app (no listen)
│   │   └── server.js             # process entry (listen, graceful shutdown)
│   ├── tests/                    # unit/ and integration/
│   └── package.json
├── docs/                         # PRD, architecture, rules, security, frontend, tickets, phases (+ Memory.md later)
├── .github/workflows/            # CI (if GitHub is chosen — pending)
├── .gitignore
├── .env.example
└── README.md
```

Documented deviations from the brief's structure: `server/src/db/` (migrations/seeds), `server/src/server.js` (separates app from process start for testing), `client/src/routes.jsx`. Reason: testability and clear migration ownership.

## 6. Routing strategy

### 6.1 Client routing

React Router (v6+ line, version pinned at setup) with a route table in `routes.jsx`.

| Area | Paths | Guard |
|---|---|---|
| Public | `/`, `/about`, `/leadership`, `/awards-certificates`, `/products`, `/products/:categorySlug`, `/products/:categorySlug/:productSlug`, `/careers`, `/contact`, `/calculator` (only if public — REQ-025) | None |
| Auth | `/login`, `/forgot-password`, `/reset-password/:token` | Redirect away if already signed in |
| Staff app | `/app`, `/app/leads`, `/app/leads/:id`, `/app/customers`, `/app/quotations`, `/app/quotations/:id`, `/app/products`, `/app/jobs`, `/app/applications`, `/app/users`, `/app/audit` | `RequireAuth` + `RequirePermission` (**UX only**; backend enforces) |
| Fallback | `*` | 404 page |

Public routes use lazy loading for staff-app bundles so visitors never download CRM code (`React.lazy` + route-level code splitting).

### 6.2 Public-page rendering and SEO — PENDING APPROVAL

A pure client-rendered SPA exposes little content to non-JavaScript crawlers and link-preview bots. Options **within the approved stack** (no Next.js):

| Option | Description | Trade-off |
|---|---|---|
| A. Build-time prerender | Vite build + a prerender script (e.g. a headless-browser or `vite-plugin`-style tool) emits static HTML for public routes | Simple hosting; content must be known at build time or rebuilt on change |
| B. Express serves injected metadata | Express returns `index.html` with per-route `<title>`/meta/Open Graph tags filled from the DB | No extra build step; body content still client-rendered |
| C. Express-side React SSR | `react-dom/server` rendering from Express | Most complete; highest complexity and maintenance |

**Recommendation (Proposed):** start with **B** (cheap, fixes link previews and titles) plus **A** for static pages (Home, About, Contact, Leadership, Awards); revisit C only if measurements show a need. Dynamic product pages rely on B. Decision to be recorded when URJ-012/URJ-019 start.

## 7. API design conventions

- Base path `/api/v1`. JSON only (`Content-Type: application/json`) except multipart uploads and PDF downloads.
- Resource-oriented, plural nouns, kebab-case paths: `/leads`, `/leads/:id/activities`, `/quotations/:id/pdf`.
- Methods: `GET` read, `POST` create/actions, `PATCH` partial update, `PUT` only for full replace, `DELETE` for soft/hard delete as defined per resource.
- IDs: UUIDs in URLs; never sequential integers exposed to the public.
- Pagination: `?page=1&pageSize=20` (max 100), response includes `meta: { page, pageSize, total }`. Sort: `?sort=-createdAt`. Filter: explicit allow-listed query params.
- Timestamps ISO-8601 UTC. Money as **strings with two decimals** in JSON (avoids float errors), e.g. `"grandTotal": "11800.00"`; computed on the server.
- Idempotency for public form submissions via a client-generated `submissionId` (deduplicates double clicks).
- **Success envelope:** `{ "success": true, "data": {...}, "meta": {...}? }`
- **Error envelope:** `{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "…", "details": [{ "field": "phone", "message": "…" }], "requestId": "…" } }`
- Status codes: 200/201/204, 400 validation, 401 unauthenticated, 403 forbidden, 404 not found (also used to avoid revealing existence of others' records), 409 conflict, 413 payload too large, 415 unsupported media, 422 business-rule violation, 429 rate limit, 500 unexpected.
- Versioning: breaking changes require `/api/v2`; additive changes stay in v1.
- Every response carries `X-Request-Id`; the same ID appears in logs.

## 8. Database selection criteria and recommendation

**Status: PENDING APPROVAL (REQ-001).**

| Criterion | PostgreSQL | MongoDB |
|---|---|---|
| Relational data (customers ↔ leads ↔ quotations ↔ items) | Native, enforced foreign keys | Possible via references; integrity is application-enforced |
| Transactions across multiple tables (quotation + items + numbering) | Mature, default | Supported, more design care |
| Reporting and aggregation (pipeline, totals) | SQL, joins, window functions | Aggregation pipeline; cross-collection joins costlier |
| Money correctness | `NUMERIC` exact type | `Decimal128` available; easy to misuse |
| Flexible product specifications | `JSONB` for variable attributes | Native documents |
| Schema evolution | Migrations (explicit, reviewable) | Flexible but drift-prone |
| Unique, sequential quotation numbers | Sequences/constraints | Requires counters/atomic ops |
| Ecosystem for Express (pg, Knex, migrations) | Mature | Mature (Mongoose) |
| Managed hosting availability | Widely available | Widely available |

**Recommendation (Proposed):** **PostgreSQL**, because the core data is strongly relational, quotations need transactional integrity and exact decimals, and reporting needs are likely. `JSONB` covers variable product specs. Final selection remains **pending client confirmation**; all schema below is written to be portable in concept but is Postgres-oriented.

**Data access (Proposed, pending):** `pg` driver with **Knex.js** for query building and migrations. Rationale: SQL-transparent, JavaScript-native, no TypeScript requirement. Alternatives (Prisma, Sequelize, raw `pg` + `node-pg-migrate`) to be considered in URJ-020. Raw string-concatenated SQL is prohibited (`Rules.md`).

## 9. Proposed data model and entity relationships

```mermaid
erDiagram
  USERS ||--o{ REFRESH_TOKENS : has
  USERS ||--o{ AUDIT_LOGS : performs
  USERS ||--o{ LEADS : owns
  USERS ||--o{ LEAD_ACTIVITIES : writes
  USERS ||--o{ QUOTATIONS : creates
  USERS ||--o{ JOBS : creates
  PRODUCT_CATEGORIES ||--o{ PRODUCTS : contains
  PRODUCTS ||--o{ PRODUCT_IMAGES : shows
  FILES ||--o{ PRODUCT_IMAGES : backs
  PRODUCTS ||--o{ LEADS : "referenced by"
  CUSTOMERS ||--o{ LEADS : originates
  CUSTOMERS ||--o{ QUOTATIONS : receives
  LEADS ||--o{ LEAD_ACTIVITIES : logs
  LEADS ||--o{ QUOTATIONS : "leads to"
  QUOTATIONS ||--|{ QUOTATION_ITEMS : contains
  PRODUCTS ||--o{ QUOTATION_ITEMS : "snapshotted from"
  JOBS ||--o{ APPLICATIONS : receives
  FILES ||--o{ APPLICATIONS : "resume"
  TAX_RULES ||--o{ QUOTATION_ITEMS : "applied to"
```

## 10. Initial schema (Proposed, Postgres-oriented)

Conventions: `id` = UUID primary key; `created_at`/`updated_at` = `timestamptz`; money `NUMERIC(14,2)`; quantities `NUMERIC(12,3)`; soft-delete via `deleted_at` only where noted. No default values, prices, tax rates or enumerations of business categories are seeded. Items marked `TBD` depend on open questions.

**users**
`id`, `email` (unique, case-insensitive), `password_hash`, `full_name`, `phone`, `role` (CHECK in: `super_admin`, `admin`, `sales_manager`, `sales_executive`, `hr` — provisional, REQ-015), `manager_id` (FK users, nullable; for team scoping — Proposed), `is_active`, `failed_login_count`, `locked_until`, `last_login_at`, `must_change_password`, `created_by`, `created_at`, `updated_at`.

**refresh_tokens** — `id`, `user_id`, `family_id`, `token_hash`, `expires_at`, `revoked_at`, `replaced_by`, `ip`, `user_agent`, `created_at`.

**password_resets** — `id`, `user_id`, `token_hash`, `expires_at`, `used_at`, `created_at`.

**audit_logs** (append-only) — `id`, `actor_user_id` (nullable), `action`, `entity_type`, `entity_id`, `before` (jsonb, redacted), `after` (jsonb, redacted), `ip`, `request_id`, `created_at`.

**files** — `id`, `storage_key`, `original_name`, `mime_type` (server-detected), `size_bytes`, `checksum`, `visibility` (`public`|`private`), `uploaded_by` (nullable for public applicants), `created_at`.

**product_categories** — `id`, `name`, `slug` (unique), `description`, `sort_order`, `is_active`, timestamps. *Rows come from client data (REQ-007); none seeded.*

**products** — `id`, `category_id`, `name`, `slug` (unique per category), `sku` (nullable), `short_description`, `description`, `specifications` (jsonb), `list_price` (nullable `NUMERIC`), `price_visible` (bool, default false — REQ-014), `is_active`, `deleted_at`, timestamps.

**product_images** — `id`, `product_id`, `file_id`, `alt_text` (required), `sort_order`.

**customers** — `id`, `customer_type` (`individual`|`organisation`), `name`, `contact_person`, `phone`, `email`, `address_line1`, `address_line2`, `city`, `state`, `postal_code`, `tax_id` (nullable; GST format TBD — REQ-011), `notes`, `created_by`, timestamps.

**leads** — `id`, `customer_id` (nullable until conversion), `name`, `phone`, `email`, `message`, `source` (e.g. `website_contact`, `website_product`, `calculator`, `manual`, `whatsapp` — list Proposed), `product_id` (nullable), `status` (configurable pipeline, values TBD — REQ-021), `owner_user_id` (nullable), `assigned_by`, `assigned_at`, `lost_reason`, `consent_given_at`, `submission_id` (unique, dedupe), `ip_hash`, `created_at`, `updated_at`.

**lead_activities** — `id`, `lead_id`, `actor_user_id` (nullable for system), `activity_type` (`note`|`call`|`email`|`whatsapp`|`status_change`|`assignment`|`follow_up`), `body`, `due_at`, `completed_at`, `metadata` (jsonb), `created_at`. Immutable except follow-up completion.

**tax_rules** — `id`, `name`, `rate_percent`, `is_active`, `effective_from`, `effective_to`. *Empty until the client supplies values (REQ-011).*

**quotations** — `id`, `quote_number` (unique; format TBD — REQ-012), `revision` (int), `lead_id`, `customer_id`, `status`, `currency` (default per REQ-011), `valid_until`, `subtotal`, `discount_total`, `tax_total`, `grand_total`, `terms`, `notes`, `created_by`, `approved_by`, `approved_at`, `sent_at`, `calculation_version`, timestamps. Totals are stored for audit but **recomputed and verified on every write**.

**quotation_items** — `id`, `quotation_id`, `line_no`, `product_id` (nullable), `item_name` (snapshot), `description`, `quantity`, `unit`, `unit_price` (snapshot), `discount_amount`, `tax_rule_id` (nullable), `tax_rate_percent` (snapshot), `line_total`.

**jobs** *(career openings)* — `id`, `title`, `slug`, `department`, `location`, `employment_type`, `description`, `status` (`draft`|`open`|`closed`), `published_at`, `closes_at`, `created_by`, timestamps.

**applications** — `id`, `job_id`, `full_name`, `phone`, `email`, `experience_band`, `resume_file_id` (private file), `status` (`new`|`reviewing`|`shortlisted`|`rejected`|`hired` — Proposed), `internal_notes`, `reviewed_by`, `consent_given_at`, `submission_id`, `created_at`, `updated_at`.

**Calculator storage:** intentionally undefined (REQ-002).

Indexes (Proposed): `leads(owner_user_id, status)`, `leads(created_at)`, `leads(phone)`, `lead_activities(lead_id, created_at)`, `quotations(status)`, `quotations(customer_id)`, `products(category_id, is_active)`, `applications(job_id, status)`, `audit_logs(entity_type, entity_id)`, `audit_logs(created_at)`.

## 11. Authentication and authorization flow — PENDING APPROVAL

**Proposed design**

- Password login at `POST /api/v1/auth/login`. Passwords hashed with Argon2id (fallback bcrypt, cost per Rules) — see `SECURITY_AND_ACCESS.md`.
- Server returns a **short-lived access token** (JWT, ~15 min) in the response body (kept in memory by the SPA) and sets a **rotating refresh token** in an `HttpOnly; Secure; SameSite=Strict` cookie scoped to `/api/v1/auth`. Refresh tokens are stored hashed with a `family_id` for reuse detection.
- `POST /auth/refresh` rotates the refresh token; reuse of an old token revokes the whole family. `POST /auth/logout` revokes the family.
- Authorization header `Authorization: Bearer <access>` on protected calls. Middleware order: `requestId → security headers → CORS → rate limit → authenticate → authorize(permission) → validate → controller`.
- **Authorization is permission-based**: roles map to permissions in a single server-side permission map; endpoints declare the permission they require. Resource-scoped checks (e.g. "own leads") run in the service layer.
- State-changing cookie-authenticated endpoints (`/auth/refresh`, `/auth/logout`) require a custom header plus Origin check to mitigate CSRF.

Alternative considered: server-side session cookies stored in the database/Redis. Simpler for CSRF and revocation, adds session storage and cookie-based CSRF on all endpoints. Either is acceptable; decision in URJ-020/URJ-023 kickoff.

## 12. File storage strategy — PENDING APPROVAL

- Storage behind an adapter (`storageService`) with two logical areas: **public** (product images, award images) and **private** (resumes, future customer documents).
- Development: local disk outside the web root. Production: S3-compatible object storage (provider TBD) or persistent server volume if hosting is single-node.
- Uploads: multipart via a vetted library with size caps, MIME sniffing by content (not extension), random storage keys, no user-supplied paths, optional antivirus scan hook.
- Private files are served only through authenticated endpoints that check permission, or via short-lived signed URLs. Never directly from a public directory.
- DB `files` table holds metadata; deletion removes metadata and object.

## 13. PDF generation strategy — PENDING APPROVAL

Quotation PDFs must be deterministic and server-generated from stored data (never from client-posted totals).

| Option | Pros | Cons |
|---|---|---|
| **PDFKit** (programmatic) | Pure Node, light, no browser | Layout is manual code |
| Headless Chromium (e.g. Puppeteer) rendering an HTML template | Same HTML/CSS skills, faithful typography | Heavy dependency, memory, deployment complexity |
| Client-side PDF | No server cost | Not authoritative; inconsistent; unsafe for totals |

**Recommendation (Proposed):** server-side **PDFKit** for MVP given simple tabular layout; reassess if design needs exceed it. PDF layout awaits REQ-028. The in-app "PDF preview" is rendered by the same server endpoint (`GET /quotations/:id/pdf`).

## 14. Email and WhatsApp integration boundaries

- **Email (P2, REQ-017):** `mailService` adapter (SMTP or provider SDK). Used for password reset (P1), enquiry notification (P2), quotation delivery (P2). Templates stored in code. No emailing of passwords, ever.
- **WhatsApp click-to-chat (P1):** purely frontend link `https://wa.me/<number>?text=<encoded>`; number from client-supplied public config; no backend involved.
- **WhatsApp Business API (P2, pending REQ-005):** backend adapter + webhook endpoint with signature verification; credentials only in environment variables; message and consent logging; templates managed by provider. Not started until scope is confirmed.

## 15. Environment variables

Documented in `.env.example` with **placeholders only**. Server variables are validated at boot (the process must fail fast if required values are missing or malformed).

| Variable | Purpose | Notes |
|---|---|---|
| `NODE_ENV` | `development` \| `test` \| `production` | |
| `PORT` | API port | |
| `CLIENT_ORIGIN` | Allowed CORS origin(s) | Exact origins, no wildcard in production |
| `DATABASE_URL` | DB connection string | Secret |
| `DB_SSL` | Enable TLS to DB | |
| `JWT_ACCESS_SECRET` | Signs access tokens | Secret; ≥ 32 random bytes |
| `JWT_ACCESS_TTL` | Access token lifetime | e.g. `15m` |
| `REFRESH_TOKEN_TTL_DAYS` | Refresh lifetime | |
| `COOKIE_DOMAIN`, `COOKIE_SECURE` | Cookie settings | |
| `PASSWORD_PEPPER` | Optional extra hash secret | Secret, optional |
| `STORAGE_DRIVER`, `STORAGE_LOCAL_PATH`, `STORAGE_BUCKET`, `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY` | File storage | Keys are secret |
| `MAX_UPLOAD_MB` | Upload cap | |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` | Email | Pending REQ-017 |
| `WHATSAPP_NUMBER` | Public click-to-chat number (digits) | Not secret; client-supplied |
| `WHATSAPP_API_TOKEN`, `WHATSAPP_WEBHOOK_SECRET` | Business API | Pending; secret |
| `LOG_LEVEL` | Logging verbosity | |
| `RATE_LIMIT_*` | Rate limit tuning | |
| Client (`VITE_*`): `VITE_API_BASE_URL`, `VITE_SITE_URL`, `VITE_WHATSAPP_NUMBER` | Public build-time values | **Never put secrets in `VITE_*` — they ship to browsers** |

## 16. Environments

| Environment | Purpose | Data |
|---|---|---|
| Development | Local work | Local DB, synthetic data only |
| Test | Automated tests (CI) | Ephemeral DB per run |
| Staging (Proposed) | Client review, pre-release verification | Anonymised/synthetic; never production personal data |
| Production | Live | Real data; restricted access |

## 17. Deployment architecture and CI/CD — PENDING APPROVAL (REQ-016)

Proposed shape: static client assets served from a CDN/static host (or by a web server such as Nginx) and the Express API as a container or process-managed service behind a reverse proxy with TLS; managed PostgreSQL with automated backups; object storage for files.

CI (Proposed, host-agnostic; example provider GitHub Actions): on every pull request run install (lockfile-frozen), lint, unit tests, integration tests with an ephemeral DB, build, `npm audit` (reported, with triage rules). On merge to main: build artifacts and deploy to staging; production deploy by manual approval. Database migrations run as an explicit, reviewable step with a rollback plan.

## 18. Logging, monitoring, backups and error handling

- **Logging:** structured JSON logs (Pino-style), request ID, no passwords/tokens/personal data bodies; separate audit log table for sensitive business actions.
- **Monitoring:** `/health` (liveness) and `/ready` (DB check); uptime monitoring and error tracking (provider pending); alerts for 5xx rate, auth-failure spikes, disk/DB capacity.
- **Backups:** automated daily DB backups with point-in-time recovery if the host supports it; file storage versioning or backup; restore tested at least before launch and periodically (targets in `SECURITY_AND_ACCESS.md` §19).
- **Error handling:** central error middleware maps known errors to codes; unknown errors return a generic 500 with `requestId`; details only in logs. `unhandledRejection`/`uncaughtException` handlers log and exit for supervisor restart. Frontend has a global error boundary.

## 19. Scalability and maintainability

- Stateless API (tokens, no in-memory sessions) enables horizontal scaling; rate-limit store becomes shared (e.g. Redis) when running more than one instance.
- Pagination everywhere; indexes per §10; avoid N+1 queries.
- Module-per-domain layout; shared validation schemas; one place for permission map and tax/pricing logic.
- Dependencies are minimised and recorded (`Rules.md` §7). Recommended initial libraries and the clear requirement each solves:

| Library (Proposed) | Requirement |
|---|---|
| `react-router` | Client routing |
| `tailwindcss` | Styling (confirmed as "when appropriate") |
| `zod` or `joi` (one only) | Request/response validation schemas (JavaScript-compatible) |
| `helmet` | Security headers |
| `cors` | CORS control |
| `express-rate-limit` | Abuse prevention |
| `pino` (+ `pino-http`) | Structured logging |
| `knex` + `pg` | DB access and migrations |
| `argon2` (or `bcrypt`) | Password hashing |
| `jsonwebtoken` | Access tokens |
| `multer` (or equivalent) | Multipart uploads |
| `pdfkit` | Quotation PDFs |
| `vitest` + React Testing Library | Frontend tests |
| `supertest` + test runner | API tests |
| `eslint`, `prettier` | Code quality |
| `dotenv` | Local env loading |

  Any library not in this list needs a documented purpose before adoption (`Rules.md` §7).

## 20. Decisions requiring approval (summary)

1. Database: PostgreSQL (REQ-001).
2. Data access: Knex + pg.
3. Auth: JWT access + rotating refresh cookie vs server sessions.
4. SEO rendering: Option B + A.
5. File storage provider and PDF engine.
6. Email provider (REQ-017); hosting/CI (REQ-016).
7. Roles and permissions (REQ-015).
8. Quotation numbering/tax approach (REQ-011/012).
