# Technical Architecture and Implementation Plan

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 02 of 07 · `docs/TECHNICAL_ARCHITECTURE.md`
**Status:** Draft v0.3 (18 Dec 2026) — Supabase database and auth confirmed; Prisma selected for the server-side data layer; dummy-data build approved. Items marked **PENDING APPROVAL** still need sign-off.

Status labels follow `PRD.md` §0 (Confirmed / Proposed / Pending / Blocked / Rejected). Terminology (Lead, Customer, Quotation, Job, Application, Staff app) is defined there.

---

## 1. Confirmed constraints and decision register

| Decision                                                                                           | Status                                                                                                               |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Frontend: React + JavaScript + Vite + HTML/CSS; Tailwind CSS where appropriate                     | **Confirmed**                                                                                                        |
| Backend: Node.js + Express.js + JavaScript; REST APIs                                              | **Confirmed**                                                                                                        |
| Frontend and backend separated                                                                     | **Confirmed**                                                                                                        |
| No Next.js, other frontend framework, other backend runtime, or TypeScript (unless approved later) | **Confirmed**                                                                                                        |
| Database                                                                                           | **Confirmed (11 Dec 2026):** Supabase (hosted Postgres), used by the Express server only (§8)                        |
| Data access library                                                                                | **Confirmed (18 Dec 2026):** Prisma ORM in the Express server against Supabase Postgres                              |
| Auth mechanism (§11)                                                                               | **Approved (11 Dec 2026):** Supabase Auth verifies credentials; Express issues an HttpOnly session cookie (Option D) |
| Public-page SEO strategy (§6.2)                                                                    | **PENDING APPROVAL**                                                                                                 |
| File storage provider (§12)                                                                        | **PENDING APPROVAL**                                                                                                 |
| PDF approach (§13)                                                                                 | **PENDING APPROVAL**                                                                                                 |
| Email provider (§14)                                                                               | **PENDING APPROVAL** (REQ-017)                                                                                       |
| Hosting and CI/CD target (§17)                                                                     | **PENDING APPROVAL** (REQ-016). Constraint: SPA and `/api` on one domain                                             |
| Build with dummy data first (§21)                                                                  | **Approved (11 Dec 2026)**; real data replaces it before launch                                                      |

## 2. System architecture and component boundaries

```mermaid
flowchart LR
  subgraph Browser
    V[Visitor] --> SPA
    S[Staff user] --> SPA
    SPA[React SPA<br/>Vite build]
  end
  SPA -- "HTTPS, same domain /api/v1<br/>HttpOnly session cookie" --> API
  subgraph Server["Node.js + Express (client/server separated)"]
    API[Routes] --> MW[Middleware<br/>security, CSRF, session, RBAC,<br/>validation, rate limit]
    MW --> CTRL[Controllers]
    CTRL --> SVC[Services<br/>business rules]
    SVC --> REPO[Repositories<br/>data access]
    SVC --> AUTHSVC[Auth service<br/>sessions]
    SVC --> PDF[PDF service]
    SVC --> MAIL[Email adapter]
    SVC --> FILES[File storage adapter]
    SVC --> WA[WhatsApp adapter<br/>Phase 7]
  end
  AUTHSVC -- "verify password, invite, reset<br/>(secret key, server only)" --> SBA[(Supabase Auth)]
  REPO --> DB[(Supabase Postgres<br/>Data API disabled)]
  FILES --> OBJ[(Storage: private + public)]
  MAIL --> SMTP[[Custom SMTP - pending]]
  WA --> WAP[[WhatsApp Business API - pending, P2]]
```

**Boundaries**

- The SPA never talks to the database or to third-party secret-bearing APIs directly.
- The API is the only place where authorization, validation, pricing and tax calculations are decided.
- Third-party integrations (email, WhatsApp, storage) sit behind adapters so they can be replaced or mocked.

## 3. Responsibilities

