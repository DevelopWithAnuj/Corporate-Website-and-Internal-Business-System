# Security and Access Model

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 04 of 07 · `docs/SECURITY_AND_ACCESS.md`
**Status:** Draft v0.2 (11 Dec 2026) — Supabase Auth with Express-managed sessions approved (D-02, D-03). **Roles, permissions and thresholds remain provisional until approved by the client (REQ-015).**

Labels follow `PRD.md` §0. Values written `TBD` are undecided and must not be guessed in code.

---

## 1. Principles

1. **Backend is the authority.** Frontend route guards and hidden buttons are usability features, not security. Every protected endpoint checks identity, permission and resource ownership on the server; the database enforces integrity (foreign keys, unique and check constraints, least-privilege DB account).
2. **Deny by default.** A route without an explicit permission declaration is rejected in tests (see §20).
3. **Least privilege** for users, DB accounts, API keys and storage credentials.
4. **Defence in depth:** validation, authorisation, output encoding, headers, rate limits, logging, backups.
5. **Don't trust the client:** roles, user IDs, prices, totals and statuses are never taken from request bodies without server-side verification.
6. **Minimise personal data** and expose it only to roles that need it.

## 2. Assets and main threats (summary)

| Asset | Threats | Primary controls |
|---|---|---|
| Staff accounts | Credential stuffing, phishing, session theft | Strong hashing, lockout, rate limits, short-lived tokens, refresh rotation |
| Leads/customers (personal data) | Unauthorised access, scraping, leakage | RBAC + ownership scoping, audit logs, pagination limits, privacy controls |
| Quotations/pricing | Tampering, unauthorised discounts | Server-side totals, approval controls, immutability after issue, audit |
| Resumes/applications | Exposure, malware upload | Private storage, type/size checks, scan hook, authenticated download |
| Secrets | Leak via repo/logs/client bundle | Env-only secrets, no `VITE_` secrets, scanning |
| Availability | Spam/DoS | Rate limiting, request size limits, caching of public GETs |

## 3. Authentication and session management

Approved design (Option D, `TECHNICAL_ARCHITECTURE.md` §11): **Supabase Auth checks the password; the Express server issues and controls the session.**

- Staff sign in with **email + password only** (no Google/GitHub). No public registration; Supabase sign-ups are disabled; accounts are created by invitation.
- **The browser never receives a Supabase token** and never uses `supabase-js` for auth. It holds one cookie: `__Host-sid`, a random 256-bit value, flags `HttpOnly; Secure; SameSite=Strict; Path=/`, no `Domain`. Only its SHA-256 is stored server-side. Nothing sensitive goes in `localStorage`/`sessionStorage`.
- **Per-device sessions** (`sessions` table). Periodic rotation of the cookie value with a short grace window for parallel requests; reuse of an old value outside the window revokes that session.
- **Limits:** idle timeout (`TBD`, proposed 30 min) and an **absolute lifetime that refresh never extends** (`TBD`, proposed 30 days). Sessions expire server-side; a cleanup job deletes old rows.
- **Immediate revocation:** logout revokes one session; password change/reset and user disable revoke **all** sessions of that user; every request re-checks `profiles.is_active`.
- Login errors are generic ("Invalid email or password"); no user enumeration through messages or timing (do the same amount of work for unknown emails).
- **Lockout without self-DoS:** throttle by account **and** IP with progressive delays instead of a fixed hard lock that anyone can trigger on someone else's account; admins can unlock. Limits are tuned for a shared office IP (a staff team behind one address must not block each other).
- Super Admin and Administrator **MFA (TOTP) is P2**; keep two Super Admin accounts so one lost device cannot lock the system out; document recovery. Whether Supabase provides backup codes was not confirmed.

## 4. Role-based access control (RBAC)

### 4.1 Proposed roles (provisional)

| Role | Intended use |
|---|---|
| **Super Admin** | Owner-level: security settings, users of all roles, audit logs, all data |
| **Administrator** | Operational admin: staff accounts (below Super Admin), products, configuration, all CRM/quotation data |
| **Sales Manager** | Team lead: team leads/customers/quotations, assignments, approvals (if confirmed) |
| **Sales Executive** | Individual seller: own leads/customers/quotations |
| **HR** | Careers: jobs and applications only |

