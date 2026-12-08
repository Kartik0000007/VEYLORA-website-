# VEYLORA — Migration Progress

**Last updated:** 8 December 2026
**Scope:** production migration to a pnpm monorepo — public website, admin console, shared package, existing Express/PostgreSQL backend.
**Rule:** a task is only marked DONE when an executed command verified it. No commits or pushes were made.

## Status summary

| Area | Status | Evidence |
|---|---|---|
| Monorepo scaffolding | DONE | `pnpm install` completed for 5 workspace projects |
| Shared TypeScript package | DONE | `tsc --noEmit` PASS; 9 unit tests PASS |
| Public website | DONE | `next build` PASS; lint PASS; HTTP smoke PASS |
| Admin console | DONE | `next build` PASS; lint PASS; HTTP smoke PASS |
| Backend compatibility | DONE | 14 backend unit tests PASS; additive query/update changes only |
| Documentation | DONE | This file plus architecture, env, API, deployment, report, rotation checklist |
| Live database E2E | BLOCKED | No isolated `TEST_DATABASE_URL`; production DB not touched |
| Git history integration of `VEYLORA-admin/` | BLOCKED | Commits/subtree operations not authorised |
| Credential rotation | OWNER ACTION | Prepared checklist; not performed |

## What was built

### 1. Monorepo

- Root `package.json` with workspace scripts and `packageManager: pnpm@9.15.4`.
- `pnpm-workspace.yaml` covering `apps/*`, `packages/*`, `backend`.
- Existing `backend/`, `database/`, `docs/`, `scripts/` preserved.
- `frontend/` (legacy static site) preserved and excluded from the new deploy path.

### 2. Shared package (`packages/shared`)

- Real domain types mirroring PostgreSQL/Express (`Product`, `Category`, `Collection`, `NewsletterSubscriber`, `AdminUser`, `SiteSettings`, inputs, query type).
- Typed API client with `credentials: 'include'`, CSRF double-submit (`XSRF-TOKEN` → `X-XSRF-TOKEN`), typed `ApiError`, and typed endpoints for every admin operation.
- Validation: Amazon.in-only affiliate URLs, product/category/collection fields, slug/email rules.
- Utilities: price formatting that handles `pg` DECIMAL strings, discount, slugify, dates, availability labels, safe image-host detection, grouping.
- Constants: navigation, 18 aesthetic moods, sort options, admin nav, settings keys/labels.
- Tests: 9 passing (`node --test`).

### 3. Public website (`apps/website`)

- Next.js 15 App Router, React 19, TypeScript, Tailwind 3, Playfair Display + Plus Jakarta Sans via `next/font`.
- Brand-preserving dark editorial system: charcoal surfaces, champagne gold, ivory text, serif display.
- Routes: home, shop, search, category, product, collections index/detail, aesthetics, trending, style edit, about, contact, FAQ, privacy, terms, affiliate disclosure, 404, error boundary.
- Server components with `safeFetch` fallbacks and designed empty states; dynamic rendering so builds do not require a database.
- Amazon.in affiliate links only, with `rel="sponsored noopener noreferrer"`, price-change disclaimers and affiliate disclosure.
- SEO: Metadata API, canonicals, Open Graph/Twitter, JSON-LD (Organization, WebSite, Product, BreadcrumbList), sitemap, robots.
- Permanent redirects from legacy `.html` paths.
- Search, category filter, price range, sort and pagination wired to the real API.
- Newsletter form wired to the real API.

### 4. Admin console (`apps/admin`)

- Separate Next.js 15 app; all browser API calls go to same-origin `/api/*`, proxied to Express via `rewrites()` so the HttpOnly session cookie and readable CSRF cookie stay on one origin.
- Login/logout/session verification via existing endpoints only. `AuthGuard` redirects on 401/403.
- Dashboard counts and recent products/collections from the live API.
- Products: list with search/category/status/sort/pagination; create/edit; publish/unpublish; feature/unfeature; delete with confirmation.
- Categories: list/search/sort, create/edit modal, activate/deactivate, product counts, delete with confirmation.
- Collections: list, create/edit, active toggle, ordered product selection, delete with confirmation.
- Newsletter: list/search/delete with confirmation.
- Settings: allowlisted keys grouped by section; only changed fields are written.
- No fake buttons; every action calls the API and surfaces real errors/empty/loading states.
- `noindex` and frame denial headers on every route.

### 5. Backend (additive compatibility only)

