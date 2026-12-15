# Azeebo+ — Backend API Test Results

**Date:** 2026-12-15  
**Method:** Direct HTTP probes (`fetch`) against the live local stack. Raw JSON: `BROWSER-EVIDENCE/api-audit-results.json`. Script: `scripts/api-audit.mjs`.  
**Rule:** Read-only. No mutations, no deletes, no payments, no notifications.

## 1. Services discovered and health status

29 services (28 microservices + API gateway). Health path used: `GET /v1/health` on each service, `GET /health` on the gateway.

| Service | Port | Health | Time | Notes |
|---|---:|---:|---:|---|
| auth-service | 3000 | 200 | 15 ms | DB up |
| user-service | 3001 | 200 | 92 ms | DB connected |
| wallet-service | 3002 | 200 | 87 ms | |
| payment-service | 3003 | 200 | 2044 ms | `status: degraded` (external gateways) |
| content-service | 3004 | 200 | 73 ms | |
| search-service | 3005 | 200 | 64 ms | `pgTrgm available`, search `enabled:false` |
| notification-service | 3006 | 200 | 65 ms | |
| reward-service | 3007 | 200 | 57 ms | |
| analytics-service | 3008 | 200 | 55 ms | |
| recommendation-service | 3009 | 200 | 106 ms | |
| reality-service | 3010 | 200 | 122 ms | |
| movie-service | 3011 | 200 | 120 ms | |
| comedy-service | 3012 | 200 | 137 ms | |
| api-gateway | 3013 | 200 | 31 ms | |
| games-service | 3014 | 200 | 132 ms | |
| queue-service | 3015 | 200 | 95 ms | |
| lifestyle-service | 3016 | 200 | 141 ms | |
| vertical-service | 3017 | 200 | 136 ms | |
| creator-service | 3018 | 200 | 159 ms | |
| media-service | 3019 | **503** | 211 ms | Disk threshold (data volume 97% full) |
| knowledge-service | 3020 | 200 | 23 ms | |
| sports-service | 3021 | 200 | 104 ms | |
| moderation-service | 3022 | 200 | 84 ms | |
| engagement-service | 3023 | 200 | 74 ms | |
| messaging-service | 3024 | 200 | 77 ms | |
| referral-service | 3025 | 200 | 83 ms | |
| subscription-service | 3026 | 200 | 78 ms | |
| live-event-service | 3027 | 200 | 150 ms | |
| support-service | 3028 | 200 | 147 ms | |

**Result:** 27/28 microservices have `200`. media-service returns `503`. Gateway is `200`. (An earlier sweep under peak load also saw wallet/lifestyle/support time out at 8 s; the API-audit run at lower load returned 200 for all three.)

### OpenAPI availability

- `GET /docs-json` returned 200 on 12 services: auth (3000), user (3001), wallet (3002), payment (3003), content (3004), search (3005), notification (3006), analytics (3008), recommendation (3009), movie (3011), comedy (3012), games (3014), lifestyle (3016), vertical (3017), media (3019), sports (3021), moderation (3022). All others returned 404.
- `/docs-json` on auth-service returned `n/a` for the path count parser (the JSON is not a standard Swagger document shape at that URL); the raw file size was 25,216 bytes with HTTP 200.
- Gateway (3013), admin (4016), creator (4014): `/api/docs-json` and `/docs-json` return 404. Route coverage for those was derived from controllers and probes.

## 2. Authentication API

| Test | Result | Time |
|---|---:|---:|
| Direct login `admin@azeeboplus.com` | 200, role `admin` | 2490 ms |
| Direct login `moderator@azeeboplus.com` | 200, role `moderator` | 1828 ms |
| Direct login `creator1@azeeboplus.com` | 200, role `creator` | 1488 ms |
| Direct login `user1@azeeboplus.com` | 200, role `user` | 1688 ms |
| Direct login `banned@azeeboplus.com` | 200, role `user` | 1745 ms |
| Direct login `unverified@azeeboplus.com` | 200, role `user` | 1975 ms |
| Gateway login, valid credentials | 200 | 2911 ms |
| Gateway login, wrong password | 401 `Invalid email or password` | 889 ms |
| Gateway `/api/v1/auth/me` anonymous | 401 | 14 ms |
| Gateway `/api/v1/auth/me` admin token | 200 | 45 ms |
| Gateway `/api/v1/auth/me` malformed token (`not.a.token`) | 401 | 13 ms |
| Direct `/v1/auth/me` user token | 200 | 10 ms |
| Direct `/v1/auth/refresh` without token | 401 | 15 ms |