Roles are stored only in `profiles.role` (server side). **Never read a role from Supabase `user_metadata`** (a signed-in user can edit it), and do not use `app_metadata` for live decisions because it changes only when a token refreshes. Permissions live in one server-side permission map (e.g. `leads:read:own`, `leads:read:team`, `leads:read:all`). Roles are bundles of permissions. Adding or changing a role is a reviewed code change plus a doc update.

### 4.2 Role–permission matrix (provisional)

Legend: **✔** all records · **T** own team's records (users whose `manager_id` is this user, plus own) · **O** own/assigned records only · **R** read-only · **—** no access · **\*** depends on a pending decision (noted below).

| Capability | Super Admin | Administrator | Sales Manager | Sales Executive | HR |
|---|---|---|---|---|---|
| Sign in to staff app | ✔ | ✔ | ✔ | ✔ | ✔ |
| Create / disable users | ✔ | ✔ (not Super Admin) | — | — | — |
| Assign roles | ✔ | up to Sales/HR roles | — | — | — |
| Reset another user's password | ✔ | ✔ (not Super Admin) | — | — | — |
| View audit logs | ✔ | R | — | — | — |
| System configuration (pipeline stages, tax rules, thresholds) | ✔ | ✔ | — | — | — |
| Products: view (staff) | ✔ | ✔ | R | R | — |
| Products: create/edit/deactivate | ✔ | ✔ | — | — | — |
| Product list price / price visibility | ✔ | ✔ | —* | — | — |
| Leads: view | ✔ | ✔ | T | O | — |
| Leads: create manually | ✔ | ✔ | ✔ | ✔ | — |
| Leads: edit / add activity | ✔ | ✔ | T | O | — |
| Leads: assign / reassign | ✔ | ✔ | T | — | — |
| Leads: delete (soft) | ✔ | ✔ | — | — | — |
| Leads: export | ✔ | ✔ | T* | — | — |
| Customers: view / edit | ✔ | ✔ | T | O (linked to own leads) | — |
| Quotations: create / edit draft | ✔ | ✔ | T | O | — |
| Quotations: view / download PDF | ✔ | ✔ | T | O | — |
| Quotations: approve | ✔* | ✔* | T* | — | — |
| Quotations: mark sent | ✔ | ✔ | T | O (only after approval if required) | — |
| Discount/price override above threshold | ✔* | ✔* | T* | — | — |
| Quotations: delete | ✔ (draft only) | ✔ (draft only) | — | — | — |
| Calculator (staff use) | ✔* | ✔* | ✔* | ✔* | — |
| Jobs: create/edit/close | ✔ | ✔ | — | — | ✔ |
| Applications: view / change status | ✔ | —* | — | — | ✔ |
| Resume download | ✔ | —* | — | — | ✔ |
| Dashboard | ✔ (global) | ✔ (global) | ✔ (team) | ✔ (own) | ✔ (HR widgets) |

**Pending decisions behind `*`:** quotation approval and who approves (REQ-004); discount thresholds (`TBD`); calculator audience (REQ-025); whether Administrators may access applications (default here: no, to minimise exposure of candidate data); whether Sales Managers can see list prices or export (default: no export without approval).

**Tenancy of "team":** defined by `users.manager_id`. If the client has no teams, "T" collapses to "all sales users" or to "O" — decide in REQ-015.

## 5. Public and protected routes

| Route group | Frontend | Backend |
|---|---|---|
| Public pages (`/`, `/about`, `/products…`, `/careers`, `/contact`) | open | public read endpoints: `GET /products`, `GET /product-categories`, `GET /jobs?status=open` — return only active/published, public-safe fields |
| Public submissions | forms | `POST /enquiries`, `POST /applications` — validated, rate-limited, bot-resistant, no auth |
| Auth | `/login`, `/forgot-password`, `/reset-password`, `/accept-invite` | `POST /auth/login`, `/auth/logout`, `GET /auth/me`, `POST /auth/forgot-password`, `/auth/reset-password`, `/auth/accept-invite` |
| Staff app `/app/*` | `RequireAuth` + `RequirePermission` for UX | **Every** `/api/v1/*` route other than the public ones above requires `authenticate` + `authorize(permission)` |
| Health | — | `/health`, `/ready` — no sensitive data |

