# VEYLORA — API Reference

Base path: `/api`. The Express API listens on `PORT` (default `5000`).

All mutation endpoints (`POST`, `PUT`, `PATCH`, `DELETE`) that are authenticated require the CSRF double-submit header:

```
Cookie: veylora_session=<jwt>; XSRF-TOKEN=<token>
X-XSRF-TOKEN: <token>
```

`GET` requests do not require CSRF. Admin-only endpoints also require a valid session with role `admin`.

The admin Next.js app reaches these endpoints through its same-origin `/api` rewrite. The website calls them server-side.

## Authentication

| Method | Path | Auth | Body | Notes |
|---|---|---|---|---|
| `POST` | `/api/auth/login` | public | `{ username, password }` | Sets `veylora_session` (HttpOnly) and `XSRF-TOKEN` (readable). Rate-limited and lockout-protected. Returns `{ user, csrfToken }`. |
| `GET` | `/api/auth/me` | session | — | Returns `{ user }`. 401 when unauthenticated. |
| `POST` | `/api/auth/logout` | session | — | Clears both cookies. |
| `POST` | `/api/auth/password-change` | session + CSRF | `{ currentPassword, newPassword }` | Increments `token_version`, invalidates existing sessions, clears cookies. |

Login failures return `401`. Lockout returns `429`. Validation failures return `400` with `details`.

## Products

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/products` | optional | Active products by default. Authenticated admin may pass `active=false` for all records. |
| `GET` | `/api/products/:slug` | optional | Public detail by slug. Inactive records are hidden from anonymous callers. |
| `GET` | `/api/products/admin/:id` | admin | Detail by numeric id, including inactive. |
| `POST` | `/api/products` | admin + CSRF | Create. Amazon.in affiliate URL is enforced by validation. |
| `PUT` | `/api/products/:id` | admin + CSRF | Partial update. Only fields present in the body are written. |
| `PUT` | `/api/products/aesthetic` | admin + CSRF | Bulk rename/untag aesthetic values. Declared before `/:id`. |
| `DELETE` | `/api/products/:id` | admin + CSRF | Delete. |

### `GET /api/products` query parameters

| Parameter | Type | Description |
|---|---|---|
| `category` | slug | Filter by category slug. |
| `aesthetic` | string | Exact aesthetic value. |
| `featured` | `true` | Only featured products. |
| `active` | `false` | Admin only: include inactive products. |
| `status` | `published \| draft \| featured` | Admin only: exact status filter. |
| `q` | string | Case-insensitive search across name, brand, description, aesthetic and product type. |
| `min_price` / `max_price` | number | Inclusive price range. |
| `sort` | `sort_order \| created_at \| updated_at \| name \| price` | Default `sort_order`. Unknown values fall back safely. |
| `order` | `asc \| desc` | Default `asc` (preserves the original curated ordering). Public pages send `asc` for `sort_order`/`name`/`price` and `desc` for `created_at`; the admin sends an explicit order per option. |
| `limit` | number | Capped at 100. |
| `offset` | number | Pagination offset. |

Responses include a `total_count` column on each row and an `X-Total-Count` header (the count before pagination). Existing clients that ignore these fields are unaffected.

## Categories

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/categories` | optional | Active categories. Admin may pass `active=false`. Supports `q`, `sort`, `order`. |
| `GET` | `/api/categories/:slug` | optional | Public detail. |
| `GET` | `/api/categories/admin/:id` | admin | Detail by id. |
| `POST` | `/api/categories` | admin + CSRF | Create. |
| `PUT` | `/api/categories/:id` | admin + CSRF | Partial update. Only fields present in the body are written; explicit `null` clears nullable fields. |
| `DELETE` | `/api/categories/:id` | admin + CSRF | Delete; products become uncategorised. |

## Collections

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/collections` | optional | Collections with nested `products`. Admin may pass `active=false`. |
| `GET` | `/api/collections/:slug` | optional | Public detail. |
| `GET` | `/api/collections/admin/:id` | admin | Detail by id. |
| `POST` | `/api/collections` | admin + CSRF | Create. |
| `PUT` | `/api/collections/:id` | admin + CSRF | Partial update of collection fields. Present keys are written (explicit `null` clears nullable fields). |
| `PUT` | `/api/collections/:id/products` | admin + CSRF | Replace the ordered product set: `{ product_ids: number[] }`. |
| `DELETE` | `/api/collections/:id` | admin + CSRF | Delete the collection; products remain. |

## Newsletter

| Method | Path | Auth | Notes |
|---|---|---|---|
| `POST` | `/api/newsletter` | public | `{ email, source? }`. Idempotent subscribe; does not reveal whether the address already existed. |
| `GET` | `/api/newsletter` | admin | List subscribers, newest first. |
| `DELETE` | `/api/newsletter/:id` | admin + CSRF | Permanently remove a subscriber. |

## Settings

| Method | Path | Auth | Notes |
|---|---|---|---|
| `GET` | `/api/settings` | public | Flat `{ [key]: value }` map. |
| `GET` | `/api/settings/:key` | public | Single setting row. |
| `PUT` | `/api/settings/:key` | admin + CSRF | `{ setting_value }`. Only allowlisted keys are accepted; others return `403`. |

## Health

| Method | Path | Notes |
|---|---|---|
| `GET` | `/api/health` | Database health check used by deployment probes. |

## Error format

```json
{ "error": "Human readable message", "details": [{ "field": "email", "message": "…" }] }
```

The shared client converts non-2xx responses into `ApiError` with `status`, `message` and parsed `data`. The admin maps statuses to user-facing messages (401 session expired, 403 forbidden, 404 not found, 409 duplicate, 422 invalid, 429 rate limited, 5xx server error).

## Security notes

- Cookies are `HttpOnly` (session) and `SameSite=None; Secure` in production. CSRF is a double-submit cookie, not a bearer token in storage.
- Login is rate-limited and locks the account/IP after repeated failures.
- RBAC is enforced server-side; the admin UI merely hides controls.
- CORS is an explicit allowlist in production.
- No endpoint was added or removed for this migration.
