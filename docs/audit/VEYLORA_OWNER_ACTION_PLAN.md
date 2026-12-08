# VEYLORA Owner Action Plan

**Date:** 6 December 2026
**Purpose:** the single practical plan for finishing VEYLORA after the first baseline audit.
**Companion reports:** `WEBSITE_FIRST_AUDIT_REPORT.md`, `ADMIN_FIRST_AUDIT_REPORT.md`.

The plan separates:
1. Work the AI coding agent must complete.
2. Work only the owner can complete.
3. Accounts, external dependencies and decisions.
4. The recommended order and a completion checklist.

No secret value is requested or repeated here. Set secrets locally or in your hosting dashboard.

**Current snapshot:** Website 4.7/10 · 50% complete. Admin 5.9/10 · 55% complete. Backend 65%. Database 70%. Integration 20%. Testing 3%. Security readiness 55%. Deployment readiness 20%. **Combined VEYLORA completion: ~45%.**

---

# 1. Tasks the AI coding agent must complete

Effort: **S** ≤ 2 h, **M** 2–6 h, **L** 6–20 h.

## P0 — Critical

### P0-01 — Repair the website's main JavaScript
- **Project:** Website
- **Problem:** `frontend/assets/js/main.js` fails to parse (`VeyloraData.performance metrics` at line 1460) and later uses `jQuery`, which no page loads. All interactions are dead.
- **Exact fix:** correct the syntax error; remove the jQuery dependency by rewriting the affected sections with the existing vanilla helper functions (or, as a temporary measure, load jQuery before `main.js`); delete duplicate/dead blocks; ensure the IIFE is correctly closed.
- **Files:** `frontend/assets/js/main.js`, all `frontend/pages/*.html` script tags.
- **Dependencies:** none.
- **Priority:** P0
- **Effort:** L
- **Verification:** decode to UTF-8, `node --check` passes; browser console has no errors on every page; menu/search/filters/theme/wishlist work.
- **Expected result:** one valid UTF-8 script with no runtime errors and all interactive features functional.

### P0-02 — Fix the frontend publish layout and asset paths
- **Project:** Website
- **Problem:** pages in `frontend/pages/` reference `assets/…`, `scripts/…`, `data/…` that only exist at the frontend root. No deploy step copies them.
- **Exact fix:** choose one publish root. Recommended: generate pages to the frontend root (as `generate-pages.mjs` already does) and deploy `frontend/`; alternatively keep `pages/` and add a build step that copies `assets/`, `scripts/` and `data/` into `pages/`. Update links and the workflow accordingly.
- **Files:** `frontend/scripts/generate-pages.mjs`, `frontend/pages/*.html`, `frontend/scripts/load-data.js`, `.github/workflows/deploy.yml`.
- **Dependencies:** decision on publish root.
- **Priority:** P0
- **Effort:** M
- **Verification:** serve the chosen root locally; zero 404s for JS/CSS/JSON; all pages load data.
- **Expected result:** every page loads its own assets and data from the deployed structure.

### P0-03 — Repair or remove the product detail page
- **Project:** Website
- **Problem:** `frontend/pages/product-detail.html` contains `<% include %>` placeholders, a missing `assets/css/main.css`, corrupt trailing HTML and no data loader. Nothing links to it.
- **Exact fix:** rebuild it on the same design system as the other pages, load `load-data.js`, resolve the product by slug from JSON, render name/brand/price/image/affiliate link, handle not-found, and link product cards to it. Or remove it until implemented.
- **Files:** `frontend/pages/product-detail.html`, `frontend/scripts/load-data.js`, `frontend/assets/js/main.js`.
- **Dependencies:** P0-02.
- **Priority:** P0
- **Effort:** M
- **Verification:** open `product-detail.html?slug=<existing-slug>`; correct product renders; invalid slug shows a clean not-found state; Amazon link is valid.
- **Expected result:** a working product detail flow.

### P0-04 — Mount backend validation middleware
- **Project:** Backend
- **Problem:** express-validator chains are created inside controllers and never executed, so `validationResult(req)` is always empty.
- **Exact fix:** move validation chains into route definitions (or export them) and pass them as middleware before the controller; keep the controller's `validationResult` check.
- **Files:** `backend/src/routes/auth.js`, `products.js`, `categories.js`, `settings.js`, `backend/src/controllers/*.js`.
- **Dependencies:** none.
- **Priority:** P0
- **Effort:** M
- **Verification:** send invalid login/product/category payloads; expect 400 with field details; valid payloads still work.
- **Expected result:** all documented validation rules actually run.

