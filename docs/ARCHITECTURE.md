# VEYLORA — Architecture

**Status:** current implementation (December 2026). This describes what exists in the repository, not an aspirational design.

## 1. Repository layout

```
veylora/
├─ apps/
│  ├─ website/          Next.js 15 App Router — public archive (port 3000)
│  └─ admin/            Next.js 15 App Router — curator console (port 3001)
├─ packages/
│  └─ shared/           TypeScript domain types, API client, validation, constants
├─ backend/             Existing Express + PostgreSQL API (port 5000)
├─ database/            schema.sql + additive migrations 001–006
├─ docs/                Audit, migration and operations documentation
├─ scripts/             Legacy static pipeline + smoke checks
├─ frontend/            Legacy static site, kept as reference (not deployed)
├─ VEYLORA-admin/       Original standalone admin repo (preserved, not integrated)
└─ pnpm-workspace.yaml
```

pnpm workspaces cover `apps/*`, `packages/*` and `backend`.

## 2. Runtime topology

```
Browser
  │
  ├─ https://<website-domain>  ──►  Next.js website (SSR/ISR)
  │        └─ server-side fetch ──►  Express API ──► PostgreSQL
  │
  └─ https://<admin-domain>    ──►  Next.js admin (client app)
           └─ /api/* rewrite  ──►  Express API ──► PostgreSQL
```

- The public website fetches data **server-side** using `API_INTERNAL_URL`; the browser never receives database credentials or an API base URL it must call directly. The same-origin `/api` rewrite exists for the newsletter form and any future browser-side reads.
- The admin app makes **all** calls to same-origin `/api/...`. Next.js `rewrites()` proxies them to the Express API.

### Why the admin uses a same-origin proxy

The backend sets two cookies on the API origin:

| Cookie | HttpOnly | Purpose |
|---|---|---|
| `veylora_session` | yes | JWT session (7 days) |
| `XSRF-TOKEN` | no | Double-submit CSRF token |

The API client reads `XSRF-TOKEN` from `document.cookie` and sends it as `X-XSRF-TOKEN` on mutations. If the admin app were served from a different origin than the API, the browser would store the CSRF cookie on the API origin and JavaScript on the admin origin could not read it — the pre-existing cross-origin bug. Proxying `/api` through the admin origin keeps both cookies readable/sendable on one origin **without changing backend authentication**.

## 3. Public website

- **Framework:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS 3.
- **Rendering:** content pages are server components. Data-driven pages use `export const dynamic = 'force-dynamic'` so the build succeeds without a live database and publishes fresh catalogue data at request time.
- **Data access:** `apps/website/lib/api.ts` creates a shared API client with `API_INTERNAL_URL`. `lib/data.ts` wraps every call in `safeFetch`, returning a typed fallback and logging the failure. Pages always render a designed empty state instead of crashing.
- **Routes:** `/`, `/shop`, `/search`, `/categories/[slug]`, `/product/[slug]`, `/collections`, `/collections/[slug]`, `/aesthetics`, `/trending`, `/style-edit`, `/about`, `/contact`, `/faq`, `/privacy`, `/terms`, `/affiliate-disclosure`, `not-found`, `error`, `robots.txt`, `sitemap.xml`.
- **Legacy URLs:** `next.config.mjs` issues permanent `301` redirects from the old `.html` paths (`/men.html` → `/categories/men`, etc.).
- **Imagery:** `next/image` with a remote allowlist for Amazon image hosts. `isOptimizableImage()` marks unknown hosts `unoptimized` so an admin-supplied URL cannot break a page.
- **SEO:** Metadata API, canonical URLs, Open Graph/Twitter cards, JSON-LD (`Organization`, `WebSite`, `Product`, `BreadcrumbList`), `sitemap.ts` with safe fallback, `robots.ts`.
- **Brand:** dark charcoal surfaces, champagne-gold accents, ivory text, Playfair Display + Plus Jakarta Sans. No neon and no redesign of the brand language.

## 4. Admin console

- **Framework:** separate Next.js 15 app in `apps/admin`.
- **Auth:** `/login` posts to `/api/auth/login`; the session lives only in the HttpOnly cookie. `AuthGuard` calls `/api/auth/me` on mount; a 401/403 redirects to `/login?next=…`. Logout calls `/api/auth/logout`.
- **CSRF:** the shared client reads the `XSRF-TOKEN` cookie and sends `X-XSRF-TOKEN` on POST/PUT/PATCH/DELETE. No token is stored in localStorage.
- **Modules:** dashboard counts, products (search/filter/sort/paginate, create, edit, publish/unpublish, feature/unfeature, delete with confirmation), categories (CRUD, search, sort, product counts), collections (CRUD + ordered product selection), newsletter (list/search/delete), settings (allowlisted keys, only changed fields written).
- **No fake controls:** every action calls the real API. Destructive actions require a native confirmation dialog. Empty, loading and error states are real.
- **Hardening:** `X-Robots-Tag: noindex, nofollow`, `X-Frame-Options: DENY`, `Referrer-Policy` on every route.

## 5. Shared package

`packages/shared/src` is the single source of truth for both apps:

| File | Contents |
|---|---|
| `types.ts` | `Product`, `Category`, `Collection`, `NewsletterSubscriber`, `SiteSettings`, input types, `ProductListQuery`, `ApiErrorPayload` |
| `api-client.ts` | `createApiClient()` with `credentials: 'include'`, CSRF header injection, typed errors (`ApiError`), and typed endpoints |
| `utils.ts` | price formatting (handles `pg` DECIMAL strings), discount, slugify, dates, availability, image-host check, grouping |
| `validation.ts` | product/category/collection field validation, Amazon.in URL check, email/slug checks |
| `constants.ts` | primary/footer nav, 18 aesthetic moods, sort options, admin nav, settings keys and labels |

Both Next apps transpile the package (`transpilePackages: ['@veylora/shared']`) and resolve it through workspace linking.

## 6. Backend compatibility

The Express API and its authentication were **not rewritten**. Additive changes only:

- `GET /api/products` now accepts optional `q`, `min_price`, `max_price`, `sort`, `order`, and admin-only `status`, and returns `total_count` plus an `X-Total-Count` header. Existing callers that send none of these receive the same rows as before.
- `GET /api/categories` now accepts optional `q`, `sort`, `order`.
- `PUT /api/products/:id` now updates only fields actually present in the request body, using an explicit column allowlist. This lets the admin clear nullable fields (description, SEO fields, category) instead of the old `COALESCE` behaviour where `null` meant "keep existing". Slug normalisation and duplicate-slug handling are preserved.
- `PUT /api/categories/:id` and `PUT /api/collections/:id` use the same present-key semantics, so cleared descriptions, images and SEO fields are actually removed. Omitted fields are still left untouched, and required `name`/`slug` values reject `null`.

Auth, CSRF, RBAC, rate limiting/lockout, `token_version`, cookie names and endpoint paths are unchanged.

## 7. Database

PostgreSQL schema and migrations are unchanged. The new UI uses existing columns only (`products`, `categories`, `collections`, `collection_products`, `newsletter_subscribers`, `settings`, `admins`). No schema change was required for this migration.

## 8. Known architectural boundaries

- `VEYLORA-admin/` remains a nested independent git repository. It has **not** been merged into this repository because commits/subtree operations were not authorised. Its history is backed up as a bundle. See `docs/MIGRATION-PROGRESS.md` for the exact remaining subtree commands.
- `frontend/` is the legacy static implementation. It is preserved for reference and is not part of the new build/deploy path.
- Live database integration testing requires an isolated `TEST_DATABASE_URL`; the production database is never used for tests in this work.
