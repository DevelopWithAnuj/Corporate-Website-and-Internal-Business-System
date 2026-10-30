# Security and Access Model

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 04 of 07 · `docs/SECURITY_AND_ACCESS.md`
**Status:** Draft v0.1 — **all roles, permissions and thresholds are provisional until approved by the client (REQ-015).**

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

Mechanism **pending approval** (`TECHNICAL_ARCHITECTURE.md` §11). Proposed requirements regardless of mechanism:

- Email + password for staff. No public registration; accounts created by an authorised user.
- **Access token** short-lived (~15 min), held **in JavaScript memory only** — never `localStorage`/`sessionStorage`. **Refresh token** in an `HttpOnly`, `Secure`, `SameSite=Strict` cookie restricted to the auth path, rotated on every use, stored hashed; reuse of a rotated token revokes the whole token family and forces re-login.
- Absolute session lifetime (value `TBD`, proposed ≤ 30 days for refresh) and idle timeout for the staff app (`TBD`, proposed 30 min of inactivity).
- Logout revokes the refresh family. Password change/reset revokes all sessions for that user. Disabling a user (`is_active=false`) takes effect immediately for new requests (access token validity is re-checked against user state on sensitive routes or tokens are kept very short).
- Generic login errors ("Invalid email or password"); constant-time comparison; no user enumeration via timing or messages.
- Account lockout after repeated failures (proposed 5 failures → temporary lock with exponential backoff), combined with IP and account rate limits.
- MFA (TOTP) for Super Admin and Administrator — **Proposed, P2**; decision with client.

## 4. Role-based access control (RBAC)

### 4.1 Proposed roles (provisional)

| Role | Intended use |
|---|---|
| **Super Admin** | Owner-level: security settings, users of all roles, audit logs, all data |
| **Administrator** | Operational admin: staff accounts (below Super Admin), products, configuration, all CRM/quotation data |
| **Sales Manager** | Team lead: team leads/customers/quotations, assignments, approvals (if confirmed) |
| **Sales Executive** | Individual seller: own leads/customers/quotations |
| **HR** | Careers: jobs and applications only |

Permissions live in one server-side permission map (e.g. `leads:read:own`, `leads:read:team`, `leads:read:all`). Roles are bundles of permissions. Adding or changing a role is a reviewed code change plus a doc update.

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
| Auth | `/login`, reset | `POST /auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password` |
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

- Hash with **Argon2id** (memory-hard) using current recommended parameters, or bcrypt with cost ≥ 12 if Argon2 is unavailable; unique salt per hash (handled by the library). Optional pepper from env.
- Password policy: minimum 12 characters, check against a common-password list, no composition gimmicks; allow passphrases and password managers; maximum length sane (e.g. 128) to avoid DoS.
- Never log, email, or display passwords. Initial passwords are one-time and `must_change_password=true`.
- **Recovery:** `forgot-password` always responds identically whether or not the email exists; sends a single-use, high-entropy token (stored hashed, expires in ~30 min); reset revokes all sessions and notifies the account email. Rate limited per IP and per account. Requires email provider (REQ-017); until then admins reset passwords via an audited action.
- Super Admin bootstrap is a one-time CLI script reading credentials from the environment/prompt, not a hardcoded default account.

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
- **CSRF:** API uses bearer access tokens in headers (not automatically sent by browsers), which is not CSRF-prone. The only cookie-authenticated endpoints (`/auth/refresh`, `/auth/logout`) are protected by `SameSite=Strict`, an Origin/Referer check, and a required custom header. If the team chooses server-side session cookies instead, add CSRF tokens (double-submit or synchroniser) to all state-changing routes.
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
| Database backups | Automated daily; point-in-time recovery if provider supports; retain 30 days (tunable); encrypted; stored separately from primary | Proposed |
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
