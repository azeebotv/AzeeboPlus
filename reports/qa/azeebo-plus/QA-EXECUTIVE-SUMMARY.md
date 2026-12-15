# Azeebo+ — QA Executive Summary

**Date:** 2026-12-15  
**Method:** Playwright browser tests (headless Chromium) + API probes.  
**Rule kept:** Test → Document → Report only. No code was changed. No data was deleted. No real payment or notification was sent.

Read `FULL-ISSUE-REGISTER.md` for each issue. Read `TEST-COVERAGE.md` for what was and was not tested. Read `AUTHENTICATION-TEST-RESULTS.md` and `FEATURE-TEST-RESULTS.md` for detail. Screenshots and raw JSON are in `BROWSER-EVIDENCE/`.

## Result in one line

The admin panel works when the session is fresh. The public web app and the creator portal do not work reliably in a real browser turn right now. The main cause is not one page. It is time: pages take too long to load, the login call times out, and the creator built portal returns `404` for its own pages.

## What passed

- A fresh admin session loads the admin panel and its API calls return `200`. `/users` rendered 1,895 characters of text with zero failed requests in the probe.
- Anonymous access to 13 of 16 protected web routes correctly redirects to `/auth/login`.
- `/auth/register` renders in the browser with 4 inputs and 2 buttons.
- The gateway accepts a correct login and rejects a wrong password with `401` (when the system is not overloaded).

## What failed

- UI login through the gateway returned `502/503` under load. Direct auth login took up to 15,474 ms. The gateway timeout is 5,000 ms by default.
- Creator portal on port 4014: `/overview`, `/upload`, `/earnings` return JSON `404 Cannot GET ...`. Only `/` returns the HTML shell. The app's own API path `/api/v1/creator/flags` returns `404`; the correct path is `/v1/creator/flags`.
- Creator portal on Vite (5174) with a valid session: the page shell loads (`200`) but the body stayed empty. Its API calls returned `401`.
- Web app (4000): route compile times reached 132 s for `/auth/login` (2,019 modules) and 416 s for `/auth/register` in earlier phases. One phase ended with `Killed: 9 PORT=4000 pnpm dev`. Most web navigations timed out at 60 s.
- Media service health is `503`. The Data volume is 99% full (about 6 GB free of 460 GB).

## Counts (from the saved JSON)

| Area | Discovered | Tested with a result | Blocked / not finished |
|---|---:|---:|---:|
| Web routes (page.tsx) | 229 | 1 full render confirmed; ~37 attempted in 60 s windows | Rest blocked by timeout |
| Admin routes (4016 + 5173) | 63 | 61 attempted on 4016; 2 confirmed good with fresh session | Vite sweep not finished |
| Creator routes (4014 + 5174) | 16 | 4 built routes checked; 2 Vite routes checked | Rest unverified |
| Roles | 4 (+ anonymous) | user, moderator, admin, creator states built | superadmin not tested |

Machine load during the audit was extreme (load averages 160–500, three GUI apps using most CPU). This slows every test. Issues that depend on load are marked "Suspected" where the log alone cannot prove the cause.

## Issues by severity

- **Critical:** 1 — UI login fails through the gateway (QB-001).
- **High:** 3 — creator built portal 404 (QB-002), creator API path 404 on 4014 (QB-003), web dev server killed / extreme compile time (QB-004).
- **Medium:** 4 — `/subscription` not protected (QB-005), creator Vite session not accepted (QB-006), stale admin session shows blank panel (QB-007), media service 503 + disk 99% (QB-008).
- **Low:** 3 — password-in-URL risk before hydration (QB-009), stale 4100/4104 ports in start-all.sh (QB-010), concurrent external edits during audit (QB-011, process note).

The pre-existing `BROWSER_TEST_RESULTS.md` at the repo root claims 33 of 35 pages passed, but it is HTTP-only and admits no real browser visual testing. This audit supersedes it. It was not overwritten.

## Fix priority

1. Raise or fix the gateway upstream timeout for auth login (or make login fast under load). QB-001.
2. Fix creator 4014: serve the SPA fallback for deep links and strip `/api` like the admin backend does. QB-002, QB-003.
3. Free disk space; fix media service threshold. QB-008.
4. Stabilise the web dev server (memory/compile time); use a production build for QA. QB-004.
5. Protect `/subscription`; fix creator Vite session cookie path. QB-005, QB-006.
6. Align `start-all.sh` ports with vite configs (4100/4104 vs 5173/5174). QB-010.

## Not verified

Mobile/TV (Expo), real checkout, email/OTP delivery, 2FA completion, and full CRUD were not verified. Reasons are in `TEST-COVERAGE.md`. No feature is marked "passed" without a browser result.