### P0-05 — Fix product route ordering and duplicate route
- **Project:** Backend
- **Problem:** `PUT /api/products/:id` shadows `PUT /api/products/aesthetic`; the DELETE route is declared twice.
- **Exact fix:** move `/aesthetic` above `/:id` (or use a distinct path such as `/aesthetic/untag`); delete the duplicate DELETE declaration.
- **Files:** `backend/src/routes/products.js`.
- **Dependencies:** none.
- **Priority:** P0
- **Effort:** S
- **Verification:** authenticated `PUT /api/products/aesthetic` reaches `updateAesthetic`, not `update`.
- **Expected result:** the aesthetic endpoint is reachable once and only once.

### P0-06 — Add the missing `login_attempts` table and reconcile the schema
- **Project:** Database / Backend
- **Problem:** lockout middleware queries `login_attempts`, which does not exist; `database/schema.sql` is also behind the applied migrations.
- **Exact fix:** add migration `004_add_login_attempts.sql` with `ip_address` primary key, `attempt_count`, `is_locked`, timestamps; fold all migration columns into `schema.sql` for fresh installs; remove the invalid default admin hash from `schema.sql`.
- **Files:** `database/migrations/004_*.sql`, `database/schema.sql`, `backend/src/middleware/rateLimit.js`.
- **Dependencies:** none.
- **Priority:** P0
- **Effort:** S
- **Verification:** migration applies; failed logins increment; fifth failure locks for 30 minutes; successful login resets.
- **Expected result:** working lockout and a schema that matches production.

### P0-07 — Fix the static build and CI/CD workflow
- **Project:** Website / Deployment
- **Problem:** `scripts/build.js` writes to `website/frontend/data/`; the workflow runs `node build.js` from `./scripts`, commits that wrong path, deploys `./website`, and still deploys the removed `admin-dashboard`.
- **Exact fix:** write to the real data directory; make the workflow build the frontend, deploy the correct roots, deploy Admin from `VEYLORA-admin/frontend`, and stop pushing generated data back to `main` (deploy artifacts instead).
- **Files:** `scripts/build.js`, `.github/workflows/deploy.yml`, `package.json`.
- **Dependencies:** P0-02, P0-08, hosting choices.
- **Priority:** P0
- **Effort:** M
- **Verification:** run build locally against the API; data lands where the site reads it; workflow dry-run succeeds.
- **Expected result:** a reliable API → JSON → static deploy pipeline.

### P0-08 — Load a real catalog and connect it to the website
- **Project:** Integration
- **Problem:** PostgreSQL has 0 products; the website shows 6 demo products. Admin changes cannot reach the public site.
- **Exact fix:** import the approved catalog through the API or a seed script; run the build; verify counts; document the publish flow (Admin → API → DB → build → website).
- **Files:** `backend/scripts/seed.js` (or new `seed-products.js`), `scripts/build.js`, `frontend/data/*`.
- **Dependencies:** owner's product content (M-05), P0-07.
- **Priority:** P0
- **Effort:** L
- **Verification:** create a product in Admin; it appears in DB; run build; it appears on the website; edit/unpublish and re-verify.
- **Expected result:** the complete product lifecycle works.

### P0-09 — Restore verified Admin access
- **Project:** Admin / Backend
- **Problem:** `ADMIN_PASSWORD` in `backend/.env` is a placeholder and the current admin password is unknown.
- **Exact fix:** owner sets a real password (M-01); agent assists by re-seeding and testing login, then verifying dashboard and one CRUD flow.
- **Files:** `backend/.env` (secret, not in repo), `backend/scripts/seed.js`.
- **Dependencies:** M-01.
- **Priority:** P0
- **Effort:** S
- **Verification:** successful login, `/api/auth/me` returns the user, product create/edit/delete works.
- **Expected result:** a verified admin session.