The staff area (`/app/*`) and CRM routes send `X-Robots-Tag: noindex` and are excluded from the sitemap.

## 6. Backend authorization requirements

1. Each route declares required permission(s); a startup/test check fails if a non-public route lacks one.
2. Resource checks in services: after load, verify the actor may access that specific record (own/team/all). Use 404 for records outside scope.
3. List endpoints apply scope filters **in the query**, never by filtering after fetching all rows.
4. Mass-assignment protection: only allow-listed fields can be written; `role`, `ownerUserId`, `status` changes go through dedicated, permission-checked actions.
5. Privilege-escalation checks: users cannot grant a role above their own, cannot modify Super Admin accounts unless Super Admin, cannot deactivate the last active Super Admin.
6. Sensitive actions re-verify current user state from the DB (active, role) rather than trusting token claims alone.
7. Authorisation decisions for denied sensitive actions are written to the audit log.
8. Database: application connects with a least-privilege role (no superuser, no DDL at runtime); migrations run with a separate privileged role.

## 7. Password storage and account recovery

- **Supabase Auth stores and verifies passwords** (hashing is Supabase's job; we do not store or hash passwords). Configure the password policy in Supabase: minimum 12 characters, leaked-password protection if the plan offers it (check availability), generous maximum length.
- Never log, email or display passwords. Invites use a one-time link; the invitee sets the password on first use (`must_change_password` for any admin-set temporary value).
- **Recovery** is Supabase's reset email, delivered through **custom SMTP** (Supabase's built-in email is limited to 2 messages per hour, only to project team addresses, and is not for production). The reset link lands on our `/reset-password` page; the new password is set **through the Express server**, which then revokes all sessions of that user and writes an audit entry.
- Responses to forgot-password are identical whether or not the email exists, and the work done does not reveal it (send in the background); add a per-email cooldown so an inbox cannot be flooded.
- Redirect URL allow-list in Supabase contains exact URLs only (no wildcards).
- Super Admin bootstrap is a one-time CLI script that creates the user via the Supabase admin API plus the `profiles` row; no default credentials.

## 8. Request validation and security controls

- Schema validation on all inputs (body, query, params); reject unknown fields; strict types and bounds; normalise before validating.
- JSON body size limit (e.g. 100 KB default; larger only on specific upload routes); `Content-Type` enforcement.
- Output encoding for any rendered text (React escapes by default; PDFs/emails escape explicitly).
- Server-side recomputation of all money values (§16).
- Pagination caps; no unbounded queries; sort/filter fields allow-listed.
- Trust proxy configured correctly so IP-based controls use the real client IP.
- Dependency and secret scanning in CI (§20).

## 9. Rate limiting and abuse prevention

| Endpoint class | Proposed limit (tunable) |
|---|---|
| Login | 5 attempts / 15 min per account+IP, plus global IP cap |
| Forgot/reset password | 3 / hour per account and per IP |
| Public enquiry / application submit | 5 / 15 min per IP; dedupe by `submissionId` |
| Public read APIs | generous per-IP cap; cacheable |
| Authenticated API | per-user cap |
| File upload | Lower cap and size limit |

Additional abuse controls for public forms: hidden honeypot field, minimum time-to-submit check, optional CAPTCHA provider (decision pending; privacy impact to review), duplicate detection, and payload length limits. When running multiple server instances, use a shared store for counters.

## 10. CORS and security headers

- **CORS:** allow-list of exact origins from `CLIENT_ORIGIN`; no `*` with credentials; restrict methods and headers; preflight cached modestly.
- **Headers** (via `helmet` plus tuning): `Strict-Transport-Security` (production), `Content-Security-Policy` (default-src 'self'; allow only required origins; no inline script — tune for Vite build), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (disable unused features), frame protection (`frame-ancestors 'none'`), `Cross-Origin-Opener-Policy`. Remove `X-Powered-By`.
- HTTPS everywhere in production; redirect HTTP→HTTPS; cookies `Secure`.
- Third-party scripts (analytics, chat widgets, fonts) require explicit approval; fonts are self-hosted by default.

## 11. SQL and NoSQL injection protection

