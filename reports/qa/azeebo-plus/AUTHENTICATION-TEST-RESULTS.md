# Azeebo+ — Authentication Test Results

Accounts used (seeded, authorised test accounts only): `user1@azeeboplus.com`, `moderator@azeeboplus.com`, `admin@azeeboplus.com`, `creator1@azeeboplus.com`. Password: the seeded demo password. No privileged account was created. No authentication was bypassed.

Note on method: UI login through the gateway failed under load (QB-001). To test authorised pages, tokens were obtained by calling the real auth service (`POST http://localhost:3000/v1/auth/login`) with the real credentials, then setting the web cookies via the app's own `POST /api/auth/set-cookie`. This is a test-harness fallback, recorded in `audit-results.json` as `mode: "direct-api-fallback"`. It is not a bypass and it is not a UI-login pass.

## Results

| # | Test | Result | Evidence |
|---|---|---|---|
| 1 | UI login, valid user (browser) | **FAIL under load** — `503`, "Service temporarily unavailable" | `audit-results.json` auth[0]; `auth-invalid-login.png` |
| 2 | UI login, moderator (browser) | **FAIL under load** — same 503; fallback then succeeded (200, cookies set) | auth[1] |
| 3 | Direct auth login, user | PASS — 200 in 15,474 ms under load; 2.8 s when refreshed later | `refresh-states.json` |
| 4 | Direct auth login, admin / creator / moderator | PASS — 200 in ~2.7–3.5 s (refreshed run) | `refresh-states.json` |
| 5 | Gateway login, valid credentials | PASS when idle — 200 in 3.2 s and 4.5 s | Curl this session |
| 6 | Gateway login, wrong password | PASS (correct rejection) — 401 "Invalid email or password" in 1.2 s | Curl this session |
| 7 | Gateway login under load | FAIL — 502 timeout / 503 circuit breaker (QB-001) | Browser phase + curl probes |
| 8 | `/auth/me` with Bearer token (auth :3000) | PASS — 200, returns user id/email/role | Curl this session |
| 9 | `/api/v1/auth/me` via admin :4016 with cookie | PASS with fresh token — 200 | Curl this session |
| 10 | Protected routes, anonymous (16 routes) | 13 PASS (redirect to `/auth/login`), 3 FAIL: `/subscription` (QB-005), `/creator`, `/creator/upload` redirect shape differs | `protected_routes_anonymous` |
| 11 | `/auth/register` page render | PASS — 4 inputs, 2 buttons, real text | auth_page_/auth/register |
| 12 | `/auth/forgot-password`, `/auth/otp-verification`, `/auth/reset-password`, `/auth/role-selection`, `/auth/profile-setup`, `/auth/expired-session`, `/expired-session` | BLOCKED — 60 s navigation timeouts (web server compile, QB-004) | auth_page_* records |
| 13 | Register new user flow | BLOCKED — timeout before form interaction | register_new_user |
| 14 | Forgot-password submit flow | BLOCKED — timeout | forgot_password |
| 15 | Invalid-credentials error shown in UI | NOT VERIFIED — submit path timed out; API rejection verified (#6) | — |
| 16 | OTP verification / 2FA completion | NOT TESTED — no OTP delivered; page timed out | — |
| 17 | Logout + session clear | NOT VERIFIED — scripted, web timeouts | — |
| 18 | Session persistence across refresh | PARTIAL — fresh states worked on admin 4016; stale state → blank panel, no redirect (QB-007) | admin-built routes |
| 19 | Role access: admin → admin portal | PASS with fresh token (`/users`, `/overview` render; APIs 200) | probe-evidence |
| 20 | Role access: user → admin portal | Redirects to `:4016/login?next=%2F` (correct direction); body did not render before browser kill — PARTIAL | probe creator-built-as-user analogue; admin-portal-as-user screenshot is a blank placeholder (browser killed) |
| 21 | Role access: creator → creator portal (built) | FAIL — portal itself 404s (QB-002), so role gate could not be judged | probe-evidence |
| 22 | Role access: creator → creator Vite | FAIL — session rejected, API 401 (QB-006) | probe2-evidence |
| 23 | Password visibility toggle ("show password") | NOT TESTED — login page did not finish loading in browser | — |
| 24 | Remember-me | NOT FOUND in UI text captured; not tested | — |
| 25 | Password-in-URL on native submit | SUSPECTED risk (QB-009) — code-level only | `page.tsx:104` |

## Session facts

- Token lifetime observed: `exp − iat` ≈ 1,800 s (30 min). Stored Playwright states expire quickly; this caused QB-007.
- Cookies set on fallback login: `access_token, refresh_token, azeebo_web_auth, auth`.
- `localStorage` in the admin state also carried `azeebo_user` (id, email, role) — display data only; the API correctly rejected stale tokens with 401.

## Verdict

Authentication logic (API) works: valid login 200, wrong password 401, `/auth/me` 200. The browser login path fails under load because the gateway's 5-second upstream timeout is shorter than real login time on this machine (QB-001). That is the single most important auth finding.
