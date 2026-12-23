# Product Requirements Document (PRD)

**Project:** URJAVYA POWER PRIVATE LIMITED — Corporate Website and Internal Business System
**Document:** 01 of 07 · `docs/PRD.md`
**Status:** Draft v0.3 — updated 23 Dec 2026: client-approved customer registration, email verification, and customer-owned project progress portal added alongside invite-only staff access.
**Last reviewed against reference site:** 11 Dec 2026 (see Appendix A for what was and was not inspected)

---

## 0. How to read this document

Every requirement carries one status label. Statuses must never be silently upgraded.

| Label         | Meaning                                                                                                                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Confirmed** | Stated explicitly in the client's master project brief.                                                                                                                                             |
| **Proposed**  | Reasonable suggestion by the planning team. Not approved by the client.                                                                                                                             |
| **Pending**   | Needs a client decision before it can be designed or built. Marked `TBD` where a value is missing.                                                                                                  |
| **Blocked**   | Cannot proceed until a named dependency is resolved.                                                                                                                                                |
| **Rejected**  | Explicitly decided against. (None yet.)                                                                                                                                                             |
| **Dummy**     | Placeholder content or data that lets the site be built end to end. Always clearly fake, flagged and centralised; must be replaced with real client data before launch (Rules §17, ticket URJ-073). |

Terminology used across all seven documents:

- **Public site** — the unauthenticated website visitors see.
- **Staff app** — the authenticated internal area (dashboard, CRM, quotations, HR tools). Also called "dashboard".
- **Customer portal** — authenticated customer account and staff-published solar project progress; separate from the staff app.
- **Lead** — a prospective customer enquiry. **Customer** — a person or organisation converted from a lead.
- **Quotation** — a priced proposal document issued to a lead or customer.
- **Job** — a career opening published on the Careers page (not an installation or work order). **Application** — a candidate's submission against a Job.
- **Reference site** — https://aspplgroup.com/ (a third-party site used for pattern inspiration only).

---

## 1. Project overview and objectives

**Confirmed.** Build an original corporate website plus internal business tools for **URJAVYA POWER PRIVATE LIMITED**, inspired by the _relevant_ design patterns, page structure and workflows of the reference site, using React + Vite (frontend) and Node.js + Express (backend) with REST APIs. Database not yet chosen.

### Objectives

