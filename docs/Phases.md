# Project Delivery Phases

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 07 of 07 · `docs/Phases.md`
**Status:** Draft v0.2 (11 Dec 2026): Supabase stack and dummy-data build approach applied. Phases may be reordered once client requirements are confirmed. No calendar dates are given because team size and client response times are unknown; effort ranges (developer-days) come from `FEATURE_TICKETS.md` and exclude waiting time.

Labels, terminology and REQ IDs follow `PRD.md`. Ticket IDs refer to `FEATURE_TICKETS.md`.

---

## 1. Overview

| Phase | Name                                                      | Tickets              | Effort range (dev-days, summed from tickets)       |
| ----- | --------------------------------------------------------- | -------------------- | -------------------------------------------------- |
| 0     | Client discovery and requirements validation              | URJ-006–008          | 4–8 (client-dependent; non-blocking for the build) |
| 1     | Architecture, repository setup and development foundation | URJ-001–005          | 4–7.5                                              |
| 2     | Design system and public website                          | URJ-009–019, URJ-071 | 18.5–29                                            |
| 3     | Database, authentication and permissions                  | URJ-020–030          | 19.5–29.5                                          |
| 4     | Product catalogue and lead capture                        | URJ-031–039, URJ-072 | 17.5–25                                            |
| 5     | CRM and sales workflows                                   | URJ-040–047          | 17.5–23                                            |
| 6     | Quotations and calculator                                 | URJ-048–059          | 27.5–41.5 (calculator ranges uncertain)            |
| 7     | WhatsApp and Careers                                      | URJ-060–064          | 13.5–21 (including URJ-061, P2: 5–10)              |
| 8     | Integration testing, security review and deployment       | URJ-065–070, URJ-073 | 16.5–29.5                                          |

Ranges are arithmetic sums of ticket ranges and inherit their uncertainty; tickets marked ⚠ uncertain may change materially after Phase 0. Sums were computed by script from the ticket headers (see §4).

**Phase gating rule:** a dependent phase starts only when its prerequisite architecture decisions, data model and acceptance criteria are defined (the "Exit conditions" of the previous phase, plus the specific prerequisites listed per phase). Under the dummy-data approach (PRD §19 D-07, Rules §17) client answers gate **launch** (URJ-073), not building, so Phase 0 runs in parallel with every other phase unless a ticket says otherwise.

**Ticket-to-milestone mapping:** M1→Phase 1 · M2→Phases 0 (URJ-006–008) and 2 (URJ-009–013) · M3→2 · M4→3 · M5→4 · M6→5 · M7+M8→6 · M9+M10→7 · M11→8.

```mermaid
flowchart LR
  P0[Phase 0<br/>Discovery] -. real data needed before launch .-> P8
  P1[Phase 1<br/>Foundation] --> P2[Phase 2<br/>Design + public site]
  P1 --> P3[Phase 3<br/>DB + auth + RBAC]
  P3 --> P4[Phase 4<br/>Catalogue + lead capture]
  P2 --> P4
  P4 --> P5[Phase 5<br/>CRM]
  P5 --> P6[Phase 6<br/>Quotations + calculator]
  P3 --> P7[Phase 7<br/>WhatsApp + Careers]
  P4 --> P7
  P6 --> P8[Phase 8<br/>Test, secure, deploy]
  P7 --> P8
```

Phase 2 (front-end only) and Phase 3 (backend) can run concurrently with two developers; with one developer follow numeric order. Phase 7's WhatsApp click-to-chat and Careers have no dependency on Phases 5–6 except shared lead/file infrastructure from Phases 3–4.

---

## Phase 0 — Client discovery and requirements validation

