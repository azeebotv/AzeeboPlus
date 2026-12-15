# Azeebo+ — Test Coverage

## Scope found

- Web app (Next.js, :4000): 229 `page.tsx` routes.
- Admin portal: built SPA on :4016 and Vite on :5173, 63 routes.
- Creator portal: built SPA on :4014 and Vite on :5174, 16 routes.
- Backend: 29 services on ports 3000–3028, gateway :3013, admin backend :4016, creator backend :4014.
- Mobile/TV: Expo apps (:8081/:8082). Not browser apps. Not tested here.

## What was tested

| Area | Discovered | Tested (with stored result) | Blocked / unfinished | Notes |
|---|---:|---:|---:|---|
| Web routes | 229 | 1 confirmed render (`/auth/register`); ~37 attempted at 60 s each | ~190 blocked by timeout | Next.js dev compile 113–416 s per route; server killed once (QB-004) |
| Web protected routes (anon) | 16 checked | 16 | 0 | 13 redirect to login; `/subscription` fails (QB-005); `/creator` variants inconsistent |
| Admin routes :4016 | 63 | 61 attempted; 2 confirmed good with fresh session | 12 timeouts, 28 browser-closed | Stale-token blank panel (QB-007); fresh token: `/users` 200, 1,895 chars, 0 errors |
| Admin routes :5173 | 63 | 0 finished | All blocked by crash/kill | Vite shell returns 200 by curl |
| Creator routes :4014 | 16 | 4 checked (`/`, `/overview`, `/upload`, `/earnings`) | 12 not checked | Deep links 404 (QB-002); API path 404 (QB-003) |
| Creator routes :5174 | 16 | 2 checked (`/overview`, `/upload`) | 14 not checked | Shell 200, body empty, API 401 (QB-006) |
| Auth pages | 8 | 1 (`/auth/register`) | 7 timeouts | forgot-password, OTP, reset, role-selection, profile-setup, expired-session |
| Roles | 4 + anon | user, moderator, admin, creator | superadmin | States built via direct API fallback (see Auth results) |
| Responsive (1440/768/390) | 8 targets × 3 | 0 finished | All blocked | Browser killed under load before screenshots; overflowX not measured for web |
| Console/network | All visits | Recorded per route | — | Admin stale-token: 83 × 401. Creator built: 404 JSON. Vite creator: 401 ×3 per page |

## Features tested

- Login (valid, invalid) — browser + gateway API. See `AUTHENTICATION-TEST-RESULTS.md`.
- Protected-route redirects (anonymous) — 16 routes.
- Admin users list render with fresh session — passed.
- Creator built deep links — failed (404).
- Creator Vite shell load — degraded (empty body, 401s).

## Features NOT tested (blocked)

- Search, browse filters, wallet, settings interactions: scripted (`webpart.cjs`) but never completed — web server timeouts.
- Playback, uploads, CRUD create/update/delete: not attempted. Upload would need the creator portal working (QB-002) and a safe test file; delete is forbidden by the brief.
- Payments/checkout: no sandbox credentials. Not attempted. No real transaction made.
- Email/OTP/2FA completion: no mailbox or OTP code available. Pages mostly timed out.
- Logout → session-clear flow: scripted, not completed (web timeouts).
- Mobile/TV apps: Expo, not reachable by Playwright browser tests.
- Security headers on web: curl timed out (server busy). Middleware sets CSP/security headers in code (checked), but no live header capture was saved.

## Environment limits (why coverage is low)

- Machine load averages 160–500 during the audit. Three large GUI apps (GitHub Desktop, Freebuff, Chrome/WhatsApp) used most CPU.
- Disk 99% full (~6 GB free). Media service 503 (QB-008).
- Five full service-stack restarts happened during the audit (ports vanished and returned). Sessions expired between phases.
- Chromium headless was repeatedly killed ("Target page, context or browser has been closed").

These are environment facts, not excuses: every blocked item above is listed so it can be re-run on a quiet machine with a production build.

## Existing suites (not re-run)

- `apps/web/e2e/**` and `apps/admin/client/e2e/**` Playwright suites exist (mostly mocked API). They were inspected, not executed, to avoid mixing mocked results with live browser evidence.
- `BROWSER_TEST_RESULTS.md` (repo root) is an earlier HTTP-only report. Superseded by this audit; left untouched.