- Only parameterised queries or the query builder; no string concatenation into SQL. Dynamic identifiers (sort columns) come from allow-lists.
- If MongoDB were chosen instead: reject operator-bearing input (`$`-prefixed keys), cast types explicitly, use a sanitising schema layer. (Current recommendation is PostgreSQL.)
- DB account has only the privileges the app needs.
- Test suite includes injection payload cases on search/filter parameters.

## 12. Cross-site scripting and CSRF

- **XSS:** React's default escaping; ban `dangerouslySetInnerHTML` unless sanitised and approved; strict CSP; validate and escape user text in PDFs/emails; do not store HTML. Uploaded SVGs are disallowed or sanitised (prefer disallowed). Set correct `Content-Type` and `nosniff` for downloads; serve user uploads from a separate path/origin with `Content-Disposition` as appropriate.
- **CSRF:** the session is a cookie, so every state-changing request (POST/PUT/PATCH/DELETE) must pass **all** of: `SameSite=Strict` cookie, an Origin (or Referer) check against the allowed origin that **fails closed** when both are missing, and a required custom header (e.g. `X-Requested-With`). Add synchroniser tokens if cross-site embedding is ever needed. Because of `SameSite=Strict`, opening the site from an email link may need one reload before the session cookie is sent; this is accepted.
- Clickjacking prevented by `frame-ancestors`.

## 13. Secure file uploads and private document access

- Allow-list of types and size per upload class: resumes — PDF only, 10 MB (proposal; REQ-027); product images — JPEG/PNG/WebP, size cap, re-encoded server-side where practical.
- Validate by content (magic bytes), not just extension or client MIME type; reject archives, executables, scripts, SVG.
- Random server-generated storage keys; never use client filenames in paths; store original name as metadata only (sanitised on display).
- Store outside the web root; **private** files (resumes, customer documents) never served statically. Access via authenticated endpoint with permission check or short-lived signed URL; audit each resume download.
- Optional antivirus/malware scanning hook before making files available; quarantine on failure.
- Public uploads (applicants) are rate limited; orphaned uploads are cleaned up.
- Deleting a record deletes its files per retention rules (§15, §19).

## 14. API secrets and environment variables

See `TECHNICAL_ARCHITECTURE.md` §15 and `Rules.md` §8. Key rules: secrets only in env/secrets manager; separate per environment; rotate on suspected exposure and on staff changes; `VITE_*` values are public by definition; secret scanning in CI and pre-commit; no secrets in logs, URLs, error messages, or docs; webhook endpoints verify signatures.

## 15. Customer information and privacy

- Collect only needed fields (name, phone, email, message; resumes for jobs). Show a short consent/privacy notice on forms and record `consent_given_at`.
- Applicable data-protection obligations (for India, including the Digital Personal Data Protection Act, 2023, and any sector rules) must be **confirmed with legal counsel (REQ-019)**; this document does not provide legal advice.
- Access to personal data is role-scoped (§4); lists are paginated; bulk export is restricted and audited.
- Mask or truncate personal data in logs; store IPs hashed where feasible.
- Provide a process for access, correction and deletion requests (owner: client; support tooling: Administrator).
- Production data is never copied to development/staging without anonymisation.
- Publish a privacy policy page before launch (content from client/counsel).
- Third-party processors (email, storage, hosting) are listed and covered by agreements (client responsibility).

## 16. Quotation approval and price-change controls

*Behaviour depends on REQ-004, REQ-011, REQ-012; the following are Proposed controls.*

- **Totals are computed only on the server** from line items and configured tax rules; client-provided totals are ignored. Rounding rule and currency come from configuration (`TBD`).
- Line items **snapshot** product name, unit price and tax rate at creation; later catalogue changes never alter existing quotations.
- Quotation statuses follow an allowed-transition table enforced server-side. Issued (sent/accepted) quotations are **immutable**; changes create a new revision with a new approval cycle.
- Discount or price override above a configured threshold (`TBD`) requires approval by an authorised role; the approver cannot be the creator.
- Quotation numbers are generated by the server in a transaction; gaps and reuse are prevented; numbering format `TBD`.
- All creates, edits, approvals, status changes, price/discount overrides, PDF generation and downloads are audit-logged with before/after values.
- Product `list_price` changes are permissioned and audited; warn on large deviations.