| Layer                           | Owns                                                                                                               | Must not                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| **React frontend** (`client/`)  | Rendering, routing, client-side form validation for UX, state, calling the API, accessibility                      | Enforce security, calculate authoritative totals, hold secrets, trust its own role checks |
| **Express backend** (`server/`) | Authentication, authorization, validation, business rules, totals/tax, PDF generation, audit logging, integrations | Render UI; leak stack traces or internals                                                 |
| **Database**                    | Durable storage, referential integrity, unique constraints, transactions, check constraints, backups               | Hold business rules that belong in services (but must enforce integrity)                  |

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

| Area      | Paths                                                                                                                                                                                                  | Guard                                                               |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Public    | `/`, `/about`, `/leadership`, `/awards-certificates`, `/products`, `/products/:categorySlug`, `/products/:categorySlug/:productSlug`, `/careers`, `/contact`, `/calculator` (only if public — REQ-025) | None                                                                |
| Auth      | `/login`, `/signup` (customer only), `/verify-email`, `/forgot-password`, `/reset-password`                                                                                                             | Role-aware login; email verification required for customer signup   |
| Customer  | `/account`, `/account/projects`                                                                                                                                                                         | `RequireAuth` + customer role (**UX only**; backend/RLS enforce)     |
| Staff app | `/app`, `/app/customer-projects`, `/app/leads`, `/app/leads/:id`, `/app/customers`, `/app/quotations`, `/app/quotations/:id`, `/app/products`, `/app/jobs`, `/app/applications`, `/app/users`, `/app/audit` | `RequireAuth` + staff role/permission (**UX only**; backend enforces) |
| Fallback  | `*`                                                                                                                                                                                                    | 404 page                                                            |

Public routes use lazy loading for staff-app bundles so visitors never download CRM code (`React.lazy` + route-level code splitting).

### 6.2 Public-page rendering and SEO — PENDING APPROVAL

A pure client-rendered SPA exposes little content to non-JavaScript crawlers and link-preview bots. Options **within the approved stack** (no Next.js):

| Option                              | Description                                                                                                               | Trade-off                                                                |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| A. Build-time prerender             | Vite build + a prerender script (e.g. a headless-browser or `vite-plugin`-style tool) emits static HTML for public routes | Simple hosting; content must be known at build time or rebuilt on change |
| B. Express serves injected metadata | Express returns `index.html` with per-route `<title>`/meta/Open Graph tags filled from the DB                             | No extra build step; body content still client-rendered                  |
| C. Express-side React SSR           | `react-dom/server` rendering from Express                                                                                 | Most complete; highest complexity and maintenance                        |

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

**Status: Confirmed — Supabase (hosted Postgres), 11 Dec 2026.** The comparison below is kept as the decision record.

| Criterion                                                           | PostgreSQL                        | MongoDB                                                    |
| ------------------------------------------------------------------- | --------------------------------- | ---------------------------------------------------------- |
| Relational data (customers ↔ leads ↔ quotations ↔ items)            | Native, enforced foreign keys     | Possible via references; integrity is application-enforced |
| Transactions across multiple tables (quotation + items + numbering) | Mature, default                   | Supported, more design care                                |
| Reporting and aggregation (pipeline, totals)                        | SQL, joins, window functions      | Aggregation pipeline; cross-collection joins costlier      |
| Money correctness                                                   | `NUMERIC` exact type              | `Decimal128` available; easy to misuse                     |
| Flexible product specifications                                     | `JSONB` for variable attributes   | Native documents                                           |
| Schema evolution                                                    | Migrations (explicit, reviewable) | Flexible but drift-prone                                   |
| Unique, sequential quotation numbers                                | Sequences/constraints             | Requires counters/atomic ops                               |
| Ecosystem for Express (Prisma, migrations)                          | Mature                            | Mature (Mongoose)                                          |
| Managed hosting availability                                        | Widely available                  | Widely available                                           |

**Outcome:** the owner chose Supabase, which is hosted PostgreSQL, so the relational/decimal/`JSONB` reasoning above applies. Supabase usage rules: (1) only the Express server connects to the database; (2) the Supabase Data API (auto-generated REST/GraphQL) is **disabled**; (3) RLS stays enabled on every table as a second barrier; (4) separate Supabase projects for development, staging and production; (5) the server-only database URL is used from the server only; (6) migrations live in `server/prisma/migrations/` and are applied with a privileged role, not by clicking in the dashboard.