- **Objective:** Collect the real data and decisions that replace dummy data before launch. Not a build blocker.
- **Scope:** Resolve open questions (PRD §18.3), collect brand and content, complete reference audit with authorised material, confirm roles/permissions, database, hosting, quotation and CRM rules, calculator purpose.
- **Required tickets:** URJ-006 (P0), URJ-007 (P0), URJ-008 (P1).
- **Dependencies:** Client availability; none technical.
- **Deliverables:** Updated PRD with decisions and owners; decision log; brand/content intake checklist; completed audit appendix (if material provided).
- **Testing requirements:** Cross-document consistency review (no contradictions between documents; no invented facts).
- **Acceptance criteria:** Every open question has a status and an owner. Before launch (URJ-073) the real answers exist for REQ-006 to REQ-012, 015, 016, 017, 019, 021, 031 and, if those features go live, REQ-002, 004, 005, 023, 025, 026. REQ-001 is already resolved (Supabase).
- **Risks:** Slow client responses; unclear ownership of decisions; content arrives late (R-03); relationship to the reference company unclear (REQ-006).
- **Exit conditions:** Client acknowledges the decision list in writing; the real-data handover plan is agreed (REQ-032).
- **Deferred to later phases:** Calculator specification (URJ-056) may continue in parallel with later phases but gates Phase 6 calculator work; remaining low-priority questions (e.g. languages beyond English).

## Phase 1 — Architecture, repository setup and development foundation

**Implementation status (21 Dec 2026):** URJ-001, URJ-002 and URJ-003 are complete. URJ-004 and URJ-005 are complete and merged to `main`. Current client tests/lint/build and server tests/lint/build pass. URJ-005's green PR and post-merge checks passed, and its intentional-failure PR was blocked by the active required-check ruleset, then closed without merging.

- **Objective:** A working, tested, linted skeleton of the approved stack with CI.
- **Scope:** Repository, client/server scaffolds, config, health, error handling, tests, CI.
- **Required tickets:** URJ-001, 002, 003, 004 (P0); URJ-005 (P1).
- **Dependencies:** Repository host chosen; Documents 01–07 approved; first ticket approved.
- **Deliverables:** Running `client` and `server` with documented commands; `Memory.md`; CI pipeline.
- **Testing requirements:** Recorded outputs of install, lint, build and tests for both packages; CI demonstrating a pass and a deliberate fail.
- **Acceptance criteria:** All commands succeed from a clean clone; health endpoint and error envelope verified; no secrets in repository; documented structure matches Architecture §5 or deviations are recorded.
- **Risks:** Dependency version churn; tooling disagreements; stack drift (e.g. adding disallowed libraries).
- **Exit conditions:** All Phase 1 tickets Done; `Memory.md` current.
- **Deferred:** Database access (Phase 3), deployment pipelines (Phase 8).

## Phase 2 — Design system and public website

- **Implementation status (20 Dec 2026):** URJ-009 through URJ-011 are implemented locally. URJ-009 contrast/font/showcase checks, URJ-010 component/ARIA/axe checks, and URJ-011 responsive public-shell/menu/footer checks pass; global review/merge remains pending. Routing and public pages (URJ-012 onward) are next.
- **Objective:** A professional, accessible, responsive public site built from reusable components.
- **Scope:** Design tokens, base components, layouts, routing/SEO foundation, API client, Home, About, Leadership, Awards & Certificates, Contact UI.
- **Required tickets:** URJ-009, 010, 011, 012, 013, 014, 015, 018, 071 (P0); URJ-016, 017, 019 (P1).
- **Dependencies:** Phase 1; the dummy content pack (URJ-071), with real brand assets and content replacing it before launch (provisional tokens until then); SEO rendering decision (Architecture §6.2) recorded in URJ-012.
- **Deliverables:** Component library with showcase; public pages populated with supplied content; sitemap/robots; accessibility and SEO audit notes.
- **Testing requirements:** Component tests; axe automated runs; manual keyboard checks; responsive checks at 360/768/1024/1280; Lighthouse results recorded (real numbers).
- **Acceptance criteria:** Pages meet Frontend Spec §8, §14, §15; dummy content is clearly fake, flagged and centralised (Rules §17); contact form validates but submission is not yet live; mobile navigation operable by keyboard.
- **Risks:** Missing brand/content (R-03); over-polishing before requirements settle; SPA SEO limitations (R-04).
- **Exit conditions:** Client reviews public pages on staging/local build and gives written feedback; blocking accessibility issues fixed.
- **Deferred:** Product pages (Phase 4), Careers page (Phase 7), live form submission (Phase 4), calculator page (Phase 6).