### P0-10 — Define the production origin, cookie and CORS architecture
- **Project:** Backend / Admin / Deployment
- **Problem:** only one CORS origin is allowed; cross-site cookies need `SameSite=None; Secure` and may be blocked; Admin hardcodes localhost.
- **Exact fix:** choose final domains; preferably put the API on a subdomain of the same registrable site as Admin (e.g. `admin.veylora.com` + `api.veylora.com`) so cookies are same-site; configure `CORS_ORIGIN`, `API_BASE`, `PUBLIC_SITE_URL`, `ADMIN_SITE_URL`; inject the Admin API base at deploy.
- **Files:** `backend/.env`, `backend/src/index.js`, `backend/src/controllers/authController.js`, `VEYLORA-admin/frontend/src/js/config.js`, admin HTML script tags.
- **Dependencies:** M-02, M-03.
- **Priority:** P0
- **Effort:** M
- **Verification:** Admin login and mutations work over HTTPS from the deployed Admin origin; public site unaffected.
- **Expected result:** reliable cross-origin authentication in production.

## P1 — High

### P1-01 — Let Admin list inactive records
- **Project:** Backend
- **Problem:** public GETs never see `req.user`, so `?active=false` returns only active rows.
- **Exact fix:** add optional-authentication middleware that parses the session cookie when present, without requiring it.
- **Files:** `backend/src/middleware/auth.js`, `backend/src/routes/products.js`, `categories.js`.
- **Dependencies:** none. **Priority:** P1. **Effort:** S.
- **Verification:** authenticated request returns inactive rows; anonymous request does not.
- **Expected result:** Admin can see and reactivate hidden records.

### P1-02 — Repair the Aesthetics feature
- **Project:** Admin
- **Problem:** delete uses raw `fetch` without credentials/CSRF and calls a shadowed endpoint; add/edit does not persist.
- **Exact fix:** use the `api` client; implement tag rename/untag by updating products through `PUT /api/products/:id`; remove the non-persistent modal or label it clearly.
- **Files:** `VEYLORA-admin/frontend/aesthetics.html`.
- **Dependencies:** P0-05.
- **Priority:** P1. **Effort:** M.
- **Verification:** untag a product; DB `aesthetic` becomes NULL; list refreshes.
- **Expected result:** aesthetics management is honest and functional.

### P1-03 — Replace hardcoded Admin API base
- **Project:** Admin
- **Problem:** every page hardcodes `data-api-base="http://localhost:5000"`.
- **Exact fix:** inject the value at deploy time (template/env replacement) or use a small `config.js` produced per environment; keep localhost only for local dev.
- **Files:** all `VEYLORA-admin/frontend/*.html`, `src/js/config.js`.
- **Dependencies:** P0-10. **Priority:** P1. **Effort:** S.
- **Verification:** deployed Admin calls the deployed API; no localhost string remains in production output.
- **Expected result:** environment-correct Admin configuration.

### P1-04 — Complete the product form fields
- **Project:** Admin
- **Problem:** currency, product source, affiliate network, availability and sort order are supported by the API but missing from the UI.
- **Exact fix:** add controls and include them in the create/update payload.
- **Files:** `VEYLORA-admin/frontend/products.html`.
- **Dependencies:** none. **Priority:** P1. **Effort:** S.
- **Verification:** create a product with each field; confirm values in PostgreSQL and on the website.
- **Expected result:** full backend field coverage in Admin.

### P1-05 — Persist the CSRF token for the session lifetime
- **Project:** Backend
- **Problem:** `XSRF-TOKEN` is a session cookie while the session lasts 7 days; after a browser restart mutations fail.
- **Exact fix:** set a matching `maxAge` on the CSRF cookie, or re-issue it from an authenticated endpoint.
- **Files:** `backend/src/controllers/authController.js`, `backend/src/middleware/csrf.js`.
- **Dependencies:** none. **Priority:** P1. **Effort:** S.
- **Verification:** restart browser with a valid session; a product update still succeeds.
- **Expected result:** no forced re-login after browser restart.

### P1-06 — Reconcile the database schema and default seed
- **Project:** Database
- **Problem:** `schema.sql` lacks migrated columns and contains an invalid bcrypt hash with a misleading `admin123` comment.
- **Exact fix:** regenerate `schema.sql` from the live schema (or maintain it with migrations), remove the hardcoded admin insert; rely on `seed.js`.
- **Files:** `database/schema.sql`.
- **Dependencies:** P0-06. **Priority:** P1. **Effort:** S.
- **Verification:** fresh database → `schema.sql` → `npm run migrate` → `npm run seed` produces a working admin.
- **Expected result:** reproducible fresh installs.

