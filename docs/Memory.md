# Project Memory

Concise progress record. Do not copy other documents into it; link to them. Update after every meaningful milestone, with accurate status only (`docs/Rules.md` §14, §15).

**Last updated:** 12 Dec 2026 (URJ-002 drafted; waiting for local run results)

## Current project phase

**Phase 1: Architecture, repository setup and development foundation** (`docs/Phases.md`).
Phase 0 (client discovery) runs in parallel and does not block the build (dummy-data approach, PRD §19 D-07). It gates launch via URJ-073.

## Completed ticket IDs

None formally completed yet. A ticket is Done only after review and merge (Rules §16), and no Git repository exists yet.

## Implemented, awaiting owner review

| Ticket | State |
|---|---|
| URJ-001 Repository bootstrap and `Memory.md` | Implemented 12 Dec 2026. Verification below. Not reviewed or merged. |
| URJ-002 Client scaffold | Files drafted, **unverified** until `npm install`, lint, format check, build and dev run are executed locally. |

## Current ticket and files

**URJ-002 (in progress, working mode B: the owner runs the commands locally and pastes the output).** Drafted, **not verified**: `client/package.json` (scripts, no dependencies yet), `client/index.html`, `client/vite.config.js`, `client/eslint.config.js`, `client/.prettierrc.json`, `client/.prettierignore`, `client/src/main.jsx`, `client/src/App.jsx`, `client/src/styles/index.css`, `client/public/.gitkeep`. Dependencies are installed by the owner's `npm install` (versions come from the registry and the lockfile, not from us). Config syntax was written from knowledge of current tool versions and has not been run against the installed versions, so lint or build errors are possible.

**URJ-001** files created: `.gitignore`, `.editorconfig`, `.nvmrc` (`26`), `.env.example`, `README.md`, `docs/Memory.md`, `client/.gitkeep`, `server/.gitkeep`. Docs from the documentation phase already exist in `docs/` (8 files, including `DUMMY_DATA_REGISTER.md`).

## Important approved decisions

Full list with dates: `docs/PRD.md` §19 (D-01 to D-09). In short: Supabase Postgres and Supabase Auth; Express-issued HttpOnly per-device session cookie, no Supabase token in the browser; staff email and password only; sign-ups off, Data API off, RLS on; site and `/api` on one domain; MFA is P2; build with dummy data first and replace before launch.
Reading D-03 to D-06 as accepted was an interpretation of a bare "go"; the owner may correct it.

Implementation choice made in URJ-001 (not an owner decision): `.nvmrc` pins Node **26**. Nodejs.org lists v26 as LTS (entered LTS Oct 2026; v24 and v22 are also LTS). It has **not** been tested with the project toolchain; URJ-002 must verify it. Fallback: 24.

## Known bugs and blockers

| # | Item | Affects |
|---|---|---|
| B-01 | No Git repository exists and no host is chosen, so URJ-001 cannot be reviewed or merged through a PR, and branch protection cannot be set up. | Ticket completion, URJ-005 |
| B-02 | **Confirmed 12 Dec 2026:** the sandbox has no network. `npm view vite version` timed out (exit 124) and `curl https://registry.npmjs.org/vite` could not resolve the host (exit 6). `npm install` and registry version checks cannot run here. Either enable network access for the sandbox (settings) or run the tickets on a machine with network. | URJ-002 onward |
| B-03 | Sandbox has Node v22.23.5; project pins 26. Tooling checks run here would use a different Node. | URJ-002 to URJ-004 |
| B-04 | No Supabase development project yet (REQ-031). | URJ-020 and all of Phase 3 |
| B-05 | SEO rendering strategy (Architecture §6.2) not approved. | URJ-012, URJ-019 |

No code defects exist (no application code written yet).

## Pending client decisions

Not blocking the build; all needed before launch (URJ-073). Full table: `docs/PRD.md` §18.3.
Near-term: REQ-031 (Supabase owner, plan, region), REQ-016 (hosting, one domain), REQ-017 (custom SMTP), REQ-015 (roles matrix), REQ-032 (who supplies each real item).
Content and brand: REQ-006 to REQ-010, REQ-014. Business rules: REQ-002, 003, 004, 005, 011, 012, 019, 021 to 023, 025 to 028.

## Next recommended action

**Finish URJ-002:** the owner runs the commands from the chat on a machine with network (Node 26, fallback 24), pastes the real output, and we fix any errors. Then URJ-003 (server scaffold). In parallel, the owner can start B-04 (create the Supabase dev project) and start collecting real content (URJ-006, URJ-007).

## Latest verification and test results

Run on 12 Dec 2026 in the sandbox (real output, not assumed):

| Check | Result |
|---|---|
| `.gitignore` in a temporary Git repo: `.env`, `server/.env`, `client/.env`, `client/.env.local`, `server/.env.production`, `node_modules/`, `client/node_modules/`, `server/uploads/`, `client/dist/`, `server/logs/`, `backups/*.dump`, `*.pem` | All ignored (12 of 12) |
| Files that must stay tracked: `.env.example`, `.nvmrc`, `.editorconfig`, `README.md`, `docs/PRD.md`, `client/.gitkeep`, `server/.gitkeep` | Not ignored (7 of 7) |
| `git status` in the temporary repo after creating those secret and build files | Showed only `.editorconfig`, `.env.example`, `.gitignore`, `.nvmrc`, `README.md`, `client/`, `docs/`, `server/`; none of the secret files |
| Secret-pattern scan of 15 files (private keys, JWT-like tokens, AWS keys, real-looking Supabase keys, Postgres URLs with passwords, long tokens, assigned secret values) | 0 real findings. 2 matches were a URL path in `docs/PRD.md` (false positive). |
| `.env.example` contains only placeholders (`CHANGE_ME`, empty values, `example.com`, deliberately invalid phone `910000000000`) | Confirmed by the scan and by reading |

Not run: URJ-002 install/lint/format/build/dev (needs network; pending the owner's local run); unit tests; CI (URJ-005).
