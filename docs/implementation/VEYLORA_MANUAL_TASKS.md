# VEYLORA Manual Owner Tasks

These tasks require owner action. They are tracked separately from the automated implementation tracker because they involve external decisions, account approvals, or infrastructure setup that only the owner can perform.

---

## M-01 — Set real Admin password, seed, verify login

**Priority:** P0  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** None  

**What needs to be done:**
- Set the `ADMIN_PASSWORD` environment variable in `backend/.env` to a real password (not the placeholder).
- Run `npm run seed` in `backend/` to provision the admin user.
- Verify login works with the new credentials at `POST /api/auth/login`.
- **Blocked** until the owner sets a real password; the current `ADMIN_PASSWORD` is a placeholder and the current admin password is unknown.

**Verification:** `POST /api/auth/login` returns 200 with a valid session cookie.

---

## M-02 — Choose domains + hosting

**Priority:** P0  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** None  

**What needs to be done:**
- Choose the final production domain(s). The current canonical domain from `.env`/`.env.example` is `https://veylora.pages.dev`; the admin URL is `https://admin.veylora.pages.dev`.
- Decide on hosting strategy (Vercel, Netlify, custom host, etc.).
- Confirm that `API_BASE` and `PUBLIC_SITE_URL` environment variables will be set correctly on the chosen host.

**Verification:** `curl https://<domain>/api/health` returns `{"status":"ok"}`.

---

## M-03 — Domain/DNS/HTTPS

**Priority:** P0  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** M-02  

**What needs to be done:**
- Configure DNS to point the chosen domain(s) at the hosting provider.
- provision/renew SSL certificates so HTTPS works end-to-end.
- Verify that `https://veylora.pages.dev` and `https://admin.veylora.pages.dev` both serve the app over HTTPS.

**Verification:** Browser navigation to `https://veylora.pages.dev` shows the site without certificate errors; `curl -I https://veylora.pages.dev` returns `200 OK`.

---

## M-04 — Production env vars

**Priority:** P0  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** M-02, M-03  

**What needs to be done:**
- Set production environment variables on the hosting platform:
  - `ADMIN_PASSWORD` — the real admin password
  - `NODE_ENV=production`
  - Any CORS origin overrides (currently dev allows `localhost`/`127.0.0.1` wildcard)
- Ensure the backend reads these correctly on startup.
- Verify `/api/health` returns ok in production mode.

**Verification:** With `NODE_ENV=production`, `curl https://<domain>/api/health` returns `{"status":"ok","environment":"production"}`.

---

## M-05 — Approve catalog/content

**Priority:** P0  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** None  

**What needs to be done:**
- Approve the product catalog CSV/data that will populate the database with real products.
- The live DB currently has 0 products; existing `frontend/data` still holds demo JSON.
- Seed the database with approved products, categories, and settings.

**Verification:** `GET /api/products` returns the approved product catalog; build pipeline produces correct `products.json`.

---

## M-06 — Amazon Associates + tracking tag

**Priority:** P1  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** M-08  

**What needs to be done:**
- Apply for and obtain Amazon Associates approval.
- Once approved, add the Amazon tracking tag ID to the admin settings or `.env`.
- The frontend products page has a `formAffiliateNetwork` field and `affiliate_network` product field; populate these with the approved tag.

**Verification:** Products created with the approved Amazon Associates tag; affiliate URLs resolve correctly.

---

## M-07 — Search Console

**Priority:** P1  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** M-03  

**What needs to be done:**
- Verify the site `https://veylora.pages.dev` in Google Search Console.
- Submit the generated `sitemap.xml` (`/sitemap.xml`).
- Monitor indexing status and fix any crawl errors.

**Verification:** Google Search Console shows the sitemap submitted and pages indexed.

---

## M-08 — Legal pages/business info

**Priority:** P1  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** None  

**What needs to be done:**
- Create the `/privacy-policy` page and any other legal pages (terms of service, disclaimer, etc.).
- Add business information (company name, address, contact).
- The `/privacy-policy` link currently 404s; legal pages/business info are pending.

**Verification:** `/privacy-policy` route resolves; page content is live and accessible.

---

## M-09 — Manual end-to-end QA

**Priority:** P0  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** deployment  

**What needs to be done:**
- Perform a full manual end-to-end checklist:
  - Home page loads; navigation works.
  - Product browse (men, women, clothing, footwear, accessories) works.
  - Product detail page renders with correct pricing, images, and SEO.
  - Admin login with the newly set admin password.
  - Admin CRUD operations (create/edit/delete products, categories, collections, aesthetics).
  - Newsletter subscription form (valid/invalid/duplicate handling).
  - Password change flow (current/password confirmation, strength rules, re-login).
  - CORS and CSRF behavior across domains.
  - Sitemap and robots.txt accessibility.

**Verification:** Checklist passes; all critical user flows work from UI to API.

---

## M-10 — Backups/monitoring/rotation

**Priority:** P2  
**Owner:** Owner  
**Status:** PENDING  
**Depends on:** deployment  

**What needs to be done:**
- Document and test backup/restore procedures for the Neon PostgreSQL database.
- Set up monitoring/alerting for the backend service (health endpoint, error rates).
- Configure log rotation and retention policies.
- Test a full restore from backup in a temporary schema.

**Verification:** Backup can be restored; health monitoring is operational; logs are rotated as expected.

---