### P1-07 — Implement Collections
- **Project:** Backend / Database / Admin / Website
- **Problem:** no collections table, API or Admin UI; the site only derives collections.
- **Exact fix:** add `collections` and `collection_products` tables, public/admin API, Admin CRUD, and website rendering.
- **Files:** `database/migrations`, `backend/src/controllers`, `routes`, `VEYLORA-admin/frontend`, `frontend/scripts`.
- **Dependencies:** P0-08. **Priority:** P1. **Effort:** L.
- **Verification:** create a collection in Admin; it appears on the website after build.
- **Expected result:** managed collections end-to-end.

### P1-08 — Implement the newsletter
- **Project:** Backend / Website
- **Problem:** the form depends on jQuery and only logs to console; no storage.
- **Exact fix:** add `newsletter_subscribers` table and `POST /api/newsletter`; rewrite the form in vanilla JS with validation and states; optional double opt-in via an email provider later.
- **Files:** `backend` (new controller/route/migration), `frontend/partials`, `frontend/assets/js/main.js`.
- **Dependencies:** none. **Priority:** P1. **Effort:** M.
- **Verification:** submit an email; row appears; invalid email is rejected; duplicate is handled.
- **Expected result:** a working subscriber capture flow.

### P1-09 — Add the Amazon tracking tag and real ASINs
- **Project:** Website / Affiliate
- **Problem:** no `tag=` parameter anywhere; demo ASINs may not be real.
- **Exact fix:** add the approved tracking ID to every outbound Amazon URL (or via a redirector), validate ASINs, and keep `rel="sponsored noopener noreferrer"`.
- **Files:** `frontend/scripts/load-data.js`, product data, `scripts/build.js`.
- **Dependencies:** M-06 (account approval). **Priority:** P1. **Effort:** S.
- **Verification:** every outbound link contains the tag; Amazon reports clicks.
- **Expected result:** monetized, compliant links.

### P1-10 — Fix SEO placeholders and add social/structured data
- **Project:** Website
- **Problem:** canonical/sitemap/robots use `veylora.example.com`; no OG/Twitter/JSON-LD.
- **Exact fix:** use the real domain; generate sitemap from actual pages; add OG/Twitter tags and Product/Organization/BreadcrumbList JSON-LD.
- **Files:** `frontend/partials/head.html`, `frontend/sitemap.xml`, `robots.txt`, `generate-pages.mjs`.
- **Dependencies:** M-03. **Priority:** P1. **Effort:** M.
- **Verification:** Rich Results test, valid sitemap, no placeholder domain remains.
- **Expected result:** indexable, shareable pages.

### P1-11 — Normalize JS and remove dead code
- **Project:** Website
- **Problem:** UTF-16 files, jQuery-only blocks, duplicate i18n/analytics code.
- **Exact fix:** convert to UTF-8, consolidate helpers, remove duplicated analytics/i18n blocks, minify for production.
- **Files:** `frontend/assets/js/*.js`, `frontend/scripts/load-data.js`.
- **Dependencies:** P0-01. **Priority:** P1. **Effort:** M.
- **Verification:** `node --check` passes on UTF-8 files; no console errors; size reduced.
- **Expected result:** maintainable, smaller frontend JS.

### P1-12 — Optimize images and assets
- **Project:** Website
- **Problem:** 138 remote Google-hosted images; no responsive variants.
- **Exact fix:** locally host or CDN approved images, compress to WebP/AVIF, add width/height, `loading="lazy"`, `srcset`.
- **Files:** `frontend/assets/images`, page markup, `load-data.js`.
- **Dependencies:** M-05 (approved images). **Priority:** P1. **Effort:** M.
- **Verification:** Lighthouse image warnings reduced; no layout shift.
- **Expected result:** faster, stable pages.

### P1-13 — Add automated tests and CI gates
- **Project:** Backend / Website / Admin
- **Problem:** zero tests.
- **Exact fix:** backend API tests (auth, products, categories, settings, CSRF, validation), a frontend smoke test, and CI that runs lint/syntax/tests on pull requests.
- **Files:** new `backend/test`, `package.json`, `.github/workflows`.
- **Dependencies:** P0-04. **Priority:** P1. **Effort:** L.
- **Verification:** tests fail on a deliberately broken change and pass on main.
- **Expected result:** regressions are caught automatically.

