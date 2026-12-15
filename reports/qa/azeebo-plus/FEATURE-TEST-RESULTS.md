# Azeebo+ — Feature Test Results

Only features actually exercised in a browser (or by direct API probe, marked "API") appear as passed. Everything else is Blocked or Not tested. Screenshots: `BROWSER-EVIDENCE/`.

## Passed (observed)

| Feature | How tested | Result |
|---|---|---|
| Admin portal shell + navigation (4016 built) | Browser, fresh admin session | PASS — `/users` text 1,895 chars, 0 failed requests; sidebar groups render (Console, Overview, Content & Universes, Finance, Community, Platform) |
| Admin users directory UI | Browser | PASS — search input "Search users...", checkboxes render |
| Admin overview redirect | Browser | `/overview` loaded and settled at `/` with content (1,528 chars) |
| Admin APIs via 4016 (feature-flags, audit, universes flags) | API with fresh cookie | PASS — all 200 |
| Web register page render | Browser | PASS — "Create Your Azeebo+ Account", 4 inputs, 2 buttons |
| Anonymous protected-route redirects | Browser, 16 routes | PASS for 13 (see Auth results) |
| Gateway auth (valid / wrong password) | API | PASS (200 / 401) when system idle |
| Public content APIs (earlier probes) | API | PASS — `/api/v1/public/settings`, `/content/home`, `/content/categories` returned 200; universe lists returned empty arrays (empty DB, not an error) |

## Failed (observed)

| Feature | Result |
|---|---|
| Creator portal pages on 4014 (overview, upload, earnings) | FAIL — JSON 404 "Cannot GET ..." (QB-002) |
| Creator portal APIs on 4014 (`/api/v1/creator/*`) | FAIL — 404; correct path `/v1/creator/*` gives 401 (QB-003) |
| Creator portal on Vite 5174 with valid session | FAIL — empty body; `flags` and `auth/me` 401 (QB-006) |
| Admin panel with stale session | FAIL — blank body on all routes; 85 × 401, no login redirect (QB-007) |
| UI login (web/gateway) under load | FAIL — 502/503 timeout (QB-001) |
| `/subscription` access control | FAIL — reachable anonymously (QB-005) |

## Blocked — not verified (do not treat as passed)

| Feature | Reason |
|---|---|
| Search + filters (web) | Scripted (`webpart.cjs`); web server timed out before interaction |
| Browse, wallet, settings, library, notifications, profile pages (authed web) | Same timeout block (QB-004) |
| Content playback (movies, reality, comedy, sports, vertical) | Pages timed out; universe DBs are empty, so playback content may not exist to play |
| Creator upload form inspection + submit | Portal 404 (QB-002) / Vite 401 (QB-006) |
| Earnings / payouts / subscribers / monetization pages | Creator portal broken (QB-002) |
| Admin CRUD (users, content, flags create/update/delete) | Mutations were out of scope for a non-destructive audit except read/display; delete is forbidden |
| Subscription purchase / checkout / payment | No sandbox payment credentials; real transactions forbidden |
| Wallet add-funds / withdraw | Same payment block |
| Voting, live chat, watch-party | Pages timed out; realtime needs live counterparts |
| Notifications delivery | Sending real notifications forbidden; page render blocked |
| Email verification, OTP, password reset completion | No mailbox/OTP available; pages timed out |
| Logout flow | Scripted; blocked by web timeouts |
| Responsive layout (1440 / 768 / 390) | Browser killed under load before captures; no overflow verdict claimed |
| Mobile / TV apps | Expo apps, not browser-testable |
| Accessibility audit (proper) | Only basic signals captured (headings, inputs, buttons); no axe run completed |

## Console / network summary

- Admin (fresh session): clean — 0 failed requests on `/users`.
- Admin (stale session): 83 failed requests, all 401, concentrated on feature-flag and audit bootstrap calls.
- Creator built (4014): 404 JSON for page loads and for `/api/v1/creator/flags` + `/api/v1/auth/me`.
- Creator Vite (5174): three 401s per page (`creator/flags`, `auth/me` ×2) with an empty rendered body.
- Web: repeated 60 s navigation timeouts; server log shows one route compile at 132 s and one process kill.

## Empty-data note

Most universe databases hold no rows (reality, comedy, movies, lifestyle, vertical lists return empty). Empty states were therefore expected on content pages; because the web pages timed out, even the empty states were not visually confirmed.
