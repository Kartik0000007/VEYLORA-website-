# VEYLORA — Deployment Guide

This guide describes the intended production topology. It does **not** claim any deployment has been performed.

## 1. Components

| Component | Suggested host | Notes |
|---|---|---|
| Public website (`apps/website`) | Vercel / Node host | Next.js 15, SSR/ISR. Needs server runtime for dynamic routes. |
| Admin console (`apps/admin`) | Vercel / Node host | Must be private or access-controlled at the edge in addition to app auth. |
| API (`backend/`) | Render / Railway / Fly / VPS | Node 20+, HTTPS required in production. |
| PostgreSQL | Managed Postgres | Apply migrations before starting the API. |

Recommended: separate hostnames, e.g. `www.example.com`, `admin.example.com`, `api.example.com`.

## 2. Order of operations

1. **Database**
   ```powershell
   cd backend
   npm run migrate
   ```
   Migrations are additive (`001`–`006`). Review before applying to a production database. Do not run the seed script against production.
2. **Backend**
   - Set `NODE_ENV=production`, `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `API_BASE`.
   - Start with `node src/index.js` (or a process manager).
   - Verify `GET /api/health`.
3. **Website**
   - Set `API_INTERNAL_URL=https://api.example.com` and `NEXT_PUBLIC_SITE_URL=https://www.example.com`.
   - Build: `pnpm --filter @veylora/website build`.
   - Start: `pnpm --filter @veylora/website start`.
4. **Admin**
   - Set `API_PROXY_TARGET=https://api.example.com` and `NEXT_PUBLIC_WEBSITE_URL=https://www.example.com`.
   - Build: `pnpm --filter @veylora/admin build`.
   - Start: `pnpm --filter @veylora/admin start`.
   - The `/api/*` rewrite proxies to the API. Keep the API reachable from the admin server.
5. **DNS/TLS**
   - HTTPS everywhere. Production cookies are `Secure` and `SameSite=None`.
   - Point the old static-site domain at the new website so legacy `.html` redirects apply.

## 3. CORS

If the browser ever calls the API directly (not through the Next proxy), list every browser origin:

```
CORS_ORIGIN=https://www.example.com,https://admin.example.com
```

With the bundled proxy architecture, browser calls are same-origin and CORS is not exercised for those requests; the proxy server calls the API without an Origin header.

## 4. Build prerequisites

- Node.js 20+ (tested on Node 24).
- pnpm 9.15.4 (`corepack enable` or `npm i -g pnpm@9.15.4`).
- Network access during build for `next/font/google` (Playfair Display, Plus Jakarta Sans). If the CI environment is offline, pre-download the fonts or switch to `next/font/local`.
- No database is required to build. Data pages are dynamic and fall back to empty states; `sitemap.ts` degrades to static routes when the API is unavailable.

## 5. Verification after deploy

```powershell
$env:WEBSITE_URL='https://www.example.com'
$env:ADMIN_URL='https://admin.example.com'
$env:API_URL='https://api.example.com'
node scripts/smoke.mjs
```

Then manually verify:

- Login with the rotated admin credential.
- Create a product, publish it, confirm it appears on the website.
- Unpublish it, confirm it disappears.
- Create a collection, add products, confirm the public collection page.
- Submit the newsletter form and confirm the subscriber appears in admin.
- Confirm `/men.html` redirects to `/categories/men`.
- Confirm `/sitemap.xml` and `/robots.txt` reference the production URL.
- Confirm the admin sends `X-Robots-Tag: noindex` and cannot be framed.

## 6. Rollback

- Keep the previous website/admin deployment available for instant rollback.
- Database migrations are additive; do not drop columns during rollback.
- If the admin proxy target is wrong, the console shows “Cannot reach the backend” rather than corrupting data.
- Rotate secrets and redeploy if a credential is suspected compromised (see `SECURITY-CREDENTIAL-ROTATION.md`).

## 7. What is intentionally not automated

- No CI/CD workflow was added or modified in this migration.
- No production deployment, DNS change, database write, or secret rotation was performed.
- The legacy `frontend/` static site and `scripts/build.js` pipeline remain for reference and are not the deployment path.