### P1-14 — Add password-change UI
- **Project:** Admin
- **Problem:** backend endpoint exists but no UI.
- **Exact fix:** add a change-password form with current/new/confirm, strength rules and re-login handling.
- **Files:** `VEYLORA-admin/frontend/settings.html` (or new `account.html`).
- **Dependencies:** P0-09. **Priority:** P1. **Effort:** M.
- **Verification:** change password; old session is invalidated; new login works.
- **Expected result:** owners can rotate credentials safely.

### P1-15 — Harden authentication and session behaviour
- **Project:** Backend
- **Problem:** lockout counts attempts rather than failures, single CORS origin, cross-site cookie risk, no security tests.
- **Exact fix:** count only failed logins, clear on success, support an origin allowlist, document cookie settings per deployment, add tests.
- **Files:** `backend/src/middleware/rateLimit.js`, `backend/src/index.js`, `authController.js`.
- **Dependencies:** P0-06, P0-10. **Priority:** P1. **Effort:** M.
- **Verification:** five wrong passwords lock; correct password resets; allowed origins work.
- **Expected result:** predictable, tested auth security.

## P2 — Medium

### P2-01 — Run and fix a Lighthouse performance audit
- **Project:** Website. **Problem:** heavy pages, CDN Tailwind. **Fix:** production Tailwind build, minify, cache headers, measure LCP/CLS/INP. **Files:** frontend assets/build. **Deps:** P1-11, P1-12. **Effort:** M. **Verify:** Lighthouse mobile ≥ 80 performance. **Result:** acceptable Core Web Vitals.

### P2-02 — Accessibility audit and fixes
- **Project:** Website/Admin. **Problem:** never audited. **Fix:** axe scan, keyboard/focus checks, contrast, labels, reduced-motion. **Files:** pages, admin HTML. **Deps:** P0-01. **Effort:** M. **Verify:** axe critical issues = 0; keyboard-only pass. **Result:** accessible core flows.

### P2-03 — Responsive and cross-browser QA
- **Project:** Website/Admin. **Problem:** not browser-tested. **Fix:** test Chrome/Firefox/Safari/Edge at 360/768/1440 px; fix layout. **Deps:** P0-02. **Effort:** M. **Verify:** documented matrix. **Result:** consistent layouts.

### P2-04 — Admin analytics page
- **Project:** Admin/Backend. **Problem:** only dashboard counts. **Fix:** add read-only aggregate endpoints (products by category, clicks if tracked) and a simple page. **Deps:** P0-08. **Effort:** M. **Verify:** numbers match SQL. **Result:** basic operational insight.

### P2-05 — Admin UX improvements
- **Project:** Admin. **Problem:** no pagination, slow search for large catalogs, duplicated inline code. **Fix:** pagination, debounce, shared helpers, consistent toasts. **Deps:** P1-04. **Effort:** M. **Verify:** 100+ products remain usable. **Result:** scalable admin.

### P2-06 — Database backup and restore procedure
- **Project:** Database. **Problem:** none exists. **Fix:** scheduled `pg_dump` (or Neon PITR), encrypted storage, documented restore drill. **Deps:** M-10. **Effort:** S. **Verify:** restore into a scratch DB and compare counts. **Result:** recoverable data.

### P2-07 — Monitoring and alerting
- **Project:** Deployment. **Problem:** no uptime/error alerts. **Fix:** uptime check on `/api/health`, error logging, alert channel. **Deps:** deployment. **Effort:** S. **Verify:** forced failure triggers an alert. **Result:** early incident detection.

### P2-08 — Documentation refresh
- **Project:** All. **Problem:** README is 10 bytes; PLAN.md is stale. **Fix:** README with architecture, setup, env keys, scripts, deployment. **Effort:** S. **Verify:** a new developer can run the stack from the README.

### P2-09 — Dependency and lockfile cleanup
- **Project:** All. **Problem:** deleted backend lockfile, untracked root lockfile, no audit. **Fix:** one lockfile strategy, `npm audit`, pinned versions. **Effort:** S. **Verify:** clean install + audit.