## 17. Audit logs for sensitive actions

Log (append-only, who/what/when/where, redacted values): login success/failure, lockouts, password changes/resets, token reuse detection; user create/disable/role change; permission denials on sensitive actions; lead assignment/reassignment/deletion/export; customer edits; quotation create/edit/approve/send/override/delete and PDF download; product price changes; job create/close; application status changes and resume downloads; configuration changes.
Requirements: the application DB role can insert but not update/delete audit rows; entries carry `request_id`; no secrets or full personal payloads; viewable by Super Admin (read-only for Administrator); retention per §19.

## 18. Error responses

- Use the standard envelope (`TECHNICAL_ARCHITECTURE.md` §7). 500s return a generic message plus `requestId`. No stack traces, SQL text, file paths, library versions, or internal IDs in responses.
- Validation errors list field names and human-readable messages only.
- Auth errors are generic; authorisation failures use 403 or 404 (to hide existence) consistently.
- Frontend shows friendly messages and never renders raw server error objects.

## 19. Data retention, backups and recovery

| Item | Proposal | Status |
|---|---|---|
| Leads/customers | Retain while business relationship/legitimate need exists; period `TBD` | Pending REQ-019 |
| Applications/resumes | Short fixed period after decision (e.g. 6–12 months) — `TBD`; delete resume files on expiry | Pending REQ-019/022 |
| Audit logs | Minimum 12 months; longer for security events — `TBD` | Proposed |
| Application logs | 30–90 days | Proposed |
| Database backups | Automated daily; point-in-time recovery if the Supabase plan supports it; retain 30 days (tunable); encrypted; stored separately from primary. What the plan provides must be confirmed (REQ-031) | Proposed |
| File backups | Versioning or periodic copy | Proposed |
| Recovery targets | RPO ≤ 24 h (≤ 1 h with PITR); RTO ≤ 8 h — to be agreed | Proposed |
| Restore test | Before launch and at least every 6 months; results recorded | Proposed |

Deleted data in backups expires with the backup retention window; document this for privacy requests.

## 20. Security testing and acceptance criteria

**Automated (CI):** lint with security rules; dependency audit (fail on high/critical without documented exception); secret scanning; unit tests for permission map and pricing; API tests per §20.1.

**20.1 Required API tests per protected endpoint:** 401 without/with invalid/expired token; 403 for each role lacking permission; own/team/all scope behaviour; cross-user ID access denied; mass-assignment attempts ignored; injection payloads handled; validation errors; rate-limit triggers; error envelope contains no internals.

**Manual/pre-launch (URJ-066):** review of headers/CSP/CORS; upload abuse tests (oversize, wrong type, polyglot, path traversal); auth flow tests (lockout, token rotation/reuse, logout revokes); IDOR checks across leads/quotations/resumes; check logs for sensitive data; backup restore drill; review of `.env`/repo for secrets; dependency review.

**Acceptance criteria (launch gate):**
1. No unauthenticated access to any staff endpoint or private file (verified by test list).
2. No route lacks an explicit permission declaration.
3. Passwords stored only as strong hashes; no secret in repo or client bundle.
4. All inputs validated server-side; parameterised queries only.
5. Quotation totals independent of client input; issued quotations immutable.
6. Audit entries exist for every action in §17.
7. Backup restore demonstrated successfully.
8. Zero open critical/high findings; medium findings triaged with owners.
9. Roles/permissions matrix approved by the client and matches the implemented permission map.
10. No dummy data in production (launch gate URJ-073) and the Supabase checklist in §21 is complete.

---

## 21. Supabase and integration controls

Checks marked **(docs)** were confirmed against Supabase's published documentation on 11 Dec 2026; **(design)** items follow from our architecture; **(to verify)** items must be confirmed in the dashboard or docs before launch.

### 21.1 Supabase configuration checklist (URJ-020, re-checked in URJ-066)

