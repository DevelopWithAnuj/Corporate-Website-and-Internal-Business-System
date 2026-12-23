# Frontend Specification

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** 05 of 07 · `docs/FRONTEND_SPECIFICATION.md`
**Status:** Draft v0.2 (11 Dec 2026). Design tokens and layouts are **Proposed** and provisional until brand assets (REQ-008) and content (REQ-007, 009, 010) arrive.

Stack (Confirmed): React + JavaScript + Vite + HTML/CSS, Tailwind CSS where appropriate. Component rules are in `Rules.md` §4, §9, §10. Terminology is defined in `PRD.md` §0.

**Dummy content (D-07):** wherever this specification says content must be real, verified or supplied, the dummy content pack (Rules §17, ticket URJ-071) fills it during the build, clearly fake and swappable. Real content replaces it before launch (URJ-073). Nothing in the pack may look like a real person, brand, certificate or registration number.

---

## 1. Brand identity requirements and missing assets

**None of the following has been supplied. Nothing below is a real URJAVYA brand element.**

| Needed                                                                   | Status                                                                                                                                                           | Fallback until supplied                                                                                 |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Logo (SVG preferred; light/dark; favicon; social preview image)          | Favicon image set is present in `client/public/favicons/` (owner directed use); full SVG/light-dark lockups and social preview image remain unprovided — REQ-008 | Use the supplied icon beside the text wordmark "URJAVYA POWER"; do not invent alternate logo artwork    |
| Brand colours and usage guidelines                                       | Missing                                                                                                                                                          | Provisional tokens in §4                                                                                |
| Typeface preference                                                      | Missing                                                                                                                                                          | Open-licence fonts in §4                                                                                |
| Company details (address, phones, emails, GST/CIN, social links)         | Missing — REQ-009                                                                                                                                                | Empty-state placeholders labelled `TBD`; never fake data                                                |
| Photography/illustrations (projects, team, facilities)                   | Missing                                                                                                                                                          | Neutral abstract/pattern placeholders; no stock photo of "real" people presented as staff               |
| Leadership, awards, certificates (names, images, documents, permissions) | Missing — REQ-010                                                                                                                                                | Pages built with data-driven components that render a clear "content pending" state in development only |
| Product data (categories, specs, images)                                 | Missing — REQ-007                                                                                                                                                | Admin-driven; empty catalogue state                                                                     |
| Tone of voice and copy                                                   | Missing                                                                                                                                                          | Plain, factual English; no unverifiable superlatives or numerical claims                                |

All images must be client-owned or properly licensed; do not use the reference site's assets or images hosted on third-party demo servers.

## 2. Reference website observations

Condensed from `PRD.md` Appendix A. **Limits of the audit:** pages were fetched as text; visual rendering, animations, interactions, floating widgets, responsive behaviour and the login-protected CRM were **not** observed.

Observed (text-level): top contact strip; main menu with dropdown groups; hero with a primary call to action; product category tiles and carousel; product cards with size/price information; FAQ accordion; short contact form (name, phone, email, message); careers page with culture text, application form with resume upload and an openings list; footer with link groups.
Adopted as _patterns only_: persistent access to contact information, a clear primary CTA, category-led product discovery, FAQ for objection handling, short forms, separate careers form.
Not adopted: its copy, imagery, claims, pricing/subsidy figures, theme styling, shopping-cart flow.

## 3. Original design direction for URJAVYA POWER

Professional, trustworthy industrial/corporate. Calm, high-contrast, content-first; strong typographic hierarchy; generous whitespace; restrained use of one accent colour for calls to action; real photography when available. Avoid carousels that auto-advance, parallax, heavy animation, and decorative effects that slow the page or reduce legibility. Motion limited to subtle transitions (≤ 200 ms) and respects `prefers-reduced-motion`.

Principles: **clarity** (one primary action per view), **credibility** (only verifiable claims), **consistency** (shared components), **accessibility** (AA), **performance** (lean bundles, optimised images).