### P2-10 — Workspace cleanup
- **Project:** Workspace. **Problem:** stray `website/backend/node_modules/bcryptjs/index.js`, 33 root Python helper scripts. **Fix:** after owner approval, delete the stray folder and move helpers to `tools/` or an archive branch. **Effort:** S. **Verify:** Git status clean of noise; nothing needed is lost.

## P3 — Low

- **P3-01** Decide whether to adopt `admin-dashboard`'s `theme.css` tokens (currently unused; preserved in backup).
- **P3-02** Complete or remove the half-finished dark-mode/i18n/localization code.
- **P3-03** Brand and content polish (footer links marked "soon", placeholder contact details, social URLs).
- **P3-04** Repository housekeeping (ignore nested `VEYLORA-admin/` in the website repo if desired, add CONTRIBUTING, issue templates).

## Tasks the AI agent can implement independently

All P0–P3 tasks above **except** those that need an owner secret, owner content, owner account or owner decision: P0-08 (needs catalog), P0-09 (needs password), P0-10 (needs domains), P1-09 (needs Amazon approval), P1-12 (needs approved images), P2-10 (needs deletion approval). Everything else can proceed without owner involvement.

---

# 2. Tasks only the owner can complete

## M-01 — Set the Admin password and verify login (do immediately)

- **What:** replace the placeholder `ADMIN_PASSWORD` with a real strong password and confirm Admin login.
- **Where:** `backend/.env` on your machine, then the Admin login page.
- **Steps:**
  1. Open `backend/.env` in an editor. Do not send the file to anyone.
  2. Set `ADMIN_PASSWORD=` to a unique password of 12+ characters with upper/lower case, a number and a symbol.
  3. In a terminal: `cd backend` then `npm run seed`.
  4. Start the API: `npm start`.
  5. Serve the Admin frontend locally (for example `npx serve VEYLORA-admin/frontend -l 5500`).
  6. Temporarily set `CORS_ORIGIN=http://localhost:5500` in `backend/.env` and restart the API.
  7. Open the Admin URL, log in with `ADMIN_USERNAME` and your new password.
- **Information to prepare:** a password manager entry.
- **Cost:** free.
- **Free alternative:** none needed.
- **Blocks launch:** yes.
- **Verify:** login succeeds, dashboard loads, create/edit/delete a test product.

## M-02 — Choose domains and hosting (before deployment)

- **What:** decide the public URLs and providers.
- **Where:** your own notes, then the provider dashboards.
- **Steps:** choose the website domain (`veylora.com` or similar), the Admin host (`admin.veylora.com` or `admin.veylora.pages.dev`) and the API host (`api.veylora.com` or a Render subdomain). Recommended free stack: Cloudflare Pages (website + admin static), Render/Railway/Fly (backend), Neon (database, already in use).
- **Information to prepare:** account emails, desired domain names, monthly budget.
- **Cost:** hosting free tiers are $0; a domain is roughly ₹800–1,500/year.
- **Free alternative:** `*.pages.dev`, `*.onrender.com` and `*.vercel.app` subdomains.
- **Blocks launch:** yes for a professional launch; not for testing.
- **Verify:** you can state the exact three URLs and who hosts each.

## M-03 — Buy/configure the domain, DNS and HTTPS (before deployment)

- **What:** point the domain/subdomains at the chosen hosts and enable HTTPS.
- **Where:** registrar (Namecheap/Cloudflare/GoDaddy) + DNS + hosting dashboards.
- **Steps:** register the domain; add CNAME/A records for `admin` and `api`; enable automatic HTTPS; wait for propagation.
- **Information to prepare:** registrar login, hosting target values.
- **Cost:** domain fee only; Let's Encrypt/Cloudflare certificates are free.
- **Free alternative:** use provider subdomains (no DNS work).
- **Blocks launch:** yes.
- **Verify:** `https://` loads all three hosts with valid certificates; `dig`/`nslookup` shows the expected records.

## M-04 — Complete production environment variables (before deployment)

- **What:** fill real values for `backend/.env` and the hosting dashboards.
- **Where:** local `backend/.env` and the backend host's environment settings.
- **Steps:** set `NODE_ENV=production`, `CORS_ORIGIN=https://<admin host>`, `API_BASE=https://<api host>`, `PUBLIC_SITE_URL=https://<website>`, `ADMIN_SITE_URL=https://<admin>`, keep the existing Neon `DATABASE_URL` and 128-character `JWT_SECRET` (or rotate it), and set a real `ADMIN_PASSWORD`. Never paste secrets into chat or Git.
- **Information to prepare:** final URLs, secret manager entries.
- **Cost:** free.
- **Blocks launch:** yes.
- **Verify:** `/api/health` returns `ok` in production and Admin login works.

