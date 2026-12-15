# Azeebo+ — Environment Health Report

**Date:** 2026-12-15  
**Method:** Host inspection, port checks, health endpoints, process/log inspection. Read-only. No services were restarted, no env files or configurations were changed.

## 1. Host conditions during the audit

| Item | Observed |
|---|---|
| OS | macOS (Darwin), user `deprof`, workspace `/Users/deprof/www/azeebo+` |
| Load average | 54 – 136 during the audit (three GUI apps and many background processes active) |
| Disk `/System/Volumes/Data` | 460 GiB total, 412 GiB used, 13 GiB free, **97% capacity** |
| Memory | Low free pages (vm_stat free ≈ 3,991 pages @ 16 KiB at first check) |
| Node / pnpm | Node v26.7.0; pnpm available |
| PostgreSQL | `localhost:5432` accepting; databases present |
| PgBouncer | `127.0.0.1:6432` accepting; services use it |
| Redis | `localhost:6379` → PONG |

High load and 97% disk are the root of several failures below (slow responses, media-service 503). These are environment facts, not app code defects.

## 2. Process and port inventory

### Backend services (all listening)

- Ports 3000–3028 all have listeners (29 services + gateway 3013).
- Health sweep (API audit): 27/28 microservices `200`, gateway `200`, **media-service `3019` = `503`**.
- During the first manual sweep under peak load, wallet (3002), lifestyle (3016), and support (3028) timed out at 8 s. The later API-audit sweep returned 200 for all three. Response times ranged 15 ms – 7.5 s under load.

### Admin and creator backends

| Service | Port | Status |
|---|---:|---|
| Admin backend (built SPA + API) | 4016 | Up; `/` 200 (~0.9 s); `/users` with HTML Accept 200 |
| Creator backend (built SPA + API) | 4014 | Up; `/` 200 (~0.6 s); `/overview` with HTML Accept 200 |

### Frontend dev servers

| App | Expected port(s) | Observed |
|---|---|---|
| Web (Next.js dev) | 4000 | Listener up but **broken**: `GET /` returns HTTP `500` after ~45 s; `/auth/login` timed out at 90 s. Log `/tmp/azeebo-web-dev.log`: `Error: ENOENT: no such file or directory, open '.../apps/web/.next/routes-manifest.json'`. `/auth/login` compiled in 217.6 s (2,434 modules). |
| Admin Vite | documented 5173 | **Port 5173 is down.** Vite process PID 34666 is listening on **5175** (`[::1]:5175`). Log `.logs/frontend-admin-client.log`: "Port 5173 is in use, trying another one... Port 5174 is in use, trying another one... Local: http://localhost:5175/". |
| Creator Vite | documented 5174 | **Port 5174 is down.** Vite process PID 34860 is listening on **5176** (`[::1]:5176`). Log: "... Local: http://localhost:5176/". |
| Mobile (Expo) | 8081 | Not running |
| TV (Expo) | 8082 | Not running |

**Findings:**
- Playwright configs (`apps/admin/client/playwright.config.ts`, `apps/creator/client/playwright.config.ts`) and `RUNBOOK.md` target 5173/5174. Current Vite instances are on 5175/5176, so `pnpm test:e2e` (which also runs its own webServer) cannot reuse these.
- The web dev server is unusable until `.next` is regenerated/restarted by the owner; it is not a code change in this audit.

## 3. Documentation and configuration

Referenced docs that do not exist in the repository:
- `docs/SERVICES.md` — referenced by `README.md`, `CLAUDE.md`, `ARCHITECTURE.md` — **missing**
- `docs/DEVELOPER-GUIDE.md` — referenced by README/CLAUDE/ARCHITECTURE — **missing**
- `docs/DEPLOYMENT.md` — referenced by ARCHITECTURE and by the root test `scripts/__tests__/verify-deployed-image-tag.test.mjs` — **missing** (that test fails on ENOENT)
- `docs/AGENTS.md` — referenced by ARCHITECTURE — **missing** (root `AGENTS.md` exists)

`README.md` says "29 services + 5 frontends" and "26 shared packages" while workspace package count is larger (29 service packages + 5 app packages + 25 package manifests incl. `eslint-rules`/`monitoring`). Minor documentation drift.

`start-all.sh` was inspected, not executed. It runs a secret-consistency preflight across service `.env` files and sets frontend ports 4100/4104 for admin/creator Vite (previous audit finding QB-010); the current Vite configs use 5173/5174. Running it was avoided because it would stop/restart the running stack.

## 4. Service-level infrastructure issues

| Area | Finding |
|---|---|
| Media | `GET :3019/v1/health` → `503`. Disk threshold. Host data volume 97% full (13 GiB free). |
| Payment | `GET :3003/v1/health` → `200` but `status: "degraded"`; DB healthy, external payment gateways unhealthy (network access to Paystack/Flutterwave not available). |
| Search | Health reports `search.enabled: false`; `pgTrgm: available`, `indexes: present`. |
| Admin ops | `GET :4016/api/v1/admin/ops/status` → `overall: "down"`: federation `ok:false` ("no foreign tables (mirror mode?)"); freshness job failing (`ALERT: mirror seed failed and admin DB is not federated — still failing after 24h`); audit retention job failing (`ERROR: purge failed on audit_logs`); pool audit ok (`pgbouncer 45/200`). |
| Creator migration | `azeebo_creator` has 1 failed/unfinished Prisma migration (`20261208100000_creator_schema_fix`). `issues.txt` shows the same failure during all-in-one startup (P3018, code 42601). |
| Creator → user-service | Creator portal `/api/v1/creator/dashboard` and `/subscribers` return `503 user-service unavailable` even though user-service `/v1/health` is 200. Code calls `http://localhost:3001/users/<id>/followers` (no `/v1`), which returns 404. |
| Gateway unknown route | Anonymous unknown route returns 401 (auth before routing) instead of 404. |
| Web dev server | `.next/routes-manifest.json` missing → every route 500s. Process has been running ~2 h; `.next` directory is corrupt or was removed while running. |

## 5. Runtime state notes

- Logs for the currently running web dev server go to `/tmp/azeebo-web-dev.log`; the repo `.logs/frontend-web.log` is stale (last write 12:14).
- Admin/creator built portals serve SPA deep links only when the request has `Accept: text/html` (browser navigation). Plain `curl` without Accept gets JSON 404 — expected for the implemented middleware, not a browser defect.
- Creator portal code now contains the SPA fallback and `/api` strip fixes (comments reference QB-002/QB-003); the running process reflects them for `/api` and HTML deep links.
- Vite dev servers for admin/creator were started twice; the second instances bound 5175/5176. Both first and second processes are still alive according to `ps`, but only 5175/5176 are listening.
- No env vars, database schemas, configs, or source files were modified during this audit. QA scripts and reports are isolated under `reports/qa/azeebo-plus/`.

## 6. Blockers for testing

1. Web UI cannot be tested until the Next.js dev server is fixed/restarted (500 on `/`, timeout on compiled routes).
2. Expo mobile/TV apps are not running (ports 8081/8082 down); they are not browser apps.
3. Media uploads are blocked by media-service 503 and 97% disk.
4. External payment/email/SMS flows are blocked by no external network access and no sandbox credentials/mailbox.
5. High host load makes timing-sensitive results (latency, browser tests) unstable; every timed-out route was re-tested where possible.