## 4. Colour tokens and typography (provisional)

Tokens are defined once as CSS custom properties and mapped into the Tailwind theme (URJ-009). Component code references tokens, never raw hex values.

| Token                                             | Proposed value                                | Purpose                                                    |
| ------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------- |
| `--color-primary-900`                             | `#0B2540`                                     | Headings, header/footer background                         |
| `--color-primary-700`                             | `#12507B`                                     | Links, primary buttons                                     |
| `--color-primary-100`                             | `#E6F0F7`                                     | Tinted surfaces                                            |
| `--color-accent-500`                              | `#F2A900`                                     | Highlights/CTA accents (amber, "energy")                   |
| `--color-accent-700`                              | `#8A5E00`                                     | Contrast-safe accent text on light backgrounds             |
| `--color-neutral-900`                             | `#111827`                                     | Body text                                                  |
| `--color-neutral-600`                             | `#4B5563`                                     | Secondary text                                             |
| `--color-neutral-400`                             | `#7D8793`                                     | Contrast-safe control borders                              |
| `--color-neutral-200`                             | `#E5E7EB`                                     | Decorative dividers only; not essential control boundaries |
| `--color-neutral-50`                              | `#F9FAFB`                                     | Page background alt                                        |
| `--color-success` / `warning` / `danger` / `info` | `#15803D` / `#B45309` / `#B91C1C` / `#1D4ED8` | Status colours (always paired with icon + text)            |

These are **placeholders**, not brand colours. Automated WCAG relative-luminance checks are in `client/src/__tests__/tokens.test.js`. Recorded ratios:

| Foreground / background                       |                    Contrast |       Threshold |
| --------------------------------------------- | --------------------------: | --------------: |
| Primary 900 / white                           |                     15.52:1 |      4.5:1 text |
| Primary 700 / white                           |                      8.54:1 |      4.5:1 text |
| Neutral 900 / white                           |                     17.74:1 |      4.5:1 text |
| Neutral 600 / white                           |                      7.56:1 |      4.5:1 text |
| Accent 700 / white                            |                      5.70:1 |      4.5:1 text |
| Success / warning / danger / info / white     | 5.02 / 5.02 / 6.47 / 6.70:1 |      4.5:1 text |
| Primary 900 / accent 500                      |                      7.72:1 |      4.5:1 text |
| Neutral 400 / white; neutral 400 / neutral 50 |               3.65 / 3.49:1 | 3:1 UI boundary |

`--color-accent-700` was darkened from its proposed `#B37A00` (3.68:1 on white), and `--color-neutral-400` was added for essential control boundaries. The original neutral 200 remains suitable only for non-essential dividers (1.24:1 on white). Measurements are automated token-pair checks, not a full accessibility audit.

**Typography (Proposed):** Inter (variable 100–900 for body/UI) and Poppins (500/600/700 for headings) — both SIL Open Font License; Latin WOFF2 subsets are self-hosted in `client/public/fonts/` with their license files and `font-display: swap`; system-font fallback stack. Scale (rem): 0.875 / 1 / 1.125 / 1.25 / 1.5 / 1.875 / 2.25 / 3. Body 16 px minimum, line-height 1.5–1.7, measure ≤ 75 characters. Currency/number display uses tabular figures in tables.

## 5. Spacing, layout and responsive breakpoints