**Data access (Confirmed, 18 Dec 2026):** **Prisma ORM** for server-side queries and migrations. Prisma schema and migrations live under `server/prisma/`; the generated client is used by the Express server. Raw string-concatenated SQL is prohibited (`Rules.md`).

**Connection status:** Prisma is initialized from server-only `DATABASE_URL`; API runtime uses restricted `app_role`, while `MIGRATION_DATABASE_URL` is reserved for privileged Prisma CLI commands. Use the Supabase session pooler for runtime if the direct database endpoint is unreachable; keep the migration URL separate. Startup checks the connected role name, superuser flag, and `BYPASSRLS` before listening, retrying only transient unreachable-database errors up to three attempts. `/api/v1/ready` reports connectivity, not full authorization. On 22 Dec 2026 the fifth migration added transaction-local caller-scoped RLS policies and revoked table grants from `PUBLIC`, `anon`, and `authenticated`. On 23 Dec 2026 the two customer migrations were applied to the confirmed development Supabase database; all seven migrations are up to date there and the database-to-Prisma-schema diff is empty. This does not verify production. A live rollback-only test verified own-profile isolation and no visibility without request scope. Direct connections later returned intermittent `P1001`; local runtime connectivity and `/api/v1/ready` were verified through the session pooler. The first Super Admin profile and confirmed Auth user were reconciled to the same ID on 23 Dec 2026. Broader login/session/invite probes and live `/auth/me` acceptance remain pending. Supabase Auth settings report public sign-ups disabled.

**RLS request context:** Prisma queries inside an HTTP request run with transaction-local `app.*` settings. `AsyncLocalStorage` carries the authenticated profile, role, and session hash across async handlers; public login, recovery, and invite-acceptance flows use scoped contexts. The setting lifetime is the database transaction and clears on commit/rollback. The Express process and its restricted role remain trusted; custom PostgreSQL settings are not a boundary against arbitrary SQL execution with the application credential.