## Phase 3 — Database, authentication and permissions

- **Implementation status (23 Dec 2026):** URJ-023–030 have local implementations and passing automated tests for session security, RBAC, audit handling, bootstrap, user lifecycle, frontend auth guards, staff shell, user management and password recovery. All seven Prisma migrations are applied to the confirmed development Supabase database; Prisma reports no pending migrations and an empty schema diff. Production migration status is unverified. API runtime is restricted to `app_role`; request-scoped RLS is deployed, and a live rollback-only probe verified own-row isolation and denial without context. Supabase public sign-ups are disabled. The first Super Admin profile and confirmed Auth user now have matching IDs and the audit writer's RLS `RETURNING` issue is fixed. Live login, `/auth/me`, session/logout, full login/session/invite RLS probes and dashboard checks remain pending; owner acceptance remains pending. Phase 3 exit conditions are not met.
- **Objective:** Secure staff access with enforced role-based permissions and audit trail.
- **Scope:** Supabase project setup and hardening (sign-ups off, Data API off, RLS on, new keys), migrations, security middleware, Supabase-backed authentication with Express per-device sessions, RBAC, audit logs, super admin bootstrap, invite-based user management, staff dashboard shell, password recovery.
- **Required tickets:** URJ-020, 021, 022, 023, 024, 025, 026, 027, 028, 029 (P0); URJ-030 (P1).
- **Dependencies:** Phase 1; a Supabase development project provided by the owner (REQ-031); REQ-015 roles are provisional (dummy-acceptable); auth design approved (Architecture §11); URJ-013 for the frontend auth work.
- **Deliverables:** Working login/logout/refresh; permission map matching the matrix; audit log; user management UI; dashboard shell.
- **Testing requirements:** All Security §20.1 tests for implemented endpoints; unit tests mirroring the matrix; token rotation/reuse/lockout tests; component tests for guards.
- **Acceptance criteria:** No protected endpoint is reachable without authentication; every role/permission pair in the matrix is covered by tests; no tokens in web storage; first Super Admin created without default credentials.
- **Risks:** Matrix changes after implementation (REQ-015); Supabase misconfiguration (sign-ups, Data API, keys); Supabase and Express state drifting apart; session-code porting errors (Security §21.3); email provider missing for recovery (REQ-017).
- **Exit conditions:** Security checks for this phase green and reviewed; client acknowledges roles matrix.
- **Deferred:** MFA (P2 proposal); email-based reset if provider not yet chosen (admin-initiated reset remains available).

## Phase 4 — Product catalogue and lead capture

