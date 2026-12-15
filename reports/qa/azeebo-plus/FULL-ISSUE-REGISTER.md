# Azeebo+ — Full Issue Register

Severity: Critical = core flow unusable. High = major feature broken. Medium = feature degraded or access gap. Low = risk or confusion, workaround exists.

Evidence files are in `BROWSER-EVIDENCE/`. JSON: `audit-results.json`, `probe-evidence.json`, `probe2-evidence.json`.

---

## QB-001 — UI login fails through the gateway

| Field | Value |
|---|---|
| Module | Auth / Gateway |
| Page/Route | `/auth/login` (web), `POST /api/v1/auth/login` via gateway :3013 |
| Severity | Critical |
| Status | Confirmed (under load); intermittent when system is idle |
| Steps | 1. Open `http://localhost:4000/auth/login`. 2. Enter a valid seeded email and password. 3. Submit. |
| Expected | Login succeeds and redirects to `/home`. |
| Actual | Browser phase record: `loginStatus=503`, body shows "Service temporarily unavailable. Please try again later." Direct auth login took 15,474 ms. Gateway probe at other times returned `502 Failed to reach upstream service ... timeout`, and `503` from the circuit breaker. When load eased, the same call returned `200` in 3.2–4.5 s and wrong password returned `401 Invalid email or password`. |
| Browser Evidence | `audit-results.json` → `auth[0]` (user), `auth[1]` (moderator fallback). `auth-invalid-login.png`. |
| Suspected Cause | Gateway upstream timeout is 5,000 ms (`UPSTREAM_TIMEOUT` default in `services/gateway/api-gateway/src/modules/proxy/proxy.controller.ts:3599`). Bcrypt login under heavy machine load exceeds 5 s, so the gateway aborts, returns 502, and the circuit breaker then returns 503. |

## QB-002 — Creator built portal (4014) returns 404 for deep links

| Field | Value |
|---|---|
| Module | Creator portal (built SPA) |
| Page/Route | `http://localhost:4014/overview`, `/upload`, `/earnings` |
| Severity | High |
| Status | Confirmed |
| Steps | 1. Log in as creator (direct API fallback state). 2. Open the three URLs above in a browser. |
| Expected | SPA page renders (like admin 4016 does). |
| Actual | Each returns HTTP 404 with JSON body `{"success":false,...,"detail":"Cannot GET /overview"}`. Only `http://localhost:4014/` returns HTML (690 bytes). |
| Browser Evidence | `probe-evidence.json` → creator-built-overview/upload/earnings. Screenshots `probe-creator-built-*.png`. |
| Suspected Cause | `apps/creator/src/main.ts` has no SPA fallback middleware. The admin backend (`apps/admin/src/main.ts`) strips `/api` and serves the SPA; no equivalent code exists in the creator bootstrap (checked: only cookieParser, helmet, CORS, Swagger at `/api/docs`). |

## QB-003 — Creator API path wrong on 4014 (`/api/v1/...` → 404)

| Field | Value |
|---|---|
| Module | Creator portal (built SPA) |
| Page/Route | `GET http://localhost:4014/api/v1/creator/flags`, `/api/v1/auth/me` |
| Severity | High |
| Status | Confirmed |
| Steps | 1. Open the creator built portal. 2. Observe network calls. Also test with curl. |
| Expected | The SPA's API calls reach the creator backend. |
| Actual | `/api/v1/creator/flags` → 404. `/v1/creator/flags` → 401 (route exists, auth required). `/api/v1/auth/me` → 404. Same failure seen in browser: `creator-built-as-user` ended at `/login?next=%2F` with 404s for both endpoints. |
| Browser Evidence | `probe-evidence.json` creator-built-as-user; curl results in this audit session. |
| Suspected Cause | The creator client calls the gateway shape `/api/v1/...`. Behind Vite the proxy forwards to :3013. On the built origin 4014 there is no `/api` strip middleware (admin `main.ts:60-61` has one; creator `main.ts` does not). |

