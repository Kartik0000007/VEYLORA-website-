# VEYLORA — Environment Reference

All values below are placeholders. Never commit real secrets. `backend/.env` is gitignored and must not be printed, copied into documentation, or overwritten by this migration.

## 1. Backend (`backend/.env`)

| Variable | Required | Purpose | Example placeholder |
|---|---|---|---|
| `NODE_ENV` | yes (prod) | `development` or `production` | `production` |
| `PORT` | no | API port | `5000` |
| `DATABASE_URL` | yes | PostgreSQL connection string | `postgres://USER:PASSWORD@HOST:5432/DBNAME` |
| `JWT_SECRET` | yes | Signs session JWTs | long random string |
| `JWT_EXPIRES_IN` | no | Session lifetime | `7d` |
| `CORS_ORIGIN` | yes (prod) | Comma-separated allowed browser origins | `https://www.example.com,https://admin.example.com` |
| `API_BASE` | no | Public API base | `https://api.example.com` |
| `ADMIN_USERNAME` | seed only | Initial admin username | `curator` |
| `ADMIN_EMAIL` | seed only | Initial admin email | `curator@example.com` |
| `ADMIN_PASSWORD` | seed only | Initial admin password | generated password, rotated after first login |
| `PUBLISH_WEBHOOK_SECRET` | no | Legacy publish webhook | random string |

`backend/src/config/env.js` fails fast in production if `DATABASE_URL`, `JWT_SECRET` or `CORS_ORIGIN` is missing.

## 2. Website (`apps/website/.env.local`)

| Variable | Required | Purpose | Default |
|---|---|---|---|
| `API_INTERNAL_URL` | yes (prod) | Server-side API base used by server components | `http://localhost:5000` |
| `API_PROXY_TARGET` | no | Fallback/proxy target for the same-origin `/api` rewrite | `http://localhost:5000` |
| `NEXT_PUBLIC_SITE_URL` | yes (prod) | Canonical site URL for metadata, sitemap, robots | `http://localhost:3000` |

The website's `/api` rewrite exists for browser calls (currently the newsletter form). Server components call `API_INTERNAL_URL` directly.

## 3. Admin (`apps/admin/.env.local`)

| Variable | Required | Purpose | Default |
|---|---|---|---|
| `API_PROXY_TARGET` | yes | Destination of the same-origin `/api` proxy | `http://localhost:5000` |
| `NEXT_PUBLIC_WEBSITE_URL` | no | “View website” link target | `http://localhost:3000` |

No API secret is ever shipped to the browser. The admin authenticates with the HttpOnly session cookie only.

## 4. Local development

```powershell
# from the repository root
pnpm install

# terminal 1 — API (requires backend/.env with a reachable DATABASE_URL)
pnpm dev:backend

# terminal 2 — public website
pnpm dev:website

# terminal 3 — admin console
pnpm dev:admin
```

- Website: http://localhost:3000
- Admin: http://localhost:3001
- API: http://localhost:5000

The website and admin both proxy `/api` to `API_PROXY_TARGET` / `API_INTERNAL_URL`. In development the backend also allows local `localhost` origins.

## 5. Production requirements

1. Use separate origins/domains for website and admin (or path-based routing); both must be listed in backend `CORS_ORIGIN` if the browser talks to the API directly. With the Next proxy, browser requests are same-origin and the proxy server talks to the API.
2. `NEXT_PUBLIC_SITE_URL` must be the canonical public URL; sitemap/robots/metadata depend on it.
3. `API_INTERNAL_URL` (website) and `API_PROXY_TARGET` (admin) must reach the API over the private network where possible.
4. `NODE_ENV=production` makes session/CSRF cookies `Secure` and `SameSite=None`; the API must be served over HTTPS.
5. Do not place real secrets in `NEXT_PUBLIC_*` variables — they are embedded in client bundles.

## 6. Optional test database

Live integration tests are not run automatically. To run them, provide an isolated database:

```powershell
$env:TEST_DATABASE_URL = 'postgres://USER:PASSWORD@HOST:5432/DBNAME_TEST'
```

Never point `TEST_DATABASE_URL` at production. The production database is never used by the test suite in this repository.