| #   | Objective                                                                                  | Status                                    |
| --- | ------------------------------------------------------------------------------------------ | ----------------------------------------- |
| O1  | Present URJAVYA POWER professionally to prospective customers, partners and candidates.    | Confirmed                                 |
| O2  | Capture enquiries from the public site into a managed pipeline instead of ad-hoc messages. | Proposed                                  |
| O3  | Give staff a single place to manage leads, quotations and (if confirmed) calculations.     | Confirmed (modules) / Pending (behaviour) |
| O4  | Control who can see and change what through authentication and role-based access.          | Confirmed                                 |
| O5  | Give customers personal accounts to view their solar project progress.                     | Confirmed by client 23 Dec 2026            |
| O6  | Keep the system maintainable so requirements can arrive incrementally.                     | Confirmed (brief's stated goal)           |

## 2. Business problem and expected outcomes

The brief does not describe the current process. The following are **Proposed** and must be validated in discovery (Phase 0):

- **Problem (assumed):** Enquiries, quotations and candidate applications are likely handled through phone, WhatsApp, email or spreadsheets, causing lost leads and inconsistent quotations. _Unverified — see REQ-003._
- **Expected outcomes (Proposed):** every enquiry is recorded with an owner and status; quotations are consistent, traceable and exportable as PDF; HR receives applications in one place; management can see pipeline status.

## 3. Target users and personas

All personas are **Proposed** and tied to the provisional roles in `SECURITY_AND_ACCESS.md`. No real employees are named; none have been supplied.

| Persona                                                 | Provisional role         | Primary goals                                                                                |
| ------------------------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| Prospective Customer (homeowner, business, institution) | Public (unauthenticated) | Understand offerings, trust the company, send an enquiry, possibly estimate with calculator. |
| Candidate                                               | Public                   | Find openings, apply with a resume.                                                          |
| Sales Executive                                         | Sales Executive          | Work assigned leads, log follow-ups, draft quotations.                                       |
| Sales Manager                                           | Sales Manager            | Assign leads, review team pipeline, approve quotations (if approval confirmed).              |
| HR Officer                                              | HR                       | Publish jobs, review applications.                                                           |
| Administrator                                           | Administrator            | Manage products, content, staff accounts (scope pending).                                    |
| Super Admin                                             | Super Admin              | Full system control, security settings, audit logs.                                          |

## 4. Confirmed requirements and assumptions

### 4.1 Confirmed (from the brief)

| ID   | Requirement                                                                                                                                                                                                                                                 |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| C-01 | Frontend: React, JavaScript, Vite, HTML, CSS; Tailwind CSS "when appropriate".                                                                                                                                                                              |
| C-02 | Backend: Node.js, Express.js, JavaScript, REST APIs. No Next.js, no other frontend framework or backend runtime, no TypeScript without later approval.                                                                                                      |
| C-03 | Frontend and backend are separated.                                                                                                                                                                                                                         |
| C-04 | Public modules: Home, About, Leadership, Awards & Certificates, Products, Contact, Careers, WhatsApp integration.                                                                                                                                           |
| C-05 | Internal modules: CRM, Quotation Management, Calculator, Admin and Staff Dashboard, Authentication with Role-Based Access Control.                                                                                                                          |
| C-06 | Original implementation; no copying of the reference site's proprietary code, protected text, branding or assets.                                                                                                                                           |
| C-07 | Do not present invented product categories, prices, tax rules, company details, employees, certificates, credentials or engineering formulas as real. Clearly marked dummy placeholders are allowed under C-12 (relaxed by the owner on 11 Dec 2026, D-07). |
| C-08 | Work is phased and delivered ticket by ticket; `Memory.md` is created only when implementation begins.                                                                                                                                                      |
| C-09 | Database: **Supabase** (hosted Postgres). Confirmed by the owner, 11 Dec 2026.                                                                                                                                                                              |
| C-10 | Authentication: **Supabase Auth**, with staff sessions issued and enforced by the Express server (D-03). Confirmed, 11 Dec 2026.                                                                                                                            |
| C-11 | Business and product range follow the reference site's; product data is dummy for now.                                                                                                                                                                      |
| C-12 | Dummy-data policy: the whole site is built first with dummy data; real data replaces it before launch (§19, Rules §17).                                                                                                                                     |

### 4.2 Assumptions (all Proposed — none confirmed)

| ID   | Assumption                                                                                         | Validate via     |
| ---- | -------------------------------------------------------------------------------------------------- | ---------------- |
| A-01 | ~~PostgreSQL will be the database.~~ Superseded by C-09 (Supabase Postgres).                       | REQ-001 resolved |
| A-02 | Staff app is used on desktop primarily and must remain usable on tablet/mobile.                    | REQ-024          |
| A-03 | Currency is INR and tax is Indian GST.                                                             | REQ-011          |
| A-04 | Site language is English only for MVP.                                                             | REQ-018          |
| A-05 | Products are shown as an enquiry/quotation catalogue; online checkout is out of scope.             | REQ-013          |
| A-06 | Public content (about, leadership, awards) is initially maintained in code/config; a CMS is later. | REQ-029          |
| A-07 | The five roles listed in the brief are the starting set.                                           | REQ-015          |

## 5. Functional requirements

Status for each is **Proposed** unless the module name itself is Confirmed in the brief (C-04, C-05). Behaviour is Pending where noted.

### 5.1 Public site

| ID        | Requirement                                                                                                        | Status                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------- |
| FR-PUB-01 | Home page with company introduction, product highlights and calls to action to contact/enquire.                    | Proposed                                |
| FR-PUB-02 | About page. Content supplied by client.                                                                            | Proposed (content Pending)              |
| FR-PUB-03 | Leadership page listing directors/management. Content supplied by client; no placeholder people presented as real. | Proposed (content Pending)              |
| FR-PUB-04 | Awards & Certificates page. Only real, client-supplied items with permission to publish.                           | Proposed (content Pending)              |
| FR-PUB-05 | Products: category listing, product listing per category, product detail page, "Request a quote" action.           | Proposed (categories Pending — REQ-007) |
| FR-PUB-06 | Contact page: company details, enquiry form, map/location link.                                                    | Proposed                                |
| FR-PUB-07 | Careers page: list of open Jobs and an application form with resume upload.                                        | Proposed                                |
| FR-PUB-08 | WhatsApp entry point (floating button and/or contact links). Level of integration Pending (REQ-005).               | Pending                                 |

### 5.2 Authentication and RBAC

| ID         | Requirement                                                                                                                    | Status                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| FR-AUTH-01 | Staff sign in with email and password through Supabase Auth, verified by the Express server. No Google/GitHub login for staff. | Stack Confirmed (C-10) / behaviour Proposed              |
| FR-AUTH-02 | Roles: Super Admin, Administrator, Sales Manager, Sales Executive, HR.                                                         | Proposed (roles named in brief; permissions provisional) |
| FR-AUTH-03 | Every protected API enforces permissions server-side; UI hiding is cosmetic only.                                              | Proposed (security rule)                                 |
| FR-AUTH-04 | Accounts are created by invitation from an authorised user. Supabase public sign-ups are disabled; no self-registration.       | Proposed                                                 |
| FR-AUTH-05 | Password reset (via Supabase) and rate limiting/lockout.                                                                       | Proposed                                                 |
| FR-AUTH-06 | The browser never receives a Supabase token; it holds only an HttpOnly session cookie issued by the Express server.            | Proposed (D-03)                                          |
| FR-AUTH-07 | MFA (TOTP) for Super Admin and Administrator.                                                                                  | Proposed, P2                                             |

### 5.3 CRM (behaviour Pending — REQ-003, REQ-021)

| ID        | Requirement                                                                                                                     | Status                    |
| --------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------- |
| FR-CRM-01 | Public enquiries create a Lead automatically with source recorded.                                                              | Proposed                  |
| FR-CRM-02 | Staff can create, view, search, filter, edit Leads.                                                                             | Proposed                  |
| FR-CRM-03 | Leads have an owner and a status from a configurable pipeline (stages `TBD`).                                                   | Proposed / stages Pending |
| FR-CRM-04 | Lead Activities (notes, calls, follow-ups, status changes) form a timeline.                                                     | Proposed                  |
| FR-CRM-05 | Leads can be converted to Customers; Customers can have many Leads/Quotations.                                                  | Proposed                  |
| FR-CRM-06 | Visibility is scoped: Sales Executives see their own leads; Sales Managers see their team's; Admin roles see all (provisional). | Proposed                  |

### 5.4 Quotation management (behaviour Pending — REQ-004, REQ-011, REQ-012, REQ-028)

| ID        | Requirement                                                                                                            | Status            |
| --------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------- |
| FR-QUO-01 | Create a Quotation from a Lead/Customer with line items (product or free-text), quantity, unit price, discount.        | Proposed          |
| FR-QUO-02 | Totals and tax calculated **on the server** using configurable rules; no tax rate is hardcoded.                        | Proposed          |
| FR-QUO-03 | Quotation statuses (draft, pending approval, approved, sent, accepted, rejected, expired — all Proposed).              | Proposed          |
| FR-QUO-04 | Approval and price-override rules.                                                                                     | Pending (REQ-004) |
| FR-QUO-05 | PDF export with company branding. Layout Pending.                                                                      | Proposed          |
| FR-QUO-06 | Line items snapshot product name and price at time of quoting so later catalogue edits do not alter issued quotations. | Proposed          |
| FR-QUO-07 | Quotation numbering scheme.                                                                                            | Pending (REQ-012) |

### 5.5 Calculator (behaviour Pending — REQ-002, REQ-025, REQ-026)

The brief confirms a Calculator module exists but **not what it calculates**. The reference site's public pages did not expose a calculator (Appendix A). Nothing about formulas is assumed.

| ID        | Requirement                                                                                                                                         | Status                                                                                   |
| --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| FR-CAL-01 | Purpose, audience (public vs staff), inputs, outputs and formulas.                                                                                  | Demo specification now (URJ-056); real specification **Pending**, required before launch |
| FR-CAL-02 | Formula logic must be implemented from client-signed-off specifications only and stored as configuration or clearly versioned code, never invented. | Proposed (rule)                                                                          |
| FR-CAL-03 | Calculator results can optionally feed a Lead or Quotation.                                                                                         | Proposed (P2)                                                                            |

### 5.6 Admin and Staff Dashboard

| ID         | Requirement                                                                                                            | Status   |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-DASH-01 | Authenticated shell with role-aware navigation.                                                                        | Proposed |
| FR-DASH-02 | Overview widgets (new leads, follow-ups due, quotation counts) — content depends on confirmed CRM/quotation behaviour. | Proposed |
| FR-DASH-03 | User management for authorised roles.                                                                                  | Proposed |
| FR-DASH-04 | Product and (later) Job management screens.                                                                            | Proposed |

### 5.7 WhatsApp

| ID       | Requirement                                                                                                         | Status                                             |
| -------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| FR-WA-01 | Click-to-chat link/button opening WhatsApp with a prefilled message, using a company number supplied by the client. | Proposed                                           |
| FR-WA-02 | WhatsApp Business Platform API (inbound/outbound messages, templates, CRM logging).                                 | Pending — out of MVP unless REQ-005 says otherwise |

### 5.8 Careers

| ID        | Requirement                                                                                                        | Status   |
| --------- | ------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-CAR-01 | HR can create, edit, close Jobs.                                                                                   | Proposed |
| FR-CAR-02 | Public visitors submit an Application: name, phone, email, Job, experience band, resume. Final field list Pending. | Proposed |
| FR-CAR-03 | Resume upload restricted by type and size; stored privately; viewable only by authorised roles.                    | Proposed |
| FR-CAR-04 | HR reviews applications and sets a status (e.g. new, shortlisted, rejected — Proposed).                            | Proposed |

## 6. Non-functional requirements

| ID     | Category        | Requirement                                                                                                                                                                                                                                         | Status   |
| ------ | --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| NFR-01 | Performance     | Public pages target Lighthouse Performance ≥ 90 on a mid-range mobile profile; LCP ≤ 2.5 s on 4G for Home. Measured, not assumed.                                                                                                                   | Proposed |
| NFR-02 | Accessibility   | WCAG 2.2 AA for public site and staff app.                                                                                                                                                                                                          | Proposed |
| NFR-03 | Responsive      | Fully usable from 360 px width upward.                                                                                                                                                                                                              | Proposed |
| NFR-04 | SEO             | Unique titles/descriptions, semantic HTML, sitemap, canonical URLs, structured data for Organization.                                                                                                                                               | Proposed |
| NFR-05 | Security        | As defined in `SECURITY_AND_ACCESS.md`.                                                                                                                                                                                                             | Proposed |
| NFR-06 | Reliability     | Backups and tested restore; health endpoint; structured logs.                                                                                                                                                                                       | Proposed |
| NFR-07 | Maintainability | Documented conventions (`Rules.md`), automated lint/test in CI.                                                                                                                                                                                     | Proposed |
| NFR-08 | Privacy         | Collect only needed personal data; retention periods defined with the client; applicable Indian data-protection requirements to be confirmed with counsel (REQ-019).                                                                                | Pending  |
| NFR-09 | Browser support | Latest two versions of Chrome, Edge, Safari, Firefox; list confirmable with client.                                                                                                                                                                 | Proposed |
| NFR-10 | SEO rendering   | A client-rendered Vite SPA has weaker crawlability than server rendering. Mitigation is prerendering or static generation of public routes **within the approved stack**; decision recorded in `TECHNICAL_ARCHITECTURE.md` §6 and pending approval. | Pending  |

## 7. Module descriptions

Concise summaries; screens are specified in `FRONTEND_SPECIFICATION.md`, data in `TECHNICAL_ARCHITECTURE.md`.

1. **Home** — hero, short company statement, product category entry points, trust signals (only real certificates/awards), enquiry call to action.
2. **About** — company story, mission, service area, capabilities. Text is client-supplied; reference-site text must not be reused.
3. **Leadership** — profile cards for client-confirmed individuals.
4. **Awards & Certificates** — gallery/list of verified documents with title, issuer, year.
5. **Products** — category → list → detail; each detail has a "Request a quote" action that creates a Lead tied to that product.
6. **Contact** — form, address, phone, email, map link, WhatsApp link.
7. **Careers** — openings list, application form, alternative-contact block.
8. **WhatsApp** — see §5.7.
9. **CRM** — see §5.3.
10. **Quotation Management** — see §5.4.
11. **Calculator** — see §5.5.
12. **Dashboard** — see §5.6.
13. **Auth & RBAC** — see §5.2.

## 8. User stories and acceptance criteria (MVP-focused, all Proposed)

**US-01 Visitor sends an enquiry**
_As a visitor, I want to submit my details so the company can contact me._

- Given valid name, phone and message, when I submit, then I see a success message and a Lead is created with source `website-contact`.
- Given invalid or missing required fields, then inline errors appear and nothing is saved.
- Given repeated rapid submissions from one client, then rate limiting returns a friendly error.

**US-02 Visitor browses products**

- Given categories exist, when I open Products, then I see only active categories and products.
- Given a product page, when I click "Request a quote", then the enquiry form is prefilled with the product reference.

**US-03 Staff sign in**

- Given valid credentials, I reach the dashboard; given invalid credentials, I see a generic error that does not reveal whether the email exists.
- Given 5 failed attempts (threshold Proposed), further attempts are temporarily blocked.

**US-04 Role enforcement**

- Given I am a Sales Executive, when I request another executive's lead by ID via the API, then the response is 403/404 regardless of what the UI shows.

**US-05 Sales Executive manages a lead**

- I can search/filter my leads, open one, add a note, change status, and see the activity timeline in time order.

**US-06 Sales Manager assigns leads**

- I can assign or reassign a lead; the change is recorded in the timeline and audit log.

**US-07 Staff creates a quotation**

- I can add line items; server-computed totals match the preview; the quotation keeps the item prices as they were at creation; I can download a PDF.

**US-08 Quotation control** _(Pending REQ-004)_

- Given approval is required, an unapproved quotation cannot be marked "sent".

**US-09 HR publishes a job**

- Closed jobs disappear from the public page but remain in HR's list with their applications.

**US-10 Candidate applies**

- Resume must be an allowed type/size; success page confirms receipt; HR can view the resume only when authenticated and authorised.

**US-11 WhatsApp contact**

- The button opens WhatsApp to the client's number with a prefilled message; it works on mobile and desktop.

**US-12 Calculator** _(demo specification now; real acceptance criteria after REQ-002 is resolved)_

- Acceptance criteria to be written after formulas and inputs are signed off.

## 9. Main user journeys

1. **Enquiry to quotation:** Visitor → Product page → Request a quote → Lead created (status: new) → Manager assigns → Executive contacts and logs activity → Executive drafts Quotation → (approval if required) → PDF issued → Lead status updated → (converted to Customer on acceptance).
2. **Recruitment:** Candidate → Careers → Apply → HR reviews → status updated.
3. **Staff daily use:** Sign in → Dashboard → today's follow-ups → open Lead → log activity.
4. **Admin maintenance:** Admin → add/disable user → manage product records.

## 10. Public website navigation and page structure

Proposed from the brief's module list; no unverified pages from the reference site are added.

```
Header: Logo | Home | About | Leadership | Awards & Certificates | Products ▾ | Careers | Contact | [WhatsApp] [Staff Login]
Routes: /  /about  /leadership  /awards-certificates  /products  /products/:categorySlug
        /products/:categorySlug/:productSlug  /careers  /contact  /login (staff)  /app/* (protected)
Footer: company details (TBD) | quick links | product categories | contact | legal links (privacy policy TBD)
```

Where the reference site groups Careers under a "People" menu with other pages (Life at company, CSR), URJAVYA's brief lists only Careers; extra pages are **not** added without approval.

## 11. CRM and quotation workflows

**Lead lifecycle (Proposed, stage names `TBD` — REQ-021):** `new → contacted → qualified → quotation sent → negotiation → won / lost`. Final stages and allowed transitions will be defined in discovery and stored in configuration.

**Quotation lifecycle (Proposed):** `draft → [pending approval → approved] → sent → accepted / rejected / expired`. The bracketed step depends on REQ-004.

**Controls (Proposed):** price changes after approval create a new revision and re-trigger approval; every status change is written to the activity timeline and audit log; discounts above a threshold (`TBD`) require a Sales Manager.

## 12. Calculator requirements and unresolved questions

Unresolved (all owned by Client): purpose; public or staff-only; inputs; outputs; formulas and their authority/source; units and rounding; assumptions shown to the user; whether results may be stored; whether they can seed a quotation; disclaimers needed. **Real behaviour needs written sign-off before launch.** Until then the calculator is built from a clearly labelled demo specification kept in configuration (ticket URJ-056), so no real formula is ever hardcoded or invented.

## 13. WhatsApp and Careers workflows

- **WhatsApp (Proposed MVP):** click-to-chat link only. Business API deferred until REQ-005 confirms need, because it adds provider onboarding, message templates, consent and webhook handling.
- **Careers:** HR creates Job → publishes → candidate applies → application stored with private resume → HR notified (email, P2) → HR updates status. The reference site shows a position-restricted-by-gender listing; URJAVYA's job content must be supplied by the client and reviewed against applicable employment law (REQ-022).

## 14. Performance, accessibility, SEO and responsive requirements

See NFR-01 to NFR-04 and NFR-10. Detailed implementation rules live in `FRONTEND_SPECIFICATION.md` §14–15.

## 15. Success metrics (Proposed — baselines unknown)

| Metric                                                | Target                       | Baseline |
| ----------------------------------------------------- | ---------------------------- | -------- |
| Enquiries captured as Leads                           | 100 % of form submissions    | `TBD`    |
| Lead first-response time                              | Defined with client          | `TBD`    |
| Quotation creation time                               | Reduction vs current process | `TBD`    |
| Lighthouse (mobile) Performance / Accessibility / SEO | ≥ 90 / ≥ 95 / ≥ 95           | n/a      |
| Critical/high security findings at launch             | 0                            | n/a      |

## 16. MVP scope

**Proposed MVP (all P0 tickets):** project foundation; public pages (Home, About, Contact; Leadership and Awards if content supplied); authentication + RBAC + audit logging; invite-only staff accounts; customer self-registration with verified email; customer account and staff-maintained solar project progress; product catalogue (read) and enquiry capture into Leads; basic CRM (list, detail, activities, assignment, status); quotation drafting with server-side totals and PDF; dashboard shell.
**Not in MVP unless approved:** Calculator (built with a demo specification; real specification needed before it goes live), WhatsApp API, approval workflow (pending REQ-004), email notifications, CSV export, Careers (P1 — client to confirm whether recruitment is launch-critical).

**Dummy-data build (D-07):** every module is built end to end with dummy data first. Launch is blocked until real data replaces it and the launch gate passes (URJ-073).

## 17. Out of scope (Proposed)

Online payments and shopping cart; multi-language; mobile apps; accounting/ERP integration; inventory and procurement; operational installation scheduling and work-order management (the customer portal only displays staff-published progress); third-party marketplace integrations; blog/news CMS; migration of legacy data (until REQ-020 says otherwise); TypeScript, Next.js or other stacks.

## 18. Dependencies, risks and open questions

### 18.1 Dependencies

Client-supplied: brand assets, company details, content, product data, calculator formulas, quotation rules, WhatsApp number, hosting decision.

### 18.2 Risks

| ID   | Risk                                                                                             | Impact                                    | Mitigation                                                                                                                |
| ---- | ------------------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| R-01 | Calculator rules never specified or specified late.                                              | Module cannot go live                     | Build with a configuration-driven demo spec (URJ-056); the real spec is a launch gate (URJ-073); never hardcode formulas. |
| R-02 | Quotation/tax rules change late.                                                                 | Rework in totals logic                    | Isolate in a configurable calculation service with tests.                                                                 |
| R-03 | Content and assets (logo, certificates) arrive late.                                             | Public site stalls                        | Build with clearly marked placeholders; never fake credentials.                                                           |
| R-04 | SPA SEO weakness.                                                                                | Poor discoverability                      | Prerender decision (NFR-10).                                                                                              |
| R-05 | Personal data (leads, resumes) mishandled.                                                       | Legal and reputational                    | Security doc controls; REQ-019.                                                                                           |
| R-06 | Scope creep from reference-site features.                                                        | Delays                                    | Only features in this PRD; changes go through a ticket.                                                                   |
| R-07 | Reference site data is inconsistent (see Appendix A) and may be mistaken for authority.          | Wrong public figures                      | Reference figures are never reused.                                                                                       |
| R-08 | ~~Database choice delayed.~~ Resolved: Supabase (C-09).                                          | —                                         | —                                                                                                                         |
| R-09 | Dummy data reaches production.                                                                   | False claims, legal and reputational harm | Dummy rules (Rules §17), `is_dummy` flags, launch gate URJ-073, `ALLOW_DUMMY_DATA=false` in production.                   |
| R-10 | Two systems (Supabase Auth and Express sessions) drift apart (disabled users, password changes). | Access-control gaps                       | Security §21 integration controls and tests.                                                                              |
| R-11 | Supabase misconfiguration (sign-ups on, Data API exposed, keys leaked).                          | Data breach                               | Security §21 checklist in URJ-020 and URJ-066.                                                                            |

### 18.3 Open questions

| ID      | Question                                                                                                                                                  | Why it matters                                   | Current status                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | Owner                                      |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| REQ-001 | Which database should be used?                                                                                                                            | Determines data model and implementation         | **Resolved 11 Dec 2026: Supabase (hosted Postgres)**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Owner                                      |
| REQ-002 | What does the calculator calculate?                                                                                                                       | Determines formulas and interface                | Pending (demo spec used meanwhile; required before launch)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Client                                     |
| REQ-003 | Does the company have an existing CRM?                                                                                                                    | Determines integration versus custom development | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-004 | What is the quotation approval process?                                                                                                                   | Determines permissions and workflow              | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-005 | What WhatsApp functionality is required?                                                                                                                  | Determines integration complexity                | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-006 | What is the relationship between URJAVYA POWER and the reference company, and what (if any) content or branding may be shared?                            | Copyright/brand risk; content sourcing           | **Partially resolved 16 Dec 2026:** Owner reports no company affiliation; the similarity is solar-panel design and work. Permission to use the reference company's content or branding remains Pending.                                                                                                                                                                                                                                                                                                                                                       | Owner (relationship); Client (permissions) |
| REQ-007 | What are URJAVYA's actual product lines and categories?                                                                                                   | Catalogue structure, navigation                  | Working answer: same range as the reference site (10 categories, dummy product data). Real data Pending.                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Client                                     |
| REQ-008 | Which brand assets exist: logo files, colours, fonts, guidelines?                                                                                         | Design system                                    | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-009 | Official company details: registered address, phones, emails, GST/CIN, social links?                                                                      | Footer, contact page, quotation header           | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-010 | Who are the leaders to list, and which awards/certificates may be published (with documents)?                                                             | Leadership and Awards pages                      | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-011 | Currency, tax (GST) treatment, rounding, and whether prices include tax?                                                                                  | Quotation totals                                 | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-012 | Quotation numbering format, validity period, standard terms and conditions?                                                                               | Quotation schema/PDF                             | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-013 | Is online ordering/checkout needed, or enquiry/quotation only?                                                                                            | Scope (large)                                    | Pending — assumed no                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Client                                     |
| REQ-014 | Should prices be shown publicly?                                                                                                                          | Product data and privacy of pricing              | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-015 | Are the five proposed roles and the permission matrix acceptable?                                                                                         | Security model                                   | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-016 | Hosting target, domain, budget and who operates production? The site and `/api` must be served from one domain (D-06).                                    | Deployment design, cookie security               | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client/Developer                           |
| REQ-017 | Which email provider/sender domain will be used?                                                                                                          | Transactional email                              | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-018 | Languages required (English, Hindi)?                                                                                                                      | i18n scope                                       | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-019 | Privacy policy, data retention and legal requirements for leads and resumes?                                                                              | Compliance                                       | Pending (counsel)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Client                                     |
| REQ-020 | Is there existing lead/customer data to import?                                                                                                           | Migration scope                                  | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-021 | What are the lead sources, pipeline stages and allowed transitions?                                                                                       | CRM workflow                                     | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-022 | Which job roles, application fields and retention rules apply? Are role restrictions legally reviewed?                                                    | Careers content/compliance                       | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client/HR                                  |
| REQ-023 | Which WhatsApp number/account type, and who monitors it?                                                                                                  | Click-to-chat/API setup                          | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-024 | Expected number of staff users and monthly public visitors?                                                                                               | Sizing, hosting cost                             | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-025 | Is the calculator public, staff-only, or both?                                                                                                            | Auth and UI                                      | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-026 | How are government subsidies or incentives treated in quotes/calculator? (They change over time.)                                                         | Accuracy, legal exposure                         | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-027 | Allowed resume formats and size limits?                                                                                                                   | Upload security                                  | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client/HR                                  |
| REQ-028 | Required quotation PDF layout and branding?                                                                                                               | PDF design                                       | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-029 | Who updates public content (About, products, awards) after launch — developers or staff via admin screens?                                                | Admin scope, CMS need                            | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-030 | Does the client have authorised access or screenshots of the reference CRM for pattern guidance?                                                          | CRM design inputs                                | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-031 | Who owns the Supabase organisation and projects (dev, staging, production), on which plan and in which region? What backup retention does that plan give? | Cost, data location, recovery                    | **Partially resolved 17 Dec 2026:** dashboard organization is `DevelopWithAnuj's Org` (developer); `URJAVYA POWER PRIVATE LIMITED` is the client and business owner. Project `Corporate-Website-and-Internal-Business-System` is shown as production. Current plan is Free, region West EU (Ireland) (`eu-west-1`), and the dashboard shows no backups. The owner said ownership will be handed to the client before production and that Pro is planned but not purchased. Separate dev/staging projects and production backup/PITR retention remain Pending. | Owner/Client                               |
| REQ-032 | For each dummy item in `DUMMY_DATA_REGISTER.md`, who supplies the real data and by when?                                                                  | Launch gate (URJ-073)                            | Pending                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Client                                     |
| REQ-033 | Should customers have self-service accounts and see project progress? Who may update progress?                                                               | Customer portal scope and status permissions     | **Confirmed 23 Dec 2026:** customers can sign up and view their own solar project progress; only company staff may update it. Detailed status workflow and production privacy/legal text remain to be confirmed.                                                                                                                                                                                                                                                                                                                                                 | Client                                     |

---

## 19. Decision log

| ID   | Date        | Decision                                                                                                                                                                                                       | Source                         |
| ---- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| D-01 | 11 Dec 2026 | Database is Supabase (hosted Postgres). Only the Express server talks to it.                                                                                                                                   | Owner                          |
| D-02 | 11 Dec 2026 | Authentication uses Supabase Auth (passwords, verification, reset, optional MFA handled by Supabase).                                                                                                          | Owner                          |
| D-03 | 11 Dec 2026 | Option D: Express verifies credentials with Supabase, then issues its own opaque, per-device session in an HttpOnly cookie. The browser never holds a Supabase token.                                          | Owner ("go") on recommendation |
| D-04 | 11 Dec 2026 | Staff sign in with email and password only. No Google/GitHub for staff.                                                                                                                                        | Owner ("go") on recommendation |
| D-05 | 11 Dec 2026 | Supabase public sign-ups are disabled; the Data API is disabled; RLS stays on; new Supabase key types are used.                                                                                                | Owner ("go") on recommendation |
| D-06 | 11 Dec 2026 | The site and `/api` are served from one domain.                                                                                                                                                                | Owner ("go") on recommendation |
| D-07 | 11 Dec 2026 | Build everything with dummy data first; replace with real data after the site is complete and before launch.                                                                                                   | Owner                          |
| D-08 | 11 Dec 2026 | MFA is P2.                                                                                                                                                                                                     | Owner ("go") on recommendation |
| D-09 | 11 Dec 2026 | Product range follows the reference site (10 working categories); product data is dummy.                                                                                                                       | Owner                          |
| D-10 | 16 Dec 2026 | URJAVYA POWER has no company affiliation with the reference company; the stated similarity is solar-panel design and work. This does not grant permission to use the reference company's content or branding.  | Owner                          |
| D-11 | 19 Dec 2026 | Login throttling uses progressive account delays (1 second doubling to 30 seconds) and a bounded shared-IP delay only after 50 failures in 15 minutes (100 ms doubling to 2 seconds); no hard account lockout. | Owner                          |
| D-12 | 19 Dec 2026 | Staff invitation links expire after one hour.                                                                                                                                                                  | Owner                          |

Reading D-03 to D-06 as accepted is an interpretation of a bare "go"; correct it if any was not intended.

---

## Appendix A — Reference Website Audit

**Method:** pages were retrieved with a read-only page fetch on 11 Dec 2026. The fetch returns server-delivered HTML as text. It does **not** execute JavaScript, run forms, show rendered layouts, measure responsiveness or reveal floating widgets injected by scripts. Visual layout, interactions, mobile behaviour and anything behind login were **not** observed.

**Pages inspected:** Home, Contact, Career, On Grid Solar Panel category, and the CRM login URL (public page only; no authentication attempted).
**Pages listed in navigation but not inspected:** About Us, Board of Directors, Management Person, Awards & Certificates, other product categories, single product pages, Life at ASSPL, CSR, Blog, Cart/Checkout.

| Page / feature         | Observed behaviour                                                                                                                                                                                                                                                                                 | Evidence                                                     | Proposed implementation for URJAVYA POWER                                                                                                                                                     | Unverified / open                                                                     |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Header / navigation    | Top contact strip (phone, email, address, social icons) above a main menu: Home, About Us, Leadership ▾ (Board of Directors, Management Person), Awards & Certificates, Products ▾ (10 categories), People ▾ (Life at…, Career, CSR), Contact, Login.                                              | https://aspplgroup.com/                                      | Original header: logo, the brief's module links, Products dropdown from _URJAVYA's_ confirmed categories, Staff Login. Add contact strip only if client supplies details.                     | Sticky/mobile behaviour not seen.                                                     |
| Footer                 | Short company blurb, social links, product links, company links (About, Contact, Blog, Career), newsletter box, complaint number, copyright line.                                                                                                                                                  | https://aspplgroup.com/                                      | Footer with confirmed company info, quick links, products, contact. Newsletter and complaint line only if client wants them.                                                                  | Newsletter backend unknown.                                                           |
| Home                   | Hero with headline and CTA "Get Free Solar Consultation"; category tiles; "About" section; category carousel; system-size cards with "Get Free Quote"; FAQ accordion; quick-contact prompt; blog teaser.                                                                                           | https://aspplgroup.com/                                      | Original hero, category grid, about strip, featured products, FAQ (client-approved content), CTA band.                                                                                        | Carousel/animation details not seen.                                                  |
| Content accuracy       | Subsidy amounts on homepage cards (e.g. ₹90,000; ₹1,08,000 max) differ from FAQ text (₹30,000 per kW up to ₹78,000).                                                                                                                                                                               | https://aspplgroup.com/                                      | Never copy figures. Public claims about prices/subsidies/savings require client-verified, dated sources (REQ-026).                                                                            | Which statement is current is unknown.                                                |
| Product catalogue      | Category listing pages show a product grid with sort dropdown, prices and "Add to cart" links (appears to be an e-commerce plugin). On Grid category lists 9 products.                                                                                                                             | https://aspplgroup.com/product-category/on-grid-solar-panel/ | Catalogue with categories, list, detail and "Request a quote"; no cart (REQ-013).                                                                                                             | Product detail pages, filters, stock not inspected.                                   |
| Catalogue data quality | One listing shows an original price of ₹700,000 and a sale price of ₹60,000 for a 10 kW system, which looks inconsistent with neighbouring items.                                                                                                                                                  | https://aspplgroup.com/product-category/on-grid-solar-panel/ | Reinforces: product pricing must be validated by the client; admin UI should warn on large discount ratios.                                                                                   | Whether this is an error is unknown.                                                  |
| Contact form           | Fields: Full Name, Phone, Email, Message; "Submit now".                                                                                                                                                                                                                                            | https://aspplgroup.com/contact/                              | Enquiry form with validation, honeypot/rate limit, consent text, optional product reference; creates a Lead.                                                                                  | Backend, spam protection, confirmation behaviour not observed.                        |
| Careers                | Culture text; application form: Full Name, Phone, Email, Position (select), Experience band (select), Resume upload (PDF only, max 10 MB); open positions list with Apply Now; HR email/phone alternative; success message text "Application Sent!". One position is advertised as "(Girls only)". | https://aspplgroup.com/career/                               | Careers page with Jobs from the database, similar essential fields, allowed types/size per REQ-027. **Do not** replicate gender-restricted wording; job copy needs HR/legal review (REQ-022). | Whether resumes are stored securely, where they go, is unknown.                       |
| Calculator             | **No calculator was observed** on inspected pages. System-size cards show fixed "generation", "roof space", "savings" values.                                                                                                                                                                      | https://aspplgroup.com/                                      | Treat calculator as undefined (REQ-002). Do not assume it mirrors these cards.                                                                                                                | A calculator may exist on uninspected pages or behind scripts.                        |
| Quotation workflow     | Only "Get Free Quote" links to the contact form. No online quotation builder was observed.                                                                                                                                                                                                         | https://aspplgroup.com/                                      | Public CTA → enquiry → Lead; quotations are an internal module (REQ-004).                                                                                                                     | Internal quotation tooling not visible.                                               |
| WhatsApp               | No WhatsApp link or button appeared in the fetched HTML. A WhatsApp-named image file appears in media (not a widget).                                                                                                                                                                              | https://aspplgroup.com/                                      | Click-to-chat (P1) once number supplied; API later (REQ-005).                                                                                                                                 | Floating widgets injected by script would not appear in this fetch.                   |
| CRM entry point        | Navigation includes "Login" linking to a separate subdomain `crm.…/login`. The page returned only a title ("ASPPL CRM"), `noindex`, and a theme colour — it appears to be a client-rendered app with no server-delivered content.                                                                  | https://crm.aspplgroup.com/login                             | Staff app lives under URJAVYA's own domain, `noindex`, behind authentication. No CRM features can be inferred.                                                                                | Features, fields, workflow all unknown; need authorised access/screenshots (REQ-030). |
| Mobile responsiveness  | Page declares a responsive viewport and uses a page builder with multiple breakpoints. Actual rendering was not tested.                                                                                                                                                                            | Page head metadata                                           | Mobile-first build, tested at defined breakpoints.                                                                                                                                            | Not verified.                                                                         |
| Platform               | Page metadata indicates WordPress-style tooling (Elementor generator tag).                                                                                                                                                                                                                         | Page head metadata                                           | Not relevant to our stack; no code reuse.                                                                                                                                                     | —                                                                                     |
| Third-party assets     | Several images are hotlinked from a theme vendor's demo site.                                                                                                                                                                                                                                      | Home page                                                    | Use only licensed or client-owned assets.                                                                                                                                                     | —                                                                                     |

**Useful patterns to adopt (original expression):** persistent contact strip; clear primary CTA on every page; category tiles; plain-language FAQ; simple short enquiry form; separate careers form with resume upload; clear "login" route for staff.