## QB-004 — Web dev server: extreme compile times, process killed

| Field | Value |
|---|---|
| Module | Web app (:4000, Next.js dev) |
| Page/Route | All web routes; worst: `/auth/login`, `/auth/register` |
| Severity | High |
| Status | Confirmed |
| Steps | 1. Start the web dev server. 2. Request routes in a browser. 3. Watch `.logs/frontend-web.log`. |
| Expected | Routes compile in seconds and render. |
| Actual | `/auth/login` compiled in 132.4 s (2,019 modules). `/auth/register` took 416.6 s in an earlier phase. Six auth pages timed out at 60 s in the browser phase. Final log line: `33686 Killed: 9 PORT=4000 pnpm dev`. A 90 s curl to `/auth/login` still returned 000. |
| Browser Evidence | `audit-results.json` interactions (auth_page_* timeouts). Web server log lines quoted above. |
| Suspected Cause | Next.js dev on-demand compilation (~4,300 modules) on a machine with load averages 160–500, 99% full disk, and low free memory. Not proven to be an app code defect; a production build must be used for QA. |

## QB-005 — `/subscription` is reachable without login

| Field | Value |
|---|---|
| Module | Web auth guard |
| Page/Route | `/subscription` |
| Severity | Medium |
| Status | Confirmed |
| Steps | 1. Open a browser with no session. 2. Go to `http://localhost:4000/subscription`. |
| Expected | Redirect to `/auth/login?redirect=%2Fsubscription` (like the other 13 protected routes). |
| Actual | Stays on `/subscription`. The page component immediately redirects client-side to `/wallet/subscription-plans`, which is protected — so data is not exposed, but the guard is inconsistent. |
| Browser Evidence | `audit-results.json` → `protected_routes_anonymous` (`/subscription` pass=false, finalUrl stays `/subscription`). |
| Suspected Cause | `protectedRoutes` in `apps/web/src/middleware.ts` lists `/subscriptions` (plural) but not `/subscription` (singular). The page file is `src/app/subscription/page.tsx`. |

## QB-006 — Creator Vite (5174) does not accept the web session

| Field | Value |
|---|---|
| Module | Creator portal (Vite dev) |
| Page/Route | `http://localhost:5174/overview`, `/upload` with creator session |
| Severity | Medium |
| Status | Confirmed (session rejected); root cause Suspected |
| Steps | 1. Build a creator storage state via the web/API login fallback. 2. Open 5174 pages. |
| Expected | Creator dashboard renders. |
| Actual | HTTP 200 shell, title "Azeebo+ Creator Portal", but body text length 0. Failed calls: `GET /api/v1/creator/flags` 401, `GET /api/v1/auth/me` 401 (twice). Vite proxies `/api` to the gateway :3013 (`apps/creator/client/vite.config.ts:57-61`). |
| Browser Evidence | `probe2-evidence.json` → creator-vite-overview/upload. |
| Suspected Cause | The `access_token` cookie set for the web origin (and 4016 proxy) is not valid/sent on the 5174 origin through the gateway proxy, or the creator `AuthContext` requires a role claim the Vite session lacks. Needs a cookie-path check (not done: would require code inspection beyond test scope). |

## QB-007 — Stale admin session on 4016 shows a blank panel