| # | Control | Basis |
|---|---|---|
| S1 | Disable public sign-ups; create users only through the admin API/invites. Also deny entry in Express unless an active `profiles` row exists. | Setting is in the dashboard auth settings (**to verify** the exact current name); Express check is **(design)** |
| S2 | **Disable the Data API** (we never use it from the browser). Keep RLS on for every table anyway, with no permissive policies. Tables in an exposed schema without RLS are readable through the anon key. | **(docs)** |
| S3 | Use the new key types: `sb_publishable_…` and `sb_secret_…`. The secret key bypasses RLS and lives only in server env, never in the repo, `VITE_*`, logs or screenshots. Supabase states the legacy `anon`/`service_role` keys are being deprecated by the end of 2026. | **(docs)** |
| S4 | Express is the real gatekeeper: RLS will not catch a missing permission check, so each endpoint has role and scope tests. | **(design)** |
| S5 | Never trust `user_metadata` for roles; roles come from `profiles`. | **(docs)** |
| S6 | Custom SMTP before any real user; built-in email is 2 messages/hour and team-addresses only, custom SMTP starts at a low default (30/hour) that is adjustable under Auth rate limits. | **(docs)** |
| S7 | Supabase Auth has its own rate limits; a shared office IP and direct password guessing against Supabase bypassing our throttle are open risks: tune limits, consider CAPTCHA, monitor failed logins. | **(to verify)** exact per-IP limits |
| S8 | Separate Supabase project and keys per environment; dashboard access limited to named people with MFA; offboarding checklist. | **(design)** |
| S9 | Availability: Supabase outage blocks new logins (existing Express sessions keep working until expiry). Use a paid plan for production; confirm backup/PITR features and retention. | **(to verify)** plan details |

### 21.2 Integration risks (Supabase ↔ Express)

| # | Risk | Control |
|---|---|---|
| I1 | Linking users by email lets an email change give access to the wrong person. | Link by Supabase user UUID (`profiles.id`); email changes only by admin action. |
| I2 | Password reset in Supabase leaves Express sessions alive. | Passwords are changed through Express, which revokes all sessions; test it. |
| I3 | Disabled in one system, active in the other. | `profiles.is_active` checked on every request; disabling also bans the Supabase user. |
| I4 | MFA step (P2) holds Supabase tokens between password and TOTP. | Keep server-side only, encrypted, short TTL; a "pending MFA" session grants nothing. |
| I5 | User creation is two steps (Supabase user, then profile). | One service with compensation/reconcile job; test the failure path. |
| I6 | Cookie scope: a `Domain` attribute exposes it to sibling subdomains. | `__Host-` prefix, no `Domain`, `SameSite=Strict`. |
| I7 | XSS can still act as the user (HttpOnly only stops cookie theft). | Strict CSP, output escaping, no raw HTML, no third-party scripts. |

### 21.3 Risks when porting the Drimora session code

| # | Risk | Control |
|---|---|---|
| P1 | Mongo's atomic `findOneAndUpdate` rotation does not translate by copy. | Single `UPDATE … WHERE token_hash = $1 … RETURNING`; a test with parallel refreshes. |
| P2 | No automatic TTL in Postgres. | Scheduled cleanup of expired sessions. |
| P3 | Existing URL redaction hides path tokens but not query strings (`?code=`, `token_hash=`). | Redact sensitive query keys in request logs and error logs. |
| P4 | Mongo-specific error mapping (`CastError`, `11000`). | Map Postgres error codes (e.g. `23505`) to generic messages; never expose constraint names. |
| P5 | Fixed lockout can be abused and shared IPs hit limits. | Progressive throttling per account+IP, admin unlock, limits sized for offices. |
| P6 | The old design extends session life on every refresh. | Absolute lifetime cap plus idle timeout. |
| P7 | Grace window lets a just-rotated value work briefly. | Keep it short (about 10 s) and alert on reuse outside it. |
| P8 | Old tests rely on Mongo mocks. | New integration tests against a real test database. |

### 21.4 New controls needed beyond the Drimora code

Invite flow (one-time link, short expiry); privilege-escalation rules (§6); audit log with role changes, disables and logins (§17); admin unlock; last-Super-Admin protection; tests for every item above.

### 21.5 Acceptance (adds to §20)

Anon key cannot read or write any table (verified by an attempted call); sign-up via the Supabase API is refused; a Supabase user without an active profile cannot get a session; password reset ends every old session; a stolen-and-replayed rotated cookie revokes the session; production has `ALLOW_DUMMY_DATA=false`.