Notes:
- `banned@azeeboplus.com` has `isSuspended=false` in `azeebo_auth.users`, so the 200 is consistent with the stored data. `unverified@azeeboplus.com` has `isVerified=false` and can still log in. Both are seeded accounts; no ban/unverified enforcement claim is made.
- Token lifetime in the JWT is `exp - iat = 1800 s` (30 min).

## 3. API gateway route matrix

29 gateway paths tested with anonymous access and with a valid `user` token.

| Path | Anonymous | User token |
|---|---:|---:|
| `/api/v1/public/settings` | 200 | 200 |
| `/api/v1/content/home` | 200 | 200 |
| `/api/v1/content/categories` | 200 | 200 |
| `/api/v1/reality/shows` | 200 | 200 |
| `/api/v1/movies` | 200 | 200 |
| `/api/v1/live-events` | 200 | 200 |
| `/api/v1/content` | 401 | 200 |
| `/api/v1/search?q=love` | 401 | 200 |
| `/api/v1/comedy` | 401 | 200 |
| `/api/v1/games` | 401 | 200 |
| `/api/v1/users/me` | 401 | 200 |
| `/api/v1/wallet/balance` | 401 | 200 |
| `/api/v1/wallet` | 401 | 200 |
| `/api/v1/notifications` | 401 | 200 |
| `/api/v1/rewards` | 401 | 200 |
| `/api/v1/referrals` | 401 | 200 |
| `/api/v1/analytics/kpis` | 401 | 200 |
| `/api/v1/support/tickets` | 401 | 403 |
| `/api/v1/moderation/queue` | 401 | 403 |
| `/api/v1/sports` | 401 | 404 `Endpoint not found` |
| `/api/v1/lifestyle` | 401 | 404 `Endpoint not found` |
| `/api/v1/vertical` | 401 | 404 `Endpoint not found` |
| `/api/v1/creators` | 401 | 404 `Endpoint not found` |
| `/api/v1/knowledge/events` | 401 | 404 `Endpoint not found` |
| `/api/v1/recommendations` | 401 | 404 `Service not found` |
| `/api/v1/bundles` | 401 | 404 `Service not found` |
| `/api/v1/user/profile` | 401 | 404 `Service not found` |
| `/api/v1/subscriptions` | 401 | 404 `Service not found` |
| `/api/v1/messages` | 401 | 404 `Service not found` |

Interpretation:
- "Endpoint not found" means the gateway reached the service but the bare list path does not exist (the service uses sub-routes). These are **not** confirmed defects.
- "Service not found" means no gateway route matches that prefix. These probes used guessed collection paths and are **not** confirmed defects without comparing to the web client's real paths. They are recorded so a follow-up can verify the exact gateway route table.

Other gateway behaviors:
- Unknown route `/api/v1/does-not-exist` without auth → `401` (auth runs before route matching). Not a 404. Low-severity behavior note.
- Malformed JSON body on `/api/v1/auth/login` → `400 Bad Request`.

## 4. Admin backend (port 4016)

All paths reached through `http://localhost:4016/api/v1/...`.

| Path | Anonymous | Admin token | User token | Creator token |
|---|---:|---:|---:|---:|
| `/auth/me` | 401 | 200 | 200 | 200 |
| `/admin/users` | 401 | 200 | 403 | 403 |
| `/admin/audit` | 401 | 200 | 403 | 403 |
| `/admin/feature-flags` | 401 | 200 | 403 | 403 |
| `/admin/universes/feature-flags` | 401 | 200 | 403 | 403 |
| `/admin/feature-flags/stale/metrics` | 401 | 200 | 403 | 403 |
| `/admin/content` | 401 | 200 | 403 | 403 |
| `/admin/settings` | 401 | 200 | 403 | 403 |
| `/admin/subscriptions` | 401 | 200 | 403 | 403 |
| `/admin/wallets` | 401 | 200 | 403 | 403 |
| `/admin/payment-gateways` | 401 | 200 | 403 | 403 |
| `/admin/dashboard` | 404 | 404 | 404 | 404 |
| `/admin/ops` | 404 | 404 | 404 | 404 |
| `/admin/moderation` | 404 | 404 | 404 | 404 |

Follow-up subpaths (verified with admin token):
- `/api/v1/admin/dashboard/stats` → 200. Body: `totalUsers:16, totalContent:0, totalRevenue:0, activeCreators:5, newUsers:16, totalViews:0`.
- `/api/v1/admin/dashboard/platform-overview` → 200. Same zero-content totals.
- `/api/v1/admin/ops/status` → 200, `overall:"down"`.
- `/api/v1/admin/ops/services` → 200, service list with `healthy` statuses.