| Field | Value |
|---|---|
| Module | Admin portal (built SPA) |
| Page/Route | All 63 admin routes on :4016 |
| Severity | Medium |
| Status | Confirmed |
| Steps | 1. Use a storage state whose token has expired. 2. Visit `/users`, `/overview`, etc. |
| Expected | Redirect to login, or a clear "session expired" message. |
| Actual | All 61 attempted routes recorded text length 0. 83 failed requests, all 401: `/api/v1/admin/audit` (21), `/api/v1/admin/feature-flags` (20), `/api/v1/admin/universes/feature-flags` (20), `/api/v1/admin/feature-flags/stale/metrics` (20), `/api/v1/auth/me` (2). With a fresh token the same endpoints return 200 and `/users` renders fully. 12 routes timed out at 30 s; 28 ended with "Target page, context or browser has been closed" (browser killed under load). |
| Browser Evidence | `audit-results.json` → 61 `admin-built` routes. `probe-evidence.json` → admin-built-users-admin (200, 1,895 chars, zero errors). |
| Suspected Cause | The SPA does not handle a 401 from `/auth/me` or the flag bootstrap by redirecting to login; it renders nothing. Token expiry was ~30 min (iat→exp checked), so a stored state goes stale quickly. |

## QB-008 — Media service health 503; disk 99% full

| Field | Value |
|---|---|
| Module | Media service (:3019) / host |
| Page/Route | `GET http://localhost:3019/v1/health` |
| Severity | Medium |
| Status | Confirmed |
| Steps | 1. Request the health URL. 2. Run `df -h`. |
| Expected | `200 {"status":"up"}`. |
| Actual | `503`. Data volume: 460 GB total, 419 GB used, ~6 GB free (99%). |
| Browser Evidence | Curl output this session; `core-media-service.log` threshold lines (see audit notes). |
| Suspected Cause | Media service disk-usage guard trips when the host disk is nearly full. This also threatens uploads and other services. |

## QB-009 — Password can appear in the URL before hydration (risk)

| Field | Value |
|---|---|
| Module | Web login form |
| Page/Route | `/auth/login` |
| Severity | Low |
| Status | Suspected (code-confirmed risk, not reproduced in browser this run) |
| Steps | 1. Open `/auth/login`. 2. Submit before the page finishes hydrating (slow machine), or with JavaScript disabled. |
| Expected | Password is never placed in the URL. |
| Actual | Form has `onSubmit={handleSubmit}` (`page.tsx:104`) and no `method` attribute found. A native GET submit would encode `?email=...&password=...`. The no-JS browser check (`webpart.cjs` nativePasswordLeak) did not complete because the web server timed out, so this is code-based, not browser-proven. |
| Browser Evidence | Code reference above. No screenshot claimed. |
| Suspected Cause | Missing `method="post"` as a safety net. React hydration normally prevents the native submit. |

## QB-010 — `start-all.sh` uses wrong portal ports (4100/4104)

| Field | Value |
|---|---|
| Module | Dev tooling |
| Page/Route | Admin/Creator Vite URLs |
| Severity | Low |
| Status | Confirmed |
| Steps | 1. Read `start-all.sh` lines 262–274. 2. Read vite configs. |
| Expected | Script starts portals on the ports the apps use. |
| Actual | Script starts admin Vite on 4100 and creator Vite on 4104. Vite configs set admin port 5173 and creator port 5174. Web middleware redirects to 4016/4014 in the current env. A developer following the script gets dead links. |
| Browser Evidence | Grep output this session (lines quoted). |
| Suspected Cause | Port migration was done in vite configs and env, not in the script. |

## QB-011 — External edits during the audit (process note)

| Field | Value |
|---|---|
| Module | Workspace |
| Page/Route | — |
| Severity | Low |
| Status | Confirmed (observation) |
| Steps | — |
| Expected | Stable code during QA. |
| Actual | Files changed mid-audit by another actor: `apps/creator/prisma/schema.prisma`, `auth.service.ts`, `rewards.service.ts`; migration `20261215000000_universe_feature_flags` appeared and was applied; admin backend crashed earlier with `P2021 table public.universe_feature_flags does not exist` (log line in `.logs/frontend-admin.log:1451`), then recovered. |
| Browser Evidence | Log line quoted; git status was not altered by this audit. |
| Suspected Cause | Concurrent development on the same machine. Results for admin feature-flags reflect the post-migration state. |