- `GET /api/products`: optional `q`, `min_price`, `max_price`, `sort`, `order`, admin-only `status`; `total_count` column and `X-Total-Count` header; `limit` capped at 100. Existing callers unchanged.
- `GET /api/categories`: optional `q`, `sort`, `order`.
- `PUT /api/products/:id`: explicit column allowlist so present fields (including `null`) are updated and absent fields are left alone. Slug normalisation and duplicate handling preserved.
- `PUT /api/categories/:id` and `PUT /api/collections/:id`: same present-key semantics, so the admin can clear descriptions, images and SEO fields. Required `name`/`slug` reject `null`.
- Auth, CSRF, RBAC, rate limiting/lockout, `token_version`, cookie names and route paths were not changed.
- Added a backend `test` script so existing tests can run under the workspace. No schema change was needed.

## Verification actually run

| Command | Result |
|---|---|
| `pnpm install` | PASS — 5 workspace projects, 440 packages added |
| `pnpm --filter @veylora/shared typecheck` | PASS |
| `pnpm --filter @veylora/website typecheck` | PASS |
| `pnpm --filter @veylora/admin typecheck` | PASS |
| `pnpm --filter @veylora/website build` | PASS — 19 routes built |
| `pnpm --filter @veylora/admin build` | PASS — 11 routes built |
| `pnpm --filter @veylora/website lint` | PASS — no warnings/errors |
| `pnpm --filter @veylora/admin lint` | PASS — no warnings/errors |
| `pnpm --filter @veylora/shared test` | PASS — 9/9 |
| `pnpm --filter veylora-backend test` | PASS - 14/14 |
| `node scripts/smoke.mjs` against built apps on 3100/3101 | PASS — 23/23 checks |

Smoke coverage: website pages (home, shop, aesthetics, collections, style edit, search, about, privacy, disclosure), 404, `robots.txt`, `sitemap.xml`, four legacy redirects (now `301`), admin login (200 + `noindex`), admin root redirect, admin dashboard shell. The backend health check was skipped because no API/database was running during the smoke run.

## Remaining work (honest)

1. **Live database integration testing — BLOCKED.**
   No isolated `TEST_DATABASE_URL` was provided. Full lifecycle tests (login → create product → publish → website visibility → edit → unpublish → delete; collections; newsletter) require a non-production database. The production database was not modified.
2. **Git subtree integration of `VEYLORA-admin/` — BLOCKED.**
   The original admin repository is preserved untouched at `VEYLORA-admin/` with its own `.git` and remote. Subtree integration requires commits, which were not authorised. Recovery bundles exist at `C:\Users\karti\AppData\Local\Temp\veylora-backup-20261208-130633`.
   Suggested later sequence (run only after committing is authorised):
   ```powershell
   git remote add veylora-admin https://github.com/Kartik0000007/VEYLORA-admin.git
   git fetch veylora-admin
   git subtree add --prefix=legacy/VEYLORA-admin veylora-admin/main --squash
   ```
   Do not delete `VEYLORA-admin/.git` until history is preserved and verified.
3. **Credential rotation — OWNER ACTION.**
   The previously exposed admin credential must be treated as compromised. The plaintext value in `docs/implementation/VEYLORA_GITHUB_PUSH_REPORT.md` was redacted in this work, but rotation is not performed. See `SECURITY-CREDENTIAL-ROTATION.md`.
4. **Production environment and deployment — NOT PERFORMED.**
   No deployment, DNS change, CORS change, database migration against production, or secret update was executed. See `DEPLOYMENT.md`.
5. **CI/CD workflows — NOT UPDATED.**
   Existing `.github/workflows/deploy.yml` targets the legacy static pipeline. It should be replaced or disabled before relying on CI. `next/font/google` also requires network during build.
6. **Optional password-change UI.**
   The backend endpoint exists (`POST /api/auth/password-change`) but the new admin does not yet expose a form. Rotation can be done through the endpoint or by re-seeding; adding a form is a follow-up.

## Git state

- No commits, pushes, resets, cleans, force-pushes, branch deletions or history rewrites were performed.
- The staged `VEYLORA-admin` gitlink was unstaged earlier; the nested repo is preserved.
- `.gitignore` remains staged from the earlier session.
- The nested admin repo, legacy `frontend/` tree, and all pre-existing modifications are preserved.

## Files of interest

- `apps/website/` — public site
- `apps/admin/` — curator console
- `packages/shared/` — shared types/client/validation
- `backend/src/controllers/productController.js`, `categoryController.js` — additive query/update changes
- `scripts/smoke.mjs` — HTTP smoke checks
- `docs/ARCHITECTURE.md`, `docs/ENVIRONMENT.md`, `docs/API.md`, `docs/DEPLOYMENT.md`, `docs/MIGRATION-REPORT.md`, `docs/SECURITY-CREDENTIAL-ROTATION.md`
