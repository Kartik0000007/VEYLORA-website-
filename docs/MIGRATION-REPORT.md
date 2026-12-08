# VEYLORA — Migration Report

**Date:** 8 December 2026
**Result:** the public website, admin console and shared package are implemented, built, linted and smoke-tested. The existing Express/PostgreSQL backend is preserved with additive compatibility changes. No commits, pushes, deployments, database writes or credential rotations were performed.

## What changed

| Before | After |
|---|---|
| Static `frontend/` site + separate admin repo | pnpm monorepo with `apps/website`, `apps/admin`, `packages/shared` |
| Admin served cross-origin from the API | Admin uses same-origin `/api` proxy, fixing the CSRF-cookie origin bug without changing backend auth |
| No shared types/client | One typed package used by both apps |
| No product search/sort/pagination API | Additive `q`, price range, `sort`, `order`, `status`, `total_count` |
| Product/category/collection update used `COALESCE` (could not clear fields) | Explicit column allowlists; present fields written (including null), absent fields untouched |
| No Next.js SEO/redirects | Metadata API, JSON-LD, sitemap, robots, permanent legacy redirects |
| No repeatable smoke checks | `scripts/smoke.mjs` with 23 read-only checks |

## Verification results

- `pnpm install` — PASS
- Typecheck (shared, website, admin) — PASS
- Production builds (website, admin) — PASS
- Lint (website, admin) — PASS, no warnings
- Shared unit tests — 9/9 PASS
- Backend unit tests - 14/14 PASS
- HTTP smoke against built apps — 23/23 PASS

## Security posture

- No real secrets were added to tracked files. The previously exposed admin password was redacted from a tracked document in the working tree.
- `backend/.env` was not read, printed, staged or overwritten.
- Auth was not weakened or re-invented: same JWT cookie, double-submit CSRF, RBAC, rate limiting/lockout, `token_version`, same endpoints.
- Affiliate URLs are validated as Amazon.in only. No products, prices, ratings or links were fabricated.
- The admin is marked `noindex` and cannot be framed.

## Honest limitations

1. **No live database E2E.** No isolated `TEST_DATABASE_URL` was available, and the production database was deliberately untouched. The UI/API paths are type-checked, built and unit-tested, but the full create→publish→browse→delete lifecycle against a real database is unverified.
2. **No Git integration of the nested admin repo.** `VEYLORA-admin/` is preserved with its history; subtree integration needs commits, which were not authorised. Bundles exist for recovery.
3. **No credential rotation.** The exposed credential is still considered compromised until the owner rotates it. A checklist is provided.
4. **No deployment or CI update.** Existing workflows still target the legacy static pipeline. `next/font/google` needs network at build time.
5. **No password-change UI in the new admin.** The backend endpoint exists and is documented, but the console does not yet expose a form.
6. **`next lint` is deprecated** in Next.js 15 and will be removed in 16; migrate to the ESLint CLI later.

## Recommended next steps

1. Rotate the admin password and any other potentially exposed secret (`docs/SECURITY-CREDENTIAL-ROTATION.md`).
2. Provision an isolated test database and run the full lifecycle E2E.
3. Decide on the admin repository history strategy and perform subtree integration with authorisation.
4. Update CI/CD to build the monorepo and pass the production environment variables.
5. Deploy to staging, run `scripts/smoke.mjs`, then promote.