- **Objective:** Visitors can browse real products and send enquiries that become Leads.
- **Scope:** Product/category data and APIs, public catalogue pages, staff product management, file storage, lead/customer schema, enquiry API, wiring of forms, optional notification.
- **Required tickets:** URJ-031, 032, 033, 036, 037, 038, 072 (P0); URJ-034, 035 (P1); URJ-039 (P2).
- **Dependencies:** Phases 2 and 3; the dummy seed pack (URJ-072) using the working 10-category list; REQ-014, REQ-003 and REQ-021 treated as provisional; storage provider decision.
- **Deliverables:** Catalogue managed from the staff app; public product pages; working contact and "Request a quote" flows producing Leads with source and product reference.
- **Testing requirements:** API integration tests (visibility rules, enquiry validation, dedupe, rate limits); component tests for states; one recorded manual end-to-end run (visitor → lead).
- **Acceptance criteria:** Seeded categories and products are flagged `is_dummy`; hidden prices never leak through public API; duplicate submissions do not create duplicate leads; abusive volume is rate-limited.
- **Risks:** Product data late or inconsistent (the reference site's catalogue shows inconsistent pricing — validate client data); upload security mistakes; spam.
- **Exit conditions:** Client confirms catalogue structure and enquiry fields; Lead records match the confirmed intake needs.
- **Deferred:** Email notifications if mail provider is not ready; CRM screens (Phase 5).

## Phase 5 — CRM and sales workflows

- **Objective:** Staff can manage leads end to end with correct visibility and workflow.
- **Scope:** Lead API with scoping, list UI, detail/timeline, status workflow, assignment, customers/conversion, follow-ups, dashboard metrics, optional export.
- **Required tickets:** URJ-040, 041, 042, 043 (P0); URJ-044, 045, 046 (P1); URJ-047 (P2).
- **Dependencies:** Phases 3 and 4; dummy pipeline stages until REQ-021; REQ-003 assumed "build new" (if an existing CRM must be integrated instead, this phase is re-planned).
- **Deliverables:** Working CRM matching confirmed workflows; role-scoped dashboard.
- **Testing requirements:** Role-by-role API integration tests (own/team/all); IDOR tests; component tests; pagination/filter tests.
- **Acceptance criteria:** A Sales Executive cannot read or change another's lead by ID; all status/assignment changes appear in timeline and audit log; workflow matches the client-approved stage list.
- **Risks:** CRM needs differ from assumptions (REQ-003 may prove an existing CRM should be integrated instead); scope creep from reference CRM expectations (unknown features).
- **Exit conditions:** Client user-acceptance of core lead flows with synthetic and then agreed real-like data.
- **Deferred:** Email reminders; advanced reporting; integrations with external CRMs.

## Phase 6 — Quotations and calculator

- **Objective:** Consistent quotations with PDF output, and a calculator built only from signed-off specifications.
- **Scope:** Quotation schema/numbering, drafts and items, server-side totals and tax rules, editor, list, PDF, approval controls (if confirmed); calculator specification, engine, UI, handoff.
- **Required tickets:** URJ-048, 049, 050, 051, 052, 053 (P0); URJ-054 (P1); URJ-055 (P2); URJ-056 (P0; the demo spec now, the signed-off spec gates launch), 057, 058 (P1); URJ-059 (P2).
- **Dependencies:** Phase 5; dummy tax rule, numbering format, approval rule and PDF layout (real values REQ-011, 012, 004, 028 before launch); the demo calculator specification (URJ-056) so URJ-057/058 can proceed; PDF approach approved. Implementation order inside the phase: URJ-048 → 050 → 049 → 052 → 053 → 051 → 054.
- **Deliverables:** Quotation lifecycle and PDF; calculator per signed specification (or documented as deferred if specification never arrives).
- **Testing requirements:** Pricing unit tests from client-approved worked examples; immutability, snapshot and tampered-total integration tests; PDF validity/permission tests; calculator tests from signed examples.
- **Acceptance criteria:** Totals independent of client input; issued quotations immutable; catalogue edits do not change issued quotations; no hardcoded tax or formulas; calculator outputs match the specification examples (demo now, signed-off before launch).
- **Risks:** R-01 and R-02 (late/changing calculator and tax rules); PDF layout churn; legal exposure of public price/subsidy claims (REQ-026).
- **Exit conditions:** Client reviews sample quotations and PDFs; calculator specification status recorded (demo or signed off).
- **Deferred:** Emailing quotations (P2), calculator handoff (P2), advanced approval chains.

## Phase 7 — WhatsApp and Careers

- **Objective:** Add the WhatsApp contact channel and a recruitment workflow.
- **Scope:** Click-to-chat button; (optional, scope-dependent) Business API integration; jobs and applications schema, careers page, application with resume upload, HR management screens.
- **Required tickets:** URJ-060, 062, 063, 064 (P1); URJ-061 (P2, only if REQ-005 requires it).
- **Dependencies:** Phases 3 and 4 (auth, storage, form patterns); a dummy WhatsApp number (real one via REQ-023 before launch), REQ-022 and REQ-027 (careers fields/limits), REQ-019 (retention); written scope for URJ-061.
- **Deliverables:** WhatsApp entry points; Careers page and HR tooling; private resume handling.
- **Testing requirements:** URL-builder unit tests; upload-abuse integration tests; permission tests for HR/Super Admin-only access; webhook signature tests if URJ-061 proceeds.
- **Acceptance criteria:** Resumes are never publicly reachable; only authorised roles can view/download (audited); closed jobs are not public; WhatsApp link works on mobile and desktop.
- **Risks:** Personal-data handling and retention (R-05); discriminatory or non-compliant job wording (REQ-022); Business API onboarding delays.
- **Exit conditions:** HR acceptance of the application flow; security checklist for uploads passed.
- **Deferred:** WhatsApp Business API unless confirmed; email notifications to HR; automated retention purge if policy not defined.

## Phase 8 — Integration testing, security review and deployment

- **Objective:** Verify the whole system, close security findings, and release safely.
- **Scope:** E2E tests, security review and fixes, backups/monitoring, deployment pipeline, performance/accessibility audit, handover documentation.
- **Required tickets:** URJ-066, 067, 068, 073 (P0); URJ-065, 069, 070 (P1).
- **Dependencies:** Features from Phases 2–7 that are in the agreed MVP; hosting decisions (REQ-016); email provider if used.
- **Deliverables:** Passing E2E suite; security report with findings and dispositions; staging and production environments; backup/restore evidence; runbook; as-built documentation.
- **Testing requirements:** Full Security §20 list; restore drill; smoke tests post-deploy; Lighthouse/axe measurements recorded.
- **Acceptance criteria:** Security acceptance criteria 1–10 satisfied or exceptions signed by the owner; the dummy-data launch gate (URJ-073) passes; zero open critical/high findings; documented rollback; client acceptance of staging.
- **Risks:** Late discovery of defects; hosting/DNS delays; scope pressure to skip security work.
- **Exit conditions:** Production release approved by the owner; `Memory.md` records the release state and known issues.
- **Deferred (post-launch backlog):** MFA, email automation, advanced reporting, multilingual support, CMS for public content, any out-of-scope items in PRD §17.

---

## 2. MVP definition by phase

Minimum viable release = **Phases 1–5 plus the P0 tickets of Phase 6 (quotations), the P0 tickets of Phase 8**, assuming the client confirms Careers (Phase 7) and Calculator (demo only) are not launch-critical (PRD §16). If the client requires Careers at launch, add URJ-062–064; if the calculator is launch-critical, its demo specification must be replaced by a client-signed one before launch. In all cases launch is blocked until the dummy-data gate (URJ-073) passes.

## 3. Cross-phase rules

1. A ticket may begin only when its prerequisites (in `FEATURE_TICKETS.md`) are Done and any referenced Pending decision is recorded.
2. Changes to data model, API or permissions update the relevant document in the same PR (`Rules.md` §14).
3. At each phase exit, `Memory.md` is updated with completed ticket IDs, decisions, bugs/blockers, pending decisions, next action and real verification results.
4. New requirements arriving mid-project get a `REQ-###` ID or a new ticket; they do not silently expand an in-progress ticket.

## 4. Verification of this document

Phase membership of every ticket and the effort sums in §1 were recomputed by script from the `Milestone/Phase` and `Effort` fields in `FEATURE_TICKETS.md` after the 11 Dec 2026 update (earlier hand-written sums had been wrong and were replaced). If tickets change, recompute them.