**Authorization enforcement is correct:** anonymous → 401, non-admin (user/creator) → 403, admin → 200.

**Data inconsistency observed:** admin dashboard reports `totalContent: 0`, while `azeebo_content.content_items` holds 48 rows and `content-service` returns data. `ops/status` reports `overall: "down"` while individual service health checks are 200. See `FULL-ISSUE-REGISTER.md`.

## 5. Creator backend (port 4014)

| Path | Anonymous | Creator token | User token |
|---|---:|---:|---:|
| `/api/v1/creator/flags` | 401 | 200 | 403 |
| `/api/v1/creator/profile` | 401 | 200 | 403 |
| `/api/v1/creator/content` | 401 | 200 | 403 |
| `/api/v1/creator/earnings` | 401 | 200 | 403 |
| `/api/v1/creator/analytics` | 401 | 200 | 403 |
| `/api/v1/creator/challenges` | 401 | 200 | 403 |
| `/api/v1/creator/monetization` | 401 | 200 | 403 |
| `/v1/creator/flags` (no `/api`) | 401 | 200 | 403 |
| `/api/v1/creator/dashboard` | 401 | **503** `user-service unavailable` | 403 |
| `/api/v1/creator/subscribers` | 401 | **503** `user-service unavailable` | 403 |

Confirmed defect: creator dashboard and subscribers fail with 503 for a valid creator. Suspected cause: `apps/creator/src/creator/creator.service.ts` calls `http://localhost:3001/users/<id>/followers` (missing `/v1` prefix; user-service route is `/v1/users/:id/followers`). A probe to `/users/.../followers` returned 404; the `/v1` path with `x-internal-api-key` returned 403 (`Forbidden resource`), so the internal auth header may also mismatch.

## 6. Security and access-control probes

| Test | Result |
|---|---:|
| Gateway unknown route (anonymous) | 401 (not 404) |
| Gateway malformed JSON | 400 |
| Direct `user-service /v1/users/me` anonymous | 401 |
| Direct `wallet-service /v1/wallet/balance` anonymous | 401 |
| Direct `notification-service /v1/notifications` anonymous | 401 |
| Direct `reward-service /v1/rewards` anonymous | 401 |
| Direct `creator-service /v1/creators/me` anonymous | 401 |
| Direct `moderation-service /v1/moderation/queue` anonymous | 401 |
| Direct `support-service /v1/support/tickets` anonymous | 401 |
| Direct `payment-service /v1/payments` anonymous | 404 (path not found at guessed URL) |
| Direct `content-service /v1/content/admin` anonymous | 404 (path not found at guessed URL) |
| Direct `reality-service /v1/reality/admin/shows` anonymous | 404 (path not found at guessed URL) |

Security headers observed:
- `4016` and `4014` send `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: no-referrer`.
- Cookie endpoint `POST /api/v1/auth/cookie` sets `access_token` and `refresh_token` with `HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`. `Secure` is not set in local development (expected for http://localhost).

## 7. Cross-service and external dependency findings

- `media-service` health `503`: disk threshold tripped because `/System/Volumes/Data` is 97% full (13 GiB free of 460 GiB). Not an app logic defect; environment blocker for uploads.
- `payment-service` reports `degraded`; its own health says database healthy, external gateways unhealthy. No external payment call was attempted.
- `search-service` health reports `search.enabled:false`, `pgTrgm: available`, `indexes: present`.
- `creator` portal → `user-service` RPC fails (503 on dashboard/subscribers).
- `admin` → ops status reports federation missing and jobs failing (see `DATABASE-INTEGRITY-RESULTS.md`).

## 8. Not tested (blocked or out of scope)

- Full endpoint-by-endpoint CRUD (create/update/delete) — non-destructive rule; mutations were not attempted.
- Pagination, filtering, sorting behavior across all list endpoints — not systematically exercised.
- Payment flows with Paystack/Flutterwave sandboxes — not attempted.
- Notifications/email/SMS delivery — not attempted (real sends forbidden).
- OTP, password reset completion, email verification — no mailbox/code available.
- Webhook reconciliation, refunds, wallet debits/credits — would mutate data; not attempted.
- Endpoints on the 12 services lacking OpenAPI were sampled, not exhaustively enumerated (287 service spec files exist as the repository's own coverage).
