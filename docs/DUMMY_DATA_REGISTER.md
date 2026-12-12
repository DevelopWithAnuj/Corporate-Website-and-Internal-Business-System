# Dummy Data Register

**Project:** URJAVYA POWER PRIVATE LIMITED
**Document:** supporting file for `docs/Rules.md` §17 and ticket URJ-073
**Status:** Draft v0.1 (11 Dec 2026). Update this file in the same PR that adds any dummy item.

Purpose: every dummy item is listed here so it can be found and replaced with real data before launch. **Status values:** `Dummy` (placeholder in use) · `Real` (replaced and verified) · `Removed`.

| # | Item | Where it lives | How it is flagged | Real data from | Owner | Status |
|---|---|---|---|---|---|---|
| 1 | Company name (given by client), logo (text wordmark only) | `client/src/content/dummy/company.js`, `assets/` | `dummy: true` on logo | REQ-008 logo files | Client | Dummy |
| 2 | Company address, phones, emails, GST/CIN, social links | `content/dummy/company.js` | `dummy: true`; `example.com`, `0000000000` | REQ-009 | Client | Dummy |
| 3 | About text, company story, capabilities | `content/dummy/about.js` | `dummy: true` | Client text (REQ-010) | Client | Dummy |
| 4 | Leadership profiles and photos | `content/dummy/leadership.js` | Names like "Sample Person 1"; generic avatar | REQ-010 | Client | Dummy |
| 5 | Awards and certificates | `content/dummy/awards.js` | "Sample Certificate"; generated placeholder images | REQ-010 (documents and permission) | Client | Dummy |
| 6 | Home sections (FAQ, trust, how we work) | `content/dummy/home.js` | `dummy: true` | Client | Client | Dummy |
| 7 | Product categories (10 working categories following the reference range) | `server/src/db/seeds/dummy/categories.js` | `is_dummy = true` | REQ-007 | Client | Dummy |
| 8 | Products, specs, images, prices, price visibility | `seeds/dummy/products.js` | `is_dummy = true`; fake prices | REQ-007, REQ-014 | Client | Dummy |
| 9 | Lead pipeline stages and lead sources | `server/src/config/pipeline.dummy.js` | `"dummy": true` | REQ-021 | Client | Dummy |
| 10 | Sample leads/customers (dev only) | `seeds/dummy/leads.js` | `is_dummy = true`; never loaded in production | n/a (delete) | Developer | Dummy |
| 11 | Tax rule | `seeds/dummy/tax_rules.js` | `is_dummy = true`; obviously fake rate | REQ-011 | Client | Dummy |
| 12 | Quotation number format, validity, terms text, discount threshold, approval rule | `server/src/config/quotation.dummy.js` | `"dummy": true`; DEMO watermark on PDFs | REQ-004, REQ-012 | Client | Dummy |
| 13 | Quotation PDF layout | `server/src/services/pdf/` | DEMO watermark | REQ-028 | Client | Dummy |
| 14 | Calculator specification (demo formula and constants) | `server/src/config/calculator.dummy.js` | `"dummy": true`; "Demo estimate" label | REQ-002, REQ-025, REQ-026 | Client | Dummy |
| 15 | WhatsApp number and prefilled message | env `VITE_WHATSAPP_NUMBER` (dummy `910000000000`) | invalid number on purpose | REQ-023 | Client | Dummy |
| 16 | Job postings and application fields | `seeds/dummy/jobs.js` | `is_dummy = true` | REQ-022, REQ-027 | Client/HR | Dummy |
| 17 | Staff test users (dev/staging only) | created via the invite flow in dev | `is_dummy = true`; `example.com` | n/a (delete) | Developer | Dummy |
| 18 | Privacy policy and terms text | `content/dummy/legal.js` | `dummy: true` | REQ-019 (counsel) | Client | Dummy |
| 19 | Email sender and transport | dev console transport | env only | REQ-017 | Client | Dummy |
| 20 | Supabase projects (dev/staging) | Supabase dashboard | separate from production | REQ-031 | Owner | Dummy |
| 21 | Domain, hosting, TLS | n/a yet | n/a | REQ-016 | Client | Dummy |

## Replacement procedure

1. Client supplies each real item (REQ-032 records who and when).
2. Enter database items through the admin screens (categories, products, tax rule, jobs) or replace content files for public pages; remove the corresponding `is_dummy` rows/flags.
3. Update the Status column here to `Real`.
4. Run the launch gate (URJ-073). It must pass with zero dummy rows, zero dummy imports in the production bundle, `ALLOW_DUMMY_DATA=false`, and no dummy staff users.
5. Create the real Super Admin in production with the bootstrap script (URJ-026); never copy dev users.