## 9. Proposed data model and entity relationships

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : maps
  PROFILES ||--o{ SESSIONS : has
  PROFILES ||--o{ AUDIT_LOGS : performs
  PROFILES ||--o{ LEADS : owns
  PROFILES ||--o{ LEAD_ACTIVITIES : writes
  PROFILES ||--o{ QUOTATIONS : creates
  PROFILES ||--o{ JOBS : creates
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

Conventions: `id` = UUID primary key; `created_at`/`updated_at` = `timestamptz`; money `NUMERIC(14,2)`; quantities `NUMERIC(12,3)`; soft-delete via `deleted_at` only where noted. Dummy seed data is allowed (§21) and must set `is_dummy = true`; nothing is seeded as real. Content tables (`product_categories`, `products`, `tax_rules`, `jobs`, and any seeded `customers`/`leads`) carry `is_dummy boolean not null default false`. Items marked `TBD` depend on open questions.

**profiles** _(staff and customer accounts; passwords live only in Supabase Auth)_ — `id` (UUID, equals the Supabase `auth.users.id`; this, not the email, links the two systems), `email` (copy for display, unique), `full_name`, `phone`, `role` (`super_admin`, `admin`, `sales_manager`, `sales_executive`, `hr`, or `customer`), `manager_id` (FK profiles, nullable; staff team scoping — Proposed), `is_active`, `last_login_at`, `must_change_password`, `is_dummy`, `created_by`, `created_at`, `updated_at`. Customer signup is server-created and email verification is required before activation. Customers cannot choose or change their role. The role is never read from Supabase `user_metadata`.

**customer_email_verifications** — one hashed, single-use, one-hour token per pending customer profile; raw tokens are sent only by email. Verification activates both the Supabase identity and customer profile.

**customer_projects** — `id`, `customer_id` (FK to a customer profile), `title`, current `status`, `created_by`, timestamps. Initial customer-visible statuses: `enquiry_received`, `site_survey_scheduled`, `site_survey_completed`, `proposal_sent`, `approved`, `installation_scheduled`, `installation_in_progress`, `testing`, `completed`, `on_hold`.

**customer_project_updates** — append-only customer timeline: `project_id`, status, optional staff message, `created_by`, `created_at`. Customers may read only their own project and updates; progress changes are staff-controlled.

**sessions** _(Express-managed, one row per device)_ — `id`, `user_id` (FK profiles), `token_hash` (SHA-256 of the random cookie value), `prev_hash`, `prev_valid_until` (short grace window for parallel requests), `created_at`, `last_used_at`, `idle_expires_at`, `absolute_expires_at` (hard cap, never extended), `user_agent`, `ip_hash`, `revoked_at`. A cleanup job removes expired rows (Postgres has no automatic TTL).

**audit_logs** (append-only) — `id`, `actor_user_id` (nullable), `action`, `entity_type`, `entity_id`, `before` (jsonb, redacted), `after` (jsonb, redacted), `ip`, `request_id`, `created_at`.

**files** — `id`, `storage_key`, `original_name`, `mime_type` (server-detected), `size_bytes`, `checksum`, `visibility` (`public`|`private`), `uploaded_by` (nullable for public applicants), `created_at`.

**product_categories** — `id`, `name`, `slug` (unique), `description`, `sort_order`, `is_active`, timestamps. _Dummy rows seeded from the working 10-category list (§21); real rows replace them (REQ-007)._

**products** — `id`, `category_id`, `name`, `slug` (unique per category), `sku` (nullable), `short_description`, `description`, `specifications` (jsonb), `list_price` (nullable `NUMERIC`), `price_visible` (bool, default false — REQ-014), `is_active`, `deleted_at`, timestamps.

**product_images** — `id`, `product_id`, `file_id`, `alt_text` (required), `sort_order`.

**customers** — `id`, `customer_type` (`individual`|`organisation`), `name`, `contact_person`, `phone`, `email`, `address_line1`, `address_line2`, `city`, `state`, `postal_code`, `tax_id` (nullable; GST format TBD — REQ-011), `notes`, `created_by`, timestamps.

**leads** — `id`, `customer_id` (nullable until conversion), `name`, `phone`, `email`, `message`, `source` (e.g. `website_contact`, `website_product`, `calculator`, `manual`, `whatsapp` — list Proposed), `product_id` (nullable), `status` (configurable pipeline, values TBD — REQ-021), `owner_user_id` (nullable), `assigned_by`, `assigned_at`, `lost_reason`, `consent_given_at`, `submission_id` (unique, dedupe), `ip_hash`, `created_at`, `updated_at`.

**lead_activities** — `id`, `lead_id`, `actor_user_id` (nullable for system), `activity_type` (`note`|`call`|`email`|`whatsapp`|`status_change`|`assignment`|`follow_up`), `body`, `due_at`, `completed_at`, `metadata` (jsonb), `created_at`. Immutable except follow-up completion.

**tax_rules** — `id`, `name`, `rate_percent`, `is_active`, `effective_from`, `effective_to`. _One clearly fake, flagged rule for testing; real values come from REQ-011 before launch._

**quotations** — `id`, `quote_number` (unique; format TBD — REQ-012), `revision` (int), `lead_id`, `customer_id`, `status`, `currency` (default per REQ-011), `valid_until`, `subtotal`, `discount_total`, `tax_total`, `grand_total`, `terms`, `notes`, `created_by`, `approved_by`, `approved_at`, `sent_at`, `calculation_version`, timestamps. Totals are stored for audit but **recomputed and verified on every write**.

**quotation_items** — `id`, `quotation_id`, `line_no`, `product_id` (nullable), `item_name` (snapshot), `description`, `quantity`, `unit`, `unit_price` (snapshot), `discount_amount`, `tax_rule_id` (nullable), `tax_rate_percent` (snapshot), `line_total`.

**jobs** _(career openings)_ — `id`, `title`, `slug`, `department`, `location`, `employment_type`, `description`, `status` (`draft`|`open`|`closed`), `published_at`, `closes_at`, `created_by`, timestamps.

**applications** — `id`, `job_id`, `full_name`, `phone`, `email`, `experience_band`, `resume_file_id` (private file), `status` (`new`|`reviewing`|`shortlisted`|`rejected`|`hired` — Proposed), `internal_notes`, `reviewed_by`, `consent_given_at`, `submission_id`, `created_at`, `updated_at`.

**Calculator storage:** none for now; the calculator is configuration-driven (dummy constants until REQ-002 is answered).

Indexes (Proposed): `leads(owner_user_id, status)`, `leads(created_at)`, `leads(phone)`, `lead_activities(lead_id, created_at)`, `quotations(status)`, `quotations(customer_id)`, `products(category_id, is_active)`, `applications(job_id, status)`, `audit_logs(entity_type, entity_id)`, `audit_logs(created_at)`.

## 11. Authentication and authorization flow — APPROVED (Option D, 11 Dec 2026)

**Division of work**

| Supabase Auth does                                       | Express does                                                                  |
| -------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Stores password hashes, verifies passwords               | Receives the login form, calls Supabase with the **server-side** key          |
| Sends invite and password-reset emails (via custom SMTP) | Creates its own **session** and sets the cookie                               |
| Email verification, optional TOTP MFA (P2)               | Checks session, `profiles.is_active` and role/permission on **every** request |
| Bans/disables an auth user                               | Enforces absolute and idle session limits, per-device revoke, audit log       |

**Flow**

1. `POST /api/v1/auth/login` (same domain as the SPA). Express rate-limits, validates, and asks Supabase Auth to verify email + password. The Supabase tokens are used only inside this request and then discarded (or kept server-side only if MFA is pending); they are **never sent to the browser**.
2. Express checks that a `profiles` row exists and `is_active = true`. Otherwise the answer is the same generic "Invalid email or password".
3. Express creates a `sessions` row and sets the cookie `__Host-sid` = random 256-bit value (only its SHA-256 is stored), flags `HttpOnly; Secure; SameSite=Strict; Path=/`, no `Domain`.
4. Every protected request: `cookie → session lookup → idle/absolute expiry check → profile active check → authorize(permission) → resource scope check`. Session value is rotated periodically; rotated SHA-256 hashes are retained server-side so values are accepted only during the short grace window (parallel requests), and reuse outside that window revokes the session.
5. `POST /auth/logout` revokes the session. Password change/reset or user disable revokes **all** sessions of that user. A user can see and revoke their own devices (P1).
6. CSRF: `SameSite=Strict` + Origin/Referer check (fail closed) + required custom header on every state-changing request (Security §12).
7. Invites: an authorised user calls `POST /users` → Express creates an unconfirmed Supabase user, inactive `profiles` row and hashed one-hour invite token in one controlled operation (with compensation if the DB/audit step fails). The token is returned once in the URL fragment so it is not sent in HTTP requests or server access logs; `/auth/accept-invite` consumes it and activates the profile after the invitee chooses a password. Until custom SMTP is configured, an authorized administrator must distribute the returned link through a trusted channel.
8. **Sign-ups are disabled in Supabase.** A valid Supabase user without an active `profiles` row cannot enter.

Authorization remains permission-based and server-side (map in code; scope helpers own/team/all). The browser needs no Supabase library for auth, and the client must not call Supabase directly.

Consequences: session code is ported in design from the existing Drimora project (per-device sessions, rotation, reuse detection, URL/query redaction) but rewritten for Postgres with a hard absolute lifetime, an idle timeout, and atomic `UPDATE ... RETURNING` rotation covered by a parallel-refresh test.

## 12. File storage strategy — PENDING APPROVAL

- Storage behind an adapter (`storageService`) with two logical areas: **public** (product images, award images) and **private** (resumes, future customer documents).
- Development: local disk outside the web root. Production: S3-compatible object storage (provider TBD) or persistent server volume if hosting is single-node.
- Uploads: multipart via a vetted library with size caps, MIME sniffing by content (not extension), random storage keys, no user-supplied paths, optional antivirus scan hook.
- Private files are served only through authenticated endpoints that check permission, or via short-lived signed URLs. Never directly from a public directory.
- DB `files` table holds metadata; deletion removes metadata and object.
- Supabase Storage is an allowed backend behind the adapter: private buckets only for resumes and customer files, accessed through the Express server with the secret key (never from the browser); a public bucket only for product/award images. Final choice remains open.

## 13. PDF generation strategy — PENDING APPROVAL

Quotation PDFs must be deterministic and server-generated from stored data (never from client-posted totals).

| Option                                                        | Pros                                      | Cons                                               |
| ------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------- |
| **PDFKit** (programmatic)                                     | Pure Node, light, no browser              | Layout is manual code                              |
| Headless Chromium (e.g. Puppeteer) rendering an HTML template | Same HTML/CSS skills, faithful typography | Heavy dependency, memory, deployment complexity    |
| Client-side PDF                                               | No server cost                            | Not authoritative; inconsistent; unsafe for totals |

**Recommendation (Proposed):** server-side **PDFKit** for MVP given simple tabular layout; reassess if design needs exceed it. PDF layout awaits REQ-028. The in-app "PDF preview" is rendered by the same server endpoint (`GET /quotations/:id/pdf`).

## 14. Email and WhatsApp integration boundaries

- **Email (P2, REQ-017):** `mailService` adapter (SMTP or provider SDK). Used for password reset (P1), enquiry notification (P2), quotation delivery (P2). Templates stored in code. No emailing of passwords, ever.
- **WhatsApp click-to-chat (P1):** purely frontend link `https://wa.me/<number>?text=<encoded>`; number from client-supplied public config; no backend involved.
- **WhatsApp Business API (P2, pending REQ-005):** backend adapter + webhook endpoint with signature verification; credentials only in environment variables; message and consent logging; templates managed by provider. Not started until scope is confirmed.

## 15. Environment variables

Documented in `.env.example` with **placeholders only**. Server variables are validated at boot (the process must fail fast if required values are missing or malformed).

| Variable                                                                                                                     | Purpose                                                       | Notes                                                        |
| ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------ |
| `NODE_ENV`                                                                                                                   | `development` \| `test` \| `production`                       |                                                              |
| `PORT`                                                                                                                       | API port                                                      |                                                              |
| `CLIENT_ORIGIN`                                                                                                              | Allowed CORS origin(s)                                        | Exact origins, no wildcard in production                     |
| `DATABASE_URL`                                                                                                               | Supabase Postgres connection string for restricted app role   | Secret; runtime only; must not bypass RLS                    |
| `MIGRATION_DATABASE_URL`                                                                                                     | Privileged direct Postgres connection for Prisma CLI          | Secret; migrations only; never used by API runtime           |
| `DB_SSL`                                                                                                                     | Enable TLS to DB                                              |                                                              |
| `SUPABASE_URL`                                                                                                               | Project URL                                                   | Not secret                                                   |
| `SUPABASE_PUBLISHABLE_KEY`                                                                                                   | `sb_publishable_…` key (used by the server for sign-in calls) | Public by design; still not shipped to the client            |
| `SUPABASE_SECRET_KEY`                                                                                                        | `sb_secret_…` key (admin API, invites, bans)                  | **Secret; server only; bypasses RLS**                        |
| `SUPER_ADMIN_EMAIL`, `SUPER_ADMIN_NAME`, `SUPER_ADMIN_PASSWORD`                                                              | One-time bootstrap process inputs                             | Temporary shell environment only; never persist or log       |
| `SESSION_COOKIE_NAME`                                                                                                        | Default `__Host-sid`                                          |                                                              |
| `SESSION_IDLE_MINUTES`, `SESSION_ABSOLUTE_DAYS`                                                                              | Idle and hard session limits                                  | Values TBD (proposed 30 min / 30 days)                       |
| `COOKIE_SECURE`                                                                                                              | Must be `true` for the `__Host-` session cookie               | `false` is rejected; localhost development still uses Secure |
| `ALLOW_DUMMY_DATA`                                                                                                           | `true` only in dev/staging; production must be `false`        | Launch gate (§21)                                            |
| `SHOW_DEMO_BADGE`                                                                                                            | Show "demo data" label in UI/PDF while dummy data is active   |                                                              |
| `STORAGE_DRIVER`, `STORAGE_LOCAL_PATH`, `STORAGE_BUCKET`, `STORAGE_ENDPOINT`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`     | File storage                                                  | Keys are secret                                              |
| `MAX_UPLOAD_MB`                                                                                                              | Upload cap                                                    |                                                              |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`                                                              | Email                                                         | Pending REQ-017                                              |
| `WHATSAPP_NUMBER`                                                                                                            | Public click-to-chat number (digits)                          | Not secret; client-supplied                                  |
| `WHATSAPP_API_TOKEN`, `WHATSAPP_WEBHOOK_SECRET`                                                                              | Business API                                                  | Pending; secret                                              |
| `LOG_LEVEL`                                                                                                                  | Logging verbosity                                             |                                                              |
| `RATE_LIMIT_*`                                                                                                               | Rate limit tuning                                             |                                                              |
| Client (`VITE_*`): `VITE_API_BASE_URL` (normally `/api/v1`), `VITE_SITE_URL`, `VITE_WHATSAPP_NUMBER`, `VITE_SHOW_DEMO_BADGE` | Public build-time values                                      | **Never put secrets in `VITE_*` — they ship to browsers**    |

## 16. Environments

| Environment        | Purpose                                 | Data                                                      |
| ------------------ | --------------------------------------- | --------------------------------------------------------- |
| Development        | Local work                              | Dev Supabase project (or local Supabase), dummy data only |
| Test               | Automated tests (CI)                    | Ephemeral DB per run                                      |
| Staging (Proposed) | Client review, pre-release verification | Anonymised/synthetic; never production personal data      |
| Production         | Live                                    | Real data; restricted access                              |

Each environment uses its **own** Supabase project and keys; production keys are never used elsewhere.

## 17. Deployment architecture and CI/CD — PENDING APPROVAL (REQ-016)

Proposed shape: static client assets served from a CDN/static host (or by a web server such as Nginx) and the Express API as a container or process-managed service behind **one reverse proxy and one domain** (SPA at `/`, API at `/api`) so the session cookie is first-party and CORS is not needed in production; Supabase for database/auth with its automated backups; object storage for files.

CI (Proposed, host-agnostic; example provider GitHub Actions): on every pull request run install (lockfile-frozen), lint, unit tests, integration tests with an ephemeral DB, build, `npm audit` (reported, with triage rules). On merge to main: build artifacts and deploy to staging; production deploy by manual approval. Database migrations run as an explicit, reviewable step with a rollback plan.

## 18. Logging, monitoring, backups and error handling

- **Logging:** structured JSON logs (Pino-style), request ID, no passwords/tokens/personal data bodies; separate audit log table for sensitive business actions.
- **Monitoring:** `/health` (liveness) and `/ready` (DB check); uptime monitoring and error tracking (provider pending); alerts for 5xx rate, auth-failure spikes, disk/DB capacity.
- **Backups:** automated daily DB backups with point-in-time recovery if the Supabase plan supports it (plan and retention to be confirmed, REQ-031, and checked against current Supabase docs before launch); file storage versioning or backup; restore tested at least before launch and periodically (targets in `SECURITY_AND_ACCESS.md` §19).
- **Error handling:** central error middleware maps known errors to codes; unknown errors return a generic 500 with `requestId`; details only in logs. `unhandledRejection`/`uncaughtException` handlers log and exit for supervisor restart. Frontend has a global error boundary.

## 19. Scalability and maintainability

- Stateless API (tokens, no in-memory sessions) enables horizontal scaling; rate-limit store becomes shared (e.g. Redis) when running more than one instance.
- Pagination everywhere; indexes per §10; avoid N+1 queries.
- Module-per-domain layout; shared validation schemas; one place for permission map and tax/pricing logic.
- Dependencies are minimised and recorded (`Rules.md` §7). Recommended initial libraries and the clear requirement each solves:

| Library (Proposed)                                 | Requirement                                                                        |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `react-router`                                     | Client routing                                                                     |
| `tailwindcss`                                      | Styling (confirmed as "when appropriate")                                          |
| `zod` or `joi` (one only)                          | Request/response validation schemas (JavaScript-compatible)                        |
| `helmet`                                           | Security headers                                                                   |
| `cors`                                             | CORS control                                                                       |
| `express-rate-limit`                               | Abuse prevention                                                                   |
| `zod`                                              | Request validation                                                                 |
| `pino` (+ `pino-http`)                             | Structured logging                                                                 |
| `prisma` + `@prisma/client`                        | DB access and migrations                                                           |
| `@supabase/supabase-js` (server only)              | Supabase Auth admin/verification calls                                             |
| `cookie-parser`                                    | Read the session cookie                                                            |
| `multer` (or equivalent)                           | Multipart uploads                                                                  |
| `pdfkit`                                           | Quotation PDFs                                                                     |
| `vitest` + React Testing Library                   | Frontend tests                                                                     |
| `axe-core`                                         | Automated accessibility checks for component/layout showcases (WCAG 2.2 AA target) |
| `supertest` + test runner                          | API tests                                                                          |
| `react`, `react-dom`                               | UI library (confirmed stack)                                                       |
| `vite`                                             | Build tool and dev server (confirmed stack)                                        |
| `react-router-dom`                                 | Public/staff route table and auth/permission guards                                |
| `@vitejs/plugin-react`                             | React support in Vite (JSX, fast refresh)                                          |
| `@tailwindcss/vite`                                | Tailwind CSS integration for Vite                                                  |
| `eslint`, `@eslint/js`, `globals`                  | Linting and environment globals                                                    |
| `eslint-plugin-react`, `eslint-plugin-react-hooks` | React and Rules-of-Hooks lint rules (Rules §4)                                     |
| `eslint-plugin-jsx-a11y`                           | Accessibility lint rules (WCAG 2.2 AA target, NFR-02)                              |
| `eslint-config-prettier`                           | Stops ESLint and Prettier from conflicting                                         |
| `prettier`                                         | Code formatting                                                                    |
| `dotenv`                                           | Local env loading                                                                  |

Any library not in this list needs a documented purpose before adoption (`Rules.md` §7).

## 20. Decisions status (summary)

| #   | Decision                                                                               | Status                                                    |
| --- | -------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Database                                                                               | Done: Supabase (D-01)                                     |
| 2   | Auth mechanism                                                                         | Done: Supabase Auth + Express session cookie (D-02, D-03) |
| 3   | Data access: Prisma ORM                                                                | Confirmed (18 Dec 2026); development DB verified (23 Dec 2026); production pending |
| 4   | SEO rendering: Option B + A                                                            | Pending approval                                          |
| 5   | File storage provider and PDF engine                                                   | Pending approval                                          |
| 6   | Email provider (custom SMTP is required for production, REQ-017); hosting/CI (REQ-016) | Pending                                                   |
| 7   | Roles and permissions                                                                  | Provisional (REQ-015)                                     |
| 8   | Quotation numbering/tax approach                                                       | Dummy now; real REQ-011/012 before launch                 |

## 21. Dummy-data strategy (approved 11 Dec 2026)

Goal: complete the whole site and staff app with dummy data, then swap in real data without rewriting code.

- **Where dummy data lives (only here):** `client/src/content/dummy/` (public content, placeholder images), `server/src/db/seeds/dummy/` (database seeders, one file per module), calculator/pipeline/tax configuration marked dummy. Components contain no business copy or numbers.
- **Flagging:** database rows carry `is_dummy = true`; config files carry `"dummy": true`; the UI shows a small "Demo data" label when `SHOW_DEMO_BADGE=true`; quotation PDFs built on dummy data show a "DEMO" watermark.
- **Look of dummy values:** `example.com` emails, phone `0000000000` style numbers, sample names such as "Sample Person 1", generated neutral SVG placeholder images, fake registration numbers that cannot be mistaken for real ones. No real people, brands, GST/CIN numbers, certificate IDs, or text/images copied from the reference site.
- **Replacement:** real data arrives through the admin screens (database content) or by replacing the content files (public pages). `docs/DUMMY_DATA_REGISTER.md` lists every dummy item, where it lives and who supplies the real value.
- **Launch gate (URJ-073):** production must have `ALLOW_DUMMY_DATA=false`; a check fails the build/deploy if any `is_dummy` row exists, if dummy packs are imported in a production bundle, or if dummy staff users exist. Production bootstrap creates the real Super Admin only.
- **Staff test users** in dev/staging are dummy accounts created through the same invite flow; they are never copied to production.