## M-05 — Approve the catalog and content (before deployment)

- **What:** decide what products, categories, images and text go live.
- **Where:** your own files; the agent imports them.
- **Steps:** prepare a list with product name, Amazon.in URL, image URL, price, category, aesthetic, target audience; approve category names; confirm image usage rights.
- **Information to prepare:** spreadsheet or CSV.
- **Cost:** free if you use approved Amazon images per the Associates program rules.
- **Blocks launch:** yes (empty store).
- **Verify:** each product opens a valid Amazon.in page and has a usable image.

## M-06 — Amazon Associates India account and tracking tag (before public launch)

- **What:** register/verify the affiliate account and obtain the tracking ID.
- **Where:** `affiliate-program.amazon.in`.
- **Steps:** create the account; add the website with real content and the affiliate disclosure; keep the privacy policy and contact pages live; submit for approval; after approval copy the tracking ID (`tag=...`) and give it to the agent (it is public, not a secret).
- **Information to prepare:** website URL, email, address/tax details, bank details.
- **Cost:** free.
- **Free alternative:** none for Amazon commissions; the site can launch without monetization.
- **Blocks launch:** not strictly; it blocks earning.
- **Verify:** Amazon reports accepted links/clicks.

## M-07 — Google Search Console and analytics (before launch)

- **What:** verify domain ownership, submit the sitemap, optionally add analytics.
- **Where:** `search.google.com/search-console`, optional `analytics.google.com`.
- **Steps:** add a Domain property; verify by DNS TXT record; submit `https://<domain>/sitemap.xml`; request indexing of the homepage.
- **Information to prepare:** DNS access, domain.
- **Cost:** free.
- **Blocks launch:** no, but strongly recommended.
- **Verify:** property verified; sitemap status "Success".

## M-08 — Legal pages and business information (before launch)

- **What:** provide real contact/business details and approve legal text.
- **Where:** website footer/contact pages.
- **Steps:** supply contact email, business name/address, and approve privacy policy, terms, cookie notice and affiliate disclosure. If unsure, consult a professional.
- **Information to prepare:** legal entity details, contact email.
- **Cost:** free for self-written pages; paid for professional review.
- **Blocks launch:** yes for an affiliate/commercial site.
- **Verify:** every footer link opens a real page with correct details.

## M-09 — Manual end-to-end QA (before launch)

- **What:** test the real product on desktop and mobile.
- **Where:** staging URLs.
- **Steps:** log into Admin; create/edit/unpublish/delete a product; run the build; verify the website; click Amazon links; test search/filters/menu/newsletter; test on one desktop and one phone browser.
- **Information to prepare:** a test product, a checklist.
- **Cost:** free.
- **Blocks launch:** yes.
- **Verify:** every checklist item passes; any failure is reported to the agent.

## M-10 — Backups, monitoring and credential rotation (after launch)

- **What:** keep the project recoverable.
- **Where:** Neon, a storage location, an uptime monitor.
- **Steps:** enable Neon point-in-time restore or schedule encrypted `pg_dump`s; set an uptime check on `/api/health`; rotate the admin password after handoffs.
- **Cost:** free tier may suffice; paid backup storage is cheap.
- **Free alternative:** weekly local dump + UptimeRobot free monitor.
- **Blocks launch:** no.
- **Verify:** a restore into a scratch database succeeds and counts match.

---

# 3. Accounts and registration requirements

| Account | Needed for | Status | Cost |
|---|---|---|---|
| GitHub | source, CI | Exists | Free |
| Neon PostgreSQL | database | Exists (`veylora`) | Free tier |
| Backend host (Render/Railway/Fly) | API | To create | Free tier available |
| Static host (Cloudflare Pages/Vercel/Netlify) | website + admin | To create | Free tier |
| Domain registrar | custom domain | To do | ~₹800–1,500/year |
| Amazon Associates India | affiliate income | To do | Free |
| Google Search Console | indexing | To do | Free |
| Google Analytics (optional) | traffic insight | To decide | Free |
| Email/newsletter provider (optional) | sending newsletters | To decide | Free tiers |
| Uptime monitor (optional) | alerts | To do | Free tier |