- Spacing scale: 4 px base (Tailwind default scale). Section vertical rhythm 48/64/96 px (mobile/tablet/desktop).
- Container: max width 1200 px (public), full-width fluid in staff app with max content widths for readability.
- Grid: 4 columns mobile, 8 tablet, 12 desktop.
- Breakpoints (Tailwind defaults): base ≥ 360, `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. Design mobile-first; verify at 360, 768, 1024, 1280.
- Radii: 6 px controls, 12 px cards. Elevation: two levels only.
- No horizontal page scroll at any width; wide tables scroll within a bordered container or collapse to card rows below `md`.

## 6. Navigation, mobile navigation and footer

**Public header (desktop ≥ `lg`):** logo (home link) · primary links: Home, About, Leadership, Awards & Certificates, Products (dropdown of active categories from the API), Careers, Contact · right side: WhatsApp button (if number supplied), "Staff Login" (low emphasis). Optional slim top bar with phone/email once REQ-009 is answered. Header is sticky with reduced height on scroll; active link indicated by underline + `aria-current="page"`.

**Mobile navigation (< `lg`):** hamburger button (`aria-expanded`, `aria-controls`, label "Menu") opens a full-height panel/drawer; focus moves into the panel, is trapped while open, `Esc` closes, focus returns to the button; Products expands as an accordion; large tap targets (≥ 44 px); the primary CTA ("Request a quote"/Contact) pinned at the bottom of the panel; body scroll locked while open.

**Footer:** company name and description, address/phone/email (once known), quick links, product categories, social links (only if supplied), legal links (Privacy Policy — content pending REQ-019), copyright with year. Dark primary background with accessible link contrast.

**Skip link** ("Skip to main content") is the first focusable element on every layout.

**Staff app layout:** left sidebar (collapsible; becomes a drawer < `lg`) with role-aware items; top bar with page title, user menu (profile, change password, sign out); content area with breadcrumb. Items that the user lacks permission for are not shown (cosmetic only; backend enforces).

## 7. Reusable React components

Located in `client/src/components/` unless noted. Each has defined states (default, hover, focus, disabled, error where relevant) and accessible names.

| Component                                                                    | Notes                                                           |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `Button` (variants: primary, secondary, ghost, danger; sizes; loading state) | Native `<button>`/`<a>` semantics                               |
| `Input`, `Textarea`, `Select`, `Checkbox`, `RadioGroup`, `FileInput`         | Wrapped by `FormField` (label, hint, error, `aria-describedby`) |
| `Card`, `Badge`, `StatusPill` (text + icon + colour)                         |                                                                 |
| `Alert`/`Toast`                                                              | `role="alert"` for errors, `role="status"` for success          |
| `Modal`/`ConfirmDialog`                                                      | Focus trap, `Esc`, labelled                                     |
| `Tabs`, `Accordion` (FAQ)                                                    | ARIA patterns                                                   |
| `Table`, `Pagination`, `SortHeader`, `FilterBar`, `SearchInput`              | Responsive behaviour per §5                                     |
| `Spinner`, `Skeleton`, `EmptyState`, `ErrorState`                            | See §16                                                         |
| `Breadcrumbs`, `PageHeader`, `Section`                                       |                                                                 |
| `SEO` (document title/meta/canonical/Open Graph)                             | Per-page                                                        |
| `ProtectedRoute`, `RequirePermission`                                        | UX only                                                         |
| `WhatsAppButton`                                                             | Builds `wa.me` link from public config                          |
| `MoneyText`, `DateText`, `PhoneLink`                                         | Central formatters                                              |
| `Layouts`: `PublicLayout`, `StaffLayout`, `AuthLayout`                       | `client/src/layouts/`                                           |

## 8. Page-by-page layout specifications (public)

All pages: skip link → header → `<main>` with one `<h1>` → footer. Sections use `<section aria-labelledby>`.

**Home** — (1) Hero: headline, one-sentence description, primary CTA "Request a quote"/"Contact us", secondary CTA "View products"; image area (placeholder until supplied). (2) Product category grid (from API; hidden if none). (3) About strip (short text + link). (4) Trust section: certificates/awards **only if verified items exist**; otherwise omitted. (5) How we work / capabilities (content supplied). (6) FAQ accordion (client-approved Q&A). (7) CTA band with enquiry/WhatsApp. All numeric claims require client-verified sources (REQ-026).

**About** — page header, story/mission (text blocks), capabilities, service area, CTA. Layout: two-column text+image on `lg`, stacked on mobile.

**Leadership** — grid of profile cards (photo with alt, name, designation, short bio); supports two groups (e.g. Board, Management) if client provides them. Cards are not links unless bios exist.

**Awards & Certificates** — filterable gallery/list (title, issuer, year, image/thumbnail); click opens an accessible lightbox with caption and a "download PDF" link only when the document is public.

**Products** — see §9.

**Contact** — two-column on `lg`: enquiry form (left), contact details and map link (right). Map is a link out or a lazy-loaded embed, decided with client to avoid third-party tracking by default.

**Careers** — see §13. **Login** (`/login`) — centred card, email/password, generic error, "Forgot password".

**404 / error pages** — friendly message, search/navigation links.

## 9. Product cards and product detail pages

**Category listing (`/products`)**: grid of category cards (image, name, short description). **Product list (`/products/:category`)**: breadcrumb, category intro, grid (1 col mobile, 2 `md`, 3–4 `lg`), optional filters (only if the data supports them), pagination or "load more".

**Product card:** image (aspect 4:3, lazy-loaded, `alt` from data), name, short description (2-line clamp), key spec chips (from `specifications`, max 3), price **only if `price_visible`** (REQ-014; otherwise "Request a quote"), primary button "Request a quote", whole card has one clear link target.

**Product detail:** breadcrumb; image gallery (keyboard accessible thumbnails); `<h1>` name; short description; specification table (`<table>` with `<th scope>`); description; downloads (datasheets if provided); sticky "Request a quote" panel on `lg` / bottom action bar on mobile; related products. The "Request a quote" action opens the enquiry form prefilled with product reference. JSON-LD `Product` markup only with verified data (no invented ratings or prices).

## 10. Contact and enquiry forms

Fields (Proposed): Full name* · Phone* · Email (optional/required — decide with client) · Message* · Product (prefilled/hidden when from a product page) · consent checkbox with link to privacy policy* · honeypot (visually hidden, `aria-hidden`, `tabindex=-1`). Inline validation on blur and submit; error summary at top for screen readers; submit button shows loading state and prevents double submit; a generated `submissionId` avoids duplicates.
States: success (clear confirmation with next-step text, focus moved to the message), validation error, rate-limited error ("Please try again later"), server error (retry, alternate contact), offline.
Phone validation allows international formats; normalisation rules are defined once (utility).

## 11. CRM dashboard layout (staff app)

**Dashboard (`/app`)**: row of metric cards (counts by status, new today, follow-ups due, quotations by status — exact metrics depend on REQ-021 and REQ-004), "My follow-ups" list, recent activity, and a quick "New lead" action. Role scope: Sales Executive = own, Sales Manager = team, admin roles = all.

**Lead table (`/app/leads`)**

- Toolbar: search (name/phone/email), filters (status, owner, source, date range, product), sort, "New lead".
- Columns: Name (link), Phone, Source, Product, Status (`StatusPill`), Owner, Created, Last activity, actions menu. Selection checkboxes appear only for roles allowed to bulk-assign (Sales Manager and admin roles).
- Server-side pagination, sorting, filtering; URL query string reflects filters (shareable). Debounced search (300 ms).
- **Status indicators:** pill with colour **and** text/icon; mapping from the configured pipeline (labels not hardcoded in components). Overdue follow-up marked with icon + text.
- Mobile (< `md`): rows become cards showing name, status, owner, phone with tap-to-call.
- States: loading skeleton rows; empty ("No leads match your filters" with clear-filters action; first-use empty with explanation); error with retry.

**Lead detail (`/app/leads/:id`)**: header (name, status selector, owner selector for permitted roles), contact panel, source/product info, **activity timeline** (note/call/status/assignment/follow-up with author and time), add-activity form (type, note, follow-up date), related quotations, "Create quotation" and "Convert to customer" actions (permission-aware).

## 12. Quotation editor, PDF preview and calculator interface

**Quotation list (`/app/quotations`)**: table with number, customer/lead, status pill, total, valid-until, owner, updated; filters by status/date/owner.

**Quotation editor (`/app/quotations/:id`)**

- Header: number (server-assigned), status, revision, lead/customer selector.
- Line items grid: product picker (searchable, from catalogue) or free-text item, description, quantity, unit, unit price, discount, tax (from configured tax rules), line total. Add/remove/reorder rows; keyboard-operable; numeric inputs with proper `inputmode`.
- Summary panel: subtotal, discount, tax, grand total — **displayed from server calculation**; the UI may show an instant preview but must refresh from the server on save, and the server value wins. Rounding and currency from configuration.
- Terms/notes fields (default terms from configuration — content `TBD`, REQ-012).
- Actions per role/status: Save draft, Submit for approval (if required), Approve (authorised only), Mark sent, Create revision, Download PDF. Disabled actions explain why (tooltip/inline text).
- Warnings: unsaved changes guard; price/discount threshold notice; expired validity.
- **PDF preview:** a "Preview PDF" panel/modal embedding the server-generated PDF (with a download button as fallback for browsers that cannot embed). Layout awaits REQ-028.
- Issued quotations render read-only with a "Create revision" action.

**Calculator interface** — built from the DEMO specification (URJ-056) with a visible "Demo estimate" label; the real fields, labels, units and results arrive with the signed-off specification (REQ-002/025). Interface principles that will apply once defined: inputs with units and valid ranges; instant results with the formula assumptions and disclaimers shown; results can be printed or turned into a lead/quotation (P2); accessible live-region updates for results; no invented formulas.

## 13. Careers listing and application forms

**Listing (`/careers`)**: intro, culture text (client supplied), open jobs as cards (title, department, location, type, short description, "Apply"), empty state ("No openings right now — you can still send your details" if the client wants a general application). Job content must be reviewed for compliance (REQ-022); do not copy the reference listing's restrictive wording.
**Application form**: Full name*, Phone*, Email*, Position* (preselected from the chosen job), Experience band* (options from client), Resume* (PDF, size limit per REQ-027) with drag-and-drop **and** a standard file button, consent*, honeypot. Shows file name/size, allows removal; upload progress; clear error messages (type/size); success state with confirmation text. Alternative contact block (HR email/phone) shown once supplied.
**Staff (HR) screens**: jobs table and editor (draft/open/closed); applications table with filters (job, status, date), detail drawer with secure resume link, status selector, internal notes.

## 14. Accessibility requirements

- WCAG 2.2 AA; semantic landmarks (`header`, `nav`, `main`, `footer`), headings in order, one `h1` per page.
- Full keyboard operability; visible focus ring (≥ 3:1 contrast); focus management on route change (move to `h1` or main, announce title); modal/drawer focus traps.
- Forms: visible labels, programmatic association, error text linked via `aria-describedby`, `aria-invalid`, error summary; autocomplete attributes where appropriate.
- Status/validation announcements via `aria-live`; colour never sole indicator; text resize to 200 % without loss; reflow at 320 px; target size ≥ 24 px minimum with ≥ 44 px on touch UIs.
- Media: alt text, captions where relevant; no auto-playing audio/video; respect `prefers-reduced-motion`.
- Testing: automated (axe in tests/CI) plus manual keyboard and screen-reader spot checks per release. **Automated tools do not prove compliance;** report what was actually run.

## 15. SEO metadata and semantic HTML

- Per-route `<title>` (≤ ~60 chars) and meta description (≤ ~160), canonical URL, Open Graph/Twitter tags, `lang="en"`, robots rules (`noindex` for `/app/*`, `/login`, thank-you pages).
- `sitemap.xml` and `robots.txt` generated at build/deploy; Organization JSON-LD (only verified data); breadcrumb markup on product pages.
- Clean readable URLs/slugs; 301 handling for slug changes; proper 404 status for unknown routes where server rendering allows.
- Rendering strategy for crawlers is pending approval (`TECHNICAL_ARCHITECTURE.md` §6.2). Semantics do not depend on it.
- Image optimisation: modern formats (WebP/AVIF) with fallbacks, explicit width/height to avoid layout shift, `loading="lazy"` below the fold, `srcset`/`sizes`, hero image prioritised.
- Performance budget (Proposed, measure in URJ-069): initial JS for the home page ≤ ~170 KB gzip; staff-app code split from public.

## 16. Loading, empty, success and error states

Every data-driven view defines all four:

| State   | Pattern                                                                                                                                   |
| ------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Loading | Skeletons matching layout for lists/cards; spinner only for short actions; `aria-busy`; no layout shift                                   |
| Empty   | Explain why it is empty and what to do next (CTA); distinct "no results for filters" vs "nothing yet"                                     |
| Success | Inline confirmation or toast (`role="status"`), concise; after form success show clear next steps                                         |
| Error   | Human-readable message, retry action, request ID shown for support (from API envelope); never raw error text; form errors are field-level |

Additional: offline notice; session-expired modal preserving unsaved work; global error boundary page; permission-denied view (403) distinct from not-found (404).

## 17. API integration points

All calls go through `client/src/services/apiClient.js`, which handles base URL (same origin, `/api/v1`), JSON, error-envelope normalisation, sending the session cookie (`credentials: 'include'`) and the CSRF header, redirect to login on 401, request cancellation, and retry policy for idempotent GETs only. No token is ever kept in the browser.

| Screen / feature              | Endpoints (`/api/v1`, Proposed)                                                                                            |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Nav categories, product pages | `GET /product-categories`, `GET /products`, `GET /products/:slug`                                                          |
| Contact / product enquiry     | `POST /enquiries`                                                                                                          |
| Careers                       | `GET /jobs`, `GET /jobs/:slug`, `POST /applications` (multipart)                                                           |
| Auth                          | `POST /auth/login`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`, `/auth/accept-invite`, `GET /auth/me` |
| Users                         | `GET/POST /users`, `PATCH /users/:id`, `PATCH /users/:id/role`, `POST /users/:id/(invite                                   | disable | reset-password)` |
| Leads                         | `GET/POST /leads`, `GET/PATCH /leads/:id`, `POST /leads/:id/assign`, `GET/POST /leads/:id/activities`                      |
| Customers                     | `GET/POST /customers`, `GET/PATCH /customers/:id`, `POST /leads/:id/convert`                                               |
| Quotations                    | `GET/POST /quotations`, `GET/PATCH /quotations/:id`, `POST /quotations/:id/(submit                                         | approve | send             | revise)`, `GET /quotations/:id/pdf` |
| Staff products                | `POST/PATCH/DELETE /products`, `POST /products/:id/images`                                                                 |
| HR                            | `POST/PATCH /jobs`, `GET /applications`, `PATCH /applications/:id`, `GET /applications/:id/resume`                         |
| Calculator                    | undefined (REQ-002)                                                                                                        |
| WhatsApp                      | none for click-to-chat (client-side link)                                                                                  |

Endpoint names are provisional and tracked in tickets; the API contract is the source of truth once implemented.

## 18. Image and asset management

- Source files kept in design storage (outside repo if large); optimised derivatives in `client/src/assets/` or served from storage/CDN for admin-managed images.
- Naming: lower-case kebab-case with descriptive names; every content image has `alt` text maintained with the data.
- Required derivatives: responsive widths (e.g. 480/768/1200/1600) in WebP/AVIF + JPEG fallback; logo SVG; favicon set; Open Graph 1200×630.
- Licensing record: a simple `assets/LICENSES.md` listing owner/licence for each non-trivial asset. No hot-linking of third-party images.
- Admin-uploaded images pass server validation (type, size, re-encode); alt text required at upload.
- Use SVG icons (one icon set, imported per icon) with `aria-hidden` when decorative.