# 4. External dependencies

- Amazon Associates approval (can take days–weeks and requires quality content).
- DNS propagation.
- Hosting cold starts on free backend tiers.
- Real product data and image rights.
- Legal/business information.
- Owner-held secrets.

# 5. Decisions only you can make

1. Production domain(s) and subdomain layout.
2. Hosting providers and budget.
3. Whether to launch with the 6 demo products or a real catalog.
4. Amazon tracking ID after approval.
5. Analytics/consent approach.
6. Business/contact/legal details.
7. Whether to delete the 33 root Python helper scripts and the stray `website/` folder.
8. Whether to adopt the `admin-dashboard` theme tokens.

---

# 6. Recommended implementation order

| Stage | AI agent | You | Dependencies | Completion condition |
|---|---|---|---|---|
| 1. Backend repair | P0-04, P0-05, P0-06, P1-15 | M-01 | none | Validators run, routes correct, lockout works, login verified |
| 2. PostgreSQL setup | P0-06, P1-06, P2-06 | M-01, M-10 | Neon exists | Fresh install reproducible; backup/restore verified |
| 3. Admin consolidation | DONE | Approve | none | One Admin directory; backup verified |
| 4. Admin functionality | P1-01, P1-02, P1-03, P1-04, P1-14 | M-02 | Stage 1 | Core CRUD + aesthetics + settings verified |
| 5. Connect Admin → backend → DB | P0-09, P0-10 | M-01, M-04 | Stages 1–4 | Login + CRUD over HTTPS |
| 6. Connect product data to website | P0-08, P0-07 | M-05 | Stages 1, 5 | Admin change appears on the website |
| 7. Website improvements | P0-01, P0-02, P0-03, P1-08, P1-11, P1-12 | M-05 | none | No console errors, assets load, real data renders |
| 8. Security and testing | P1-13, P1-15, P2-02 | M-09 | Stages 1–7 | Tests pass; security checklist clean |
| 9. Hosting and domain | P0-07, P0-10 | M-02, M-03, M-04 | Stage 6 | All three URLs live over HTTPS |
| 10. Amazon affiliate setup | P1-09 | M-06 | M-08 content | Tracking tag live; clicks recorded |
| 11. Deploy and verify | P0-07, P1-10, P2-07 | M-07, M-09 | Stages 8–10 | Full lifecycle passes in production |
| 12. Launch | monitor | Announce | Stage 11 | Public site, admin and API healthy |

**Single most important next action:** do **M-01** (set a real Admin password and verify login). In parallel, the agent should start **P0-01** and **P0-02**, because the website's JavaScript and asset paths block everything else on the public side.

---

# 7. Practical completion checklist

### Now
- [ ] M-01: real `ADMIN_PASSWORD`, re-seed, Admin login verified
- [ ] P0-01: `main.js` parses and runs without errors
- [ ] P0-02: one publish root; no 404 assets
- [ ] P0-04/P0-05/P0-06: validators, routes, `login_attempts`

### Before deployment
- [ ] P0-03: product detail works
- [ ] P0-07: build and workflow fixed
- [ ] P0-08: real catalog in DB and on the site
- [ ] P1-01/P1-02/P1-03/P1-04: Admin complete and correct
- [ ] P1-06: schema reproducible
- [ ] P1-13: tests and CI
- [ ] M-02/M-03/M-04: domains, HTTPS, production env
- [ ] P0-10: production cookie/CORS verified

### Before public launch
- [ ] P1-08: newsletter works
- [ ] P1-09: Amazon tag live
- [ ] P1-10: real domain, OG, structured data
- [ ] P1-12: images optimized
- [ ] M-05/M-06/M-07/M-08/M-09: catalog, Amazon, Search Console, legal, QA
- [ ] P2-02/P2-03: accessibility and responsive checks
- [ ] Backups and monitoring active (P2-06/P2-07)

### After launch
- [ ] Weekly backup restore check
- [ ] Uptime alerts
- [ ] Password rotation
- [ ] P2-04/P2-05/P3 polish
- [ ] Review Amazon reports and content performance

---

*No secrets were requested or printed. Nothing was committed, pushed, deployed or purchased during this audit.*
