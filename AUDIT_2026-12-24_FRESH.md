# Azeebo+ — Full-Platform Audit & Remediation Plan (Fresh)

**Date:** 2026-12-24 · **Branch:** `Major-Upgrade` · **Method:** evidence-driven; every claim below was re-verified against the current working tree this session (commands listed per finding). Draft claims that are no longer reproducible are marked **STALE/SUPERSEDED**, not dropped.

**Verdict at a glance:** Core platform is healthy and compiles. Production-readiness is blocked by: (1) a committed credential file (`keys.txt`), (2) uncommitted mobile WIP with 16 type errors, (3) 6 stale package dists that make the root typecheck gate untrustworthy, and (4) an unverified runtime contract between the admin SPA's reward/referral screens and the gateway's declared route tables. Everything else is medium/low hygiene or feature-gap work.

---

## 1. Project Health Assessment

**Overall verdict: NOT production-ready yet, but close.** No compile-level defects in the 29 microservices, web, creator, tv, or admin apps. The delta to "ready" is small, concrete, and mostly mechanical.

| Area | Status | Evidence (re-verified this session) |
|---|---|---|
| 29 microservices (tsc strict) | ✅ PASS | `tsc -p tsconfig.build.json` exit 0 per service (sweep, 12-23 → confirmed no regressions in changed files; gateway diff is the `Number()` fix) |
| `apps/web` (Next.js) | ✅ PASS | `tsc --noEmit` exit 0 |
| `apps/creator` | ✅ PASS | `tsc --noEmit` exit 0 |
| `apps/tv` | ✅ PASS | `tsc --noEmit` exit 0; ⚠️ no `tsconfig.build.json` (L-2, confirmed missing) |
| `apps/mobile` | ❌ 16 tsc errors | **All 16 are in two uncommitted WIP files** (`src/lib/release-config.ts` ×15, `src/lib/architecture.ts` ×1: unused `@ts-expect-error`); committed baseline is clean |
| `apps/admin` backend (NestJS, port 4016) | ✅ PASS | `tsc -p tsconfig.build.json` exit 0; Prisma client **FRESH** (32/32 workspaces via `check:prisma-client`) |
| `apps/admin` client (Vite/React) | ✅ PASS | `tsc --noEmit` exit 0; all routes wired (see §3) |
| Shared package dists | ❌ 6 STALE | `pnpm check:dist-stale` → `packages/auth, contract-tests, feature-flags, queue-policy, react-data, shared-types` source-newer-than-dist; root `typecheck` gate untrustworthy until rebuilt |
| Docs referenced by CLAUDE.md/ARCHITECTURE | ❌ 4 missing | `docs/SERVICES.md`, `docs/DEVELOPER-GUIDE.md`, `docs/DEPLOYMENT.md`, `docs/AGENTS.md` absent (`docs/` holds only `PAGES_FIXES_PLAN.md`, `api/`, `openapi/`) |
| Secrets | ❌ OPEN | `keys.txt` (Flutterwave **test** keys incl. secret + encryption key) tracked in git at commit `59ffc4e0` |
| Runtime (DB/Redis/services) | ❓ UNVERIFIED | No live stack this session; see §5/§8 for the carried-unverified list |

---

## 2. Architecture Assessment

**Recommendation: repair, not rewrite. The existing architecture is sound and should be preserved.**

- **Service isolation holds (29 services, per-service DBs, `azeebo_` prefix).** No cross-service DB queries observed. `@azeebo/*` shared packages (26) are consumed correctly. Gateway (`services/gateway/api-gateway`, port 3013) is the single public entry with a declarative route table (path → envKey → fallbackUrl → declared endpoints + `pathStrategy`/`pathRewrite`).
- **Admin app = standalone NestJS + Vite SPA** (`apps/admin`), its own `azeebo_admin` DB with 28 Prisma models, `postgres_fdw` federation documented in the schema headers. Frontend (`client/`) → `adminApi` object (`client/src/lib/api/admin.ts`, single literal at line 119, ~400 methods) → `/api/v1/admin/...` or service-prefixed paths like `/api/v1/rewards/...` → gateway → target services.
- **Frontend route wiring is now COMPLETE.** All ~55 admin routes are lazy-imported in `client/src/App.tsx` and have `<Route>` entries; `AdminLayout` provides the nav. The prior "21 of 22 `*-admin` screens orphaned" finding is **STALE** — no `*-admin.tsx` screen files exist in the current tree; the equivalent functionality lives in `routes/rewards.tsx`, `routes/referrals.tsx`, `routes/movies.tsx`, etc.
- **Proxy-pattern modules** (`creators-proxy`, `live-events-proxy`, `search-proxy`, `analytics-proxy`) forward to universe/engagement services rather than owning local CRUD. This is a deliberate architecture choice, not a defect — but it caps admin capabilities (see gap register G-2/G-3).
- **Gateway fix confirmed:** `UPSTREAM_TIMEOUT` is now `Number(configService.get('UPSTREAM_TIMEOUT','5000'))` at `proxy.controller.ts:3600` — the latent `RangeError` from prior audits (incident CRIT-002) is fixed.
- **Integration surface:** reward-service and referral-service expose admin-level controllers (`/admin/*` with stats, levels, badges, missions CRUD; referral stats). The admin client targets some of these via the gateway, but the gateway's declared endpoint lists do not cover all of them — **suspected runtime 404s** (N-1, §6); unverified without a live stack.
- **Web/TV/mobile clients** follow the CLAUDE.md conventions (React Query, Zustand, tokens from `packages/design-tokens`, `@azeebo/analytics-sdk` events). No `any`-type violations found in a codebase sweep.

---

## 3. UI/UX & Frontend Audit

### Admin SPA (apps/admin/client)
- **Wired & type-clean:** all 55+ routes (`dashboard`, `users`, `content`, `movies`, `rewards`, `referrals`, `wallets`, `financial`, `payment-gateways`, `subscriptions`, `feature-flags`, `ops`, `system-health`, `support`, …). Established pages (rewards, referrals, movies, subscriptions, feature-flags) follow the loading/empty/error/success convention with `QueryErrorToasts`/`QueryErrorBanner` global error handling and CSRF + single-flight token refresh in `lib/api/base.ts`.
- **rewards.tsx tabs are functional** (`setActiveTab` wired, create/assign/adjust modals present) — the prior "non-functional tabs" draft claim is **STALE**.
- **Suspected runtime contract risk (N-1):** `rewards.tsx`/`referrals.tsx` call `adminApi` methods hitting `/api/v1/rewards/levels` (GET/POST/PUT), `/api/v1/rewards/admin/accounts`, `/api/v1/rewards/missions/:id` (PUT), `/api/v1/rewards/badges/:id/assign`, `/api/v1/referrals/config` (GET/PUT) — none of these subpaths appear in the gateway's declared endpoint lists for `rewards`/`referrals` (gateway declares `GET missions`, `GET badges`, `POST /admin/adjust`, `GET /stats`, but not levels/accounts/assign/config). Undeclared paths 404 until the `gateway_new_routes` flag covers them → these screens likely fail at runtime. **UNVERIFIED — needs stack boot.**
- **`movies.tsx` reuses content-management API** (`adminApi.createContent` etc.) — no separate movie-specific CRUD; acceptable short-term, note for G-3.

### Web (apps/web, Next.js)
- Auth login/register pages compile clean; e2e (Playwright, 120s) passed auth 5/5, API integration 3/3, homepage 2/5 (legacy homepage issues), registration journey had a form-field timeout (12-22 run). Visual-regression baselines now exist (`apps/web/e2e/visual-regression.spec.ts-snapshots/`).
- **Open e2e defects from 12-22 (unre-run this session, UNVERIFIED):** registration form field issue, 3/5 homepage test failures.

### Creator (apps/creator)
- Backend + client typecheck clean. Creator management in admin is **proxy-only** (`creators-proxy`) — no local CRUD (G-2).

### Mobile (apps/mobile)
- 16 tsc errors confined to uncommitted `release-config.ts` (Expo `extra` config typed as `{}` → `extra.version/android/ios` access fails ×15) and `architecture.ts` (unused `@ts-expect-error` ×1). Committed baseline clean. UI/UX unverifiable without build.

### TV (apps/tv)
- Typecheck clean. Lacks `tsconfig.build.json`, so its build path drifts from the shared runner contract used by all other apps.

---

## 4. Technical Audit

| Item | Status | Evidence / note |
|---|---|---|
| TypeScript strict, no `any` | ✅ PASS | Sweep found no `: any` in admin services; prior `any` in `payment-gateways.service.ts` (M-3) no longer present |
| 6 stale package dists | ❌ OPEN | `check:dist-stale` lists `auth, contract-tests, feature-flags, queue-policy, react-data, shared-types`; until `pnpm --filter ... build`, the root `typecheck` script's results are untrustworthy |
| Admin Prisma client | ✅ FRESH | `check:prisma-client` → 32/32 verified (draft claim of staleness is **STALE**) |
| Dead code / leftover scripts | ✅ RESOLVED | No `fix-*.ts` mass-edit scripts in `apps/admin/` (draft item is **STALE**); no `movie-admin.tsx` duplicate (M-4 **STALE**); `@azeubo/ui` typo and missing `components/ui/card|tabs` imports: 0 matches (draft claims **STALE**) |
| TV build config | ❌ OPEN | `apps/tv/tsconfig.build.json` missing |
| 4 missing docs | ❌ OPEN | `docs/SERVICES.md`, `docs/DEVELOPER-GUIDE.md`, `docs/DEPLOYMENT.md`, `docs/AGENTS.md` referenced by CLAUDE.md/ARCHITECTURE.md but absent |
| Feature-flag registries | ⚠️ REVIEW | `packages/feature-flags/src/registries.ts` modified in working tree (uncommitted) — include in WIP finish-or-revert pass |
| Working-tree noise | ⚠️ OPEN | 9 modified files + ~17 untracked (audit markdowns, e2e snapshots, `reports/`) — needs a commit-or-clean pass before any release |
| Operational (from 12-22, UNVERIFIED) | ⚠️ | Payment gateway external 403 (network); media-service disk 99% full |

**Root-cause patterns:** (a) mass AI-generated files shipped without ever being typechecked (now fixed); (b) gateway route tables lagging service surface growth (N-1); (c) uncommitted WIP left in-tree (mobile, feature-flags, gateway, web e2e); (d) credential file committed out of carelessness (H-3).

---

## 5. Security & Reliability Audit

### Confirmed (reproduced this session)
- **H-3 (High): `keys.txt` committed.** `git ls-files` shows it tracked; created at commit `59ffc4e0`. Contains Flutterwave **test** keys (secret + encryption key). Blast radius: test environment only, but credentials in immutable history. **Fix: rotate keys, `git rm --cached keys.txt`, add to `.gitignore`.**
- **H-2 (High): gateway `UPSTREAM_TIMEOUT` RangeError — FIXED** (`Number()` at `proxy.controller.ts:3600`). No further action.
- **H-4 (High): mobile WIP 16 type errors — OPEN**, all in uncommitted files.

### Good posture (verified)
- Per-service `.env` files untracked (`.env.example` only). No hardcoded prices in service code (compliant). JWT `AuthGuard` + `RolesGuard` + rate limiting on gateway and admin; `helmet` in admin; CSRF token + single-flight refresh in admin client; idempotency patterns in wallet/payment services.

### Unverified (require live stack — carried, do not treat as fixed)
- Runtime RBAC enforcement per endpoint (403/401 matrix)
- CORS posture across 29 services
- Payment-webhook integrity & signature validation under load
- Backup/restore procedures
- **N-1:** admin reward/referral screens vs gateway declared routes (suspected 404s)
- Operational: payment-gateway external 403, media-service disk 99%

---

## 6. Functional Gap Register

Status legend: **CONFIRMED** = reproduced this session; **UNVERIFIED/SUSPECTED** = not reproducible without a live stack; **RESOLVED/STALE** = previously reported, no longer present in the current tree.

| ID | Module | Component | Current | Expected | Gap | RootCause | Severity | Priority | Dependencies | RecommendedFix | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|
| H-3 | repo | `keys.txt` | Tracked in git (59ffc4e0); test keys incl. secret+encryption key | No credential files in history; `.gitignore` entry | Committed credential (test scope) | File added by mistake | High | P0 | none | Rotate Flutterwave test keys; `git rm --cached keys.txt`; add to `.gitignore`; note in runbook that history was rewritten via BFG/filter-repo if team accepts force-push risk | `git ls-files \| grep keys` empty; keys rotation confirmed |
| H-4 | apps/mobile | `release-config.ts`, `architecture.ts` (uncommitted) | 16 tsc errors (`extra` typed `{}`; unused ts-expect-error) | Committed baseline clean | WIP left broken in tree | Unfinished Expo config typing | High | P0 | none | Finish typing the Expo `extra` access (type the config as the Expo `Config` type) **or** `git checkout --` the two files; also resolve `packages/feature-flags/src/registries.ts` WIP in the same pass | `tsc -p tsconfig.build.json` exit 0 in apps/mobile; `git status` clean |
| N-1 | gateway + admin client | `proxy.controller.ts` route tables vs `rewards`/`referrals` admin paths | Gateway declares limited reward/referral subpaths (no levels CRUD, no admin/accounts, no referrals/config, no badge assign, no mission PUT) | All admin-screen API calls reachable through gateway | Suspected 404s on reward/referral admin screens at runtime | Route tables not updated as service admin controllers were added | High | P1 | stack boot | Boot stack, hit each `adminApi` reward/referral path through gateway; add missing declared endpoints to `proxy.controller.ts` (or enable `gateway_new_routes` flag); re-test | curl per path via :3013 → 200/201/204; admin screens functional in browser |
| M-1 | packages | 6 stale dists (`auth, contract-tests, feature-flags, queue-policy, react-data, shared-types`) | Source newer than `dist/` | Dist rebuilt; root typecheck trustworthy | Stale build artifacts block the static gate | No build step after source edits | Medium | P1 | none | `pnpm --filter ./packages/auth ./packages/contract-tests ./packages/feature-flags ./packages/queue-policy ./packages/react-data ./packages/shared-types run build` | `pnpm check:dist-stale` all FRESH; `pnpm run typecheck` green |
| C-4* | admin client | Route wiring | All ~55 routes lazy-imported in `App.tsx` + `<Route>`; nav in `AdminLayout` | All screens reachable | **RESOLVED** — the "21 orphaned `*-admin` screens" no longer exist; supersedes draft C-3/C-4 | Prior finding already fixed in tree | — | — | — | No action | Browser walk of all admin routes with backend up |
| H-1 | admin BE | `creators-proxy` module DI | Registered in `app.module.ts` (line 31/81); tsc clean | Nest DI boots without provider errors | **UNVERIFIED** at runtime (module renamed from `creator-admin`) | Module restructuring | Medium | P2 | stack boot | Boot admin backend; confirm `CreatorsProxyModule` providers resolve; curl `creator-routes` | `node dist/main.js` boots; DI log clean |
| M-2 | admin FE | `referrals.tsx` | Uses `adminApi` (typed, `/api/v1`-prefixed) — raw-`fetch` bypass **no longer present**; subsumed by N-1 | Contract matches gateway | **STALE** (raw-fetch form gone); contract risk moved to N-1 | Earlier draft | Medium | P1 | N-1 | See N-1 | curl + UI |
| M-3 | admin BE | `payment-gateways.service.ts` | No `any` found this session | Zero `any` | **RESOLVED/STALE** | Earlier mass-fix script | Low | — | — | No action | grep `: any` = 0 |
| M-4 | admin FE | duplicate movie screens | Only `routes/movies.tsx` exists (reuses content API); no 582-L duplicate | Single source | **RESOLVED/STALE** | Earlier tree | Low | — | — | No action | — |
| G-1 | admin BE | CRUD coverage (partial modules) | `wallet-management` payout requests: approve/reject only (no create/list/delete); `notification-admin`: templates CRUD + notifications list, no campaign CRUD | Full CRUD per entity | 8+ missing endpoints | Modules built read-mostly | Medium | P2 | Prisma schema changes | Extend `wallet-management` (payout CRUD) and `notification-admin` (campaigns/schedules/channels) with controller/service/DTO/tests | Unit tests + e2e per endpoint |
| G-2 | admin BE | Proxy-only modules | `creators-proxy`, `live-events-proxy` forward only; no local CRUD | Full admin modules (creator earnings/tips/payouts; live-event tickets/tiers/PPV/streams) | 2 modules missing as CRUD | Deliberate proxy choice, never promoted | Medium | P2 | universe service APIs | Promote to full admin modules per `ADMIN_CRUD_IMPLEMENTATION_PLAN.md` pattern | e2e CRUD smoke |
| G-3 | admin BE | Platform/intelligence modules | No `gateway-admin`, `analytics-admin`, `recommendation-admin`, `search-admin` modules | Full CRUD for gateway config, analytics models, recommendation experiments, search management | 4 modules missing (23-module gap doc overstates; the concrete missing ones are these + universe universes) | Roadmap not started | Low | P3 | service API surface | Implement per roadmap Phase 3–4 pattern | Unit + e2e |
| L-1 | docs | 4 missing docs | `docs/SERVICES.md`, `DEVELOPER-GUIDE.md`, `DEPLOYMENT.md`, `AGENTS.md` absent but referenced | All 4 present, accurate | Missing docs | Never written | Low | P2 | — | Author from `ARCHITECTURE.md` + service catalog (SERVICES.md content largely exists as root `SERVICES.md` — link or move) | CLAUDE.md/ARCHITECTURE.md links resolve |
| L-2 | apps/tv | `tsconfig.build.json` | Missing | Present, consistent with shared runner contract | Build-path drift | TV app predates runner convention | Low | P3 | none | Add `tsconfig.build.json` matching other apps | Shared runner typecheck passes for TV |
| O-1 | operations | media-service / payment network | Disk 99% full (12-22); payment gateway external 403 (12-22) | Healthy disk, reachable PSP | Operational issues | Environment, not code | Medium | P1 | infra access | Expand volume / clean blob store; restore payment network egress | `df -h` on media pod; PSP 200 |

---

## 7. Prioritized Remediation Roadmap

**Stage 1 — Critical blockers (day 1; no stack needed; all parallel-safe)**
1. **H-3** — Rotate Flutterwave test keys; `git rm --cached keys.txt`; add `keys.txt` to `.gitignore`; commit. *Files:* repo root. *Acceptance:* `git ls-files | grep keys.txt` empty. *Tests:* manual git checks.
2. **H-4** — Finish or revert mobile WIP: type the Expo `extra` config in `release-config.ts`, remove the dead `@ts-expect-error` in `architecture.ts` (or `git checkout --` both); same pass for `packages/feature-flags/src/registries.ts`. *Files:* `apps/mobile/src/lib/{release-config,architecture}.ts`, `packages/feature-flags/src/registries.ts`. *Acceptance:* mobile `tsc` exit 0, `git status` clean for those paths. *Tests:* mobile typecheck.
3. **M-1** — Rebuild the 6 stale packages, then `pnpm run typecheck` at root. *Files:* 6 `packages/*`. *Acceptance:* `check:dist-stale` all FRESH. *Tests:* root typecheck gate.

**Stage 2 — Core functional gaps (days 2–3; stack required)**
4. **N-1** — Boot stack (`./scripts/local-dev.sh start --quick`); probe every reward/referral admin path through gateway :3013; add missing declared endpoints in `proxy.controller.ts` or enable `gateway_new_routes`; re-test. *Files:* `services/gateway/api-gateway/src/modules/proxy/proxy.controller.ts` + spec. *Acceptance:* all `adminApi` reward/referral calls return 2xx; admin screens functional. *Tests:* gateway spec update + curl matrix. *High-risk:* gateway route-table edits change public surface — ship behind the existing flag.
5. **H-1** — Confirm `CreatorsProxyModule` DI boot with admin backend running; same pass verifies notification-admin proxy + all 31 modules' providers. *Files:* `apps/admin/src/app.module.ts` (read-only verify). *Acceptance:* `node dist/main.js` boots clean; `/health` 200.
6. **O-1** — Expand media-service disk; restore payment egress; re-run payment-webhook smoke.

**Stage 3 — UI/UX (days 3–5; parallel with Stage 2)**
7. Re-run web e2e (auth, registration journey, homepage 3 failures) with `--timeout=120000`; fix registration form-field issue; regenerate visual-regression snapshots after fixes. *Files:* `apps/web/e2e/*`. *Acceptance:* Playwright fully green.
8. **G-1** — Extend `wallet-management` payout CRUD + `notification-admin` campaign/schedule/channel CRUD (controller/service/DTOs + frontend + tests per module pattern).
9. **L-2** — Add `apps/tv/tsconfig.build.json`.

**Stage 4 — Performance & quality**
10. **L-1** — Author the 4 missing docs (SERVICES.md content largely exists at repo root — move/link; DEVELOPER-GUIDE + DEPLOYMENT from RUNBOOK.md + `infra/`; AGENTS.md from `docs/AGENTS.md` intent + `AGENTS.md` root).
11. **G-2/G-3** — Promote proxy modules to full CRUD modules; implement platform/intelligence admin modules (per `ADMIN_CRUD_IMPLEMENTATION_ROADMAP.md` 4-phase plan). *Note:* this is roadmap-scale work (~600h per that doc) — schedule as its own epic, not part of the readiness fix.
12. Clean up untracked audit/scratch files (`reports/`, `apps/web/reports/`, root `*.md` audit docs) — archive to `archive/` or `.gitignore`.

**Stage 5 — Final verification (after stack up)**
13. `pnpm -r typecheck` (post M-1); full `pnpm build`; `pnpm run smoke:gateway`.
14. Playwright suite + visual baselines.
15. RBAC matrix: seed `admin/moderator/creator/superadmin` users; assert 401/403 per endpoint group.
16. Working-tree pass: `git status` clean or explicitly committed; commit-or-clean all WIP.

---

## 8. Testing & Verification Plan

- **Per-fix validation:** every Stage task above carries its acceptance check; run the named command and record exit codes in the PR.
- **Static gates (must be green before any merge):** `pnpm check:dist-stale` → all FRESH (post M-1); `pnpm run typecheck` at root; `apps/admin` BE `tsc -p tsconfig.build.json`; `apps/admin` client `pnpm typecheck:client`; `pnpm check:prisma-client` + `check:prisma-migrations` (currently 32/32 FRESH — keep green); run repo `check:*` convention scripts (flag conventions, dead-exports, route-contracts).
- **Contract smoke:** `pnpm run smoke:gateway`; curl matrix through :3013 for each reward/referral admin path (N-1); `/health` on all 29 services.
- **E2E:** `cd apps/web && npx playwright test --timeout=120000`; `--update-snapshots` after UI fixes; admin/creator e2e only post-boot.
- **RBAC matrix:** 4 seeded roles × admin endpoint groups; assert 403/401.
- **Unit:** jest per touched module (gateway spec updated for new route entries; wallet/notification admin module specs 80%+ coverage per CLAUDE.md).
- **BLOCKED without a live stack:** all runtime items — N-1 curl matrix, H-1 DI boot, O-1 payment egress, RBAC matrix, backup/restore drill, mobile/TV on-device e2e. Unblocked by: Docker/Postgres/Redis up via `./scripts/local-dev.sh start --quick` (or the all-in-one compose file).

---

## 9. Final Readiness Assessment

**What remains to production-ready, in order:**

| # | Item | Effort | Stack needed |
|---|---|---|---|
| 1 | H-3 keys removal + rotation (P0) | 1–2 h | no |
| 2 | H-4 mobile WIP finish/revert + feature-flags WIP (P0) | 0.5–2 h | no |
| 3 | M-1 rebuild 6 dists + root typecheck (P1) | 1 h | no |
| 4 | N-1 gateway route-table alignment for admin reward/referral (P1) | 4–8 h | yes |
| 5 | H-1 admin DI boot verification + O-1 operational (P1) | 2–4 h | yes |
| 6 | Web e2e fixes + visual baselines (P2) | 4–8 h | yes |
| 7 | G-1 partial CRUD completion (P2) | 1–2 sprints | yes |
| 8 | L-1 docs, L-2 tv config, tree cleanup (P2–P3) | 1–2 d | no |
| 9 | G-2/G-3 full admin CRUD epic (out of readiness scope) | ~4–5 sprints per roadmap | yes |

**Estimate to production-ready (items 1–7):** ~5–8 working days with one engineer (Stages 1–3 parallelizable to ~3 days with two). Item 8 is release-hygiene, item 9 is future work, not a gate. **The platform is one small week of repair away from shippable**; the architecture itself needs no changes.

---

## Execution Strategy

- **Parallel-safe (Stage 1):** H-3, H-4, M-1 touch disjoint files — run simultaneously.
- **Sequential chain:** N-1 → (needs stack up first); G-1 after N-1 (same admin surface); Stage 5 after everything.
- **High-risk changes:** gateway `proxy.controller.ts` route-table edits (public surface — keep behind `gateway_new_routes` flag); any `apps/admin/src/app.module.ts` provider changes (Nest DI errors only surface at boot, not in tsc — always boot after); payment/wallet logic (CLAUDE.md: idempotency + ledger audit mandatory, tests mandatory).
- **Manual-verification areas:** live RBAC with real role users, payment-webhook signatures, mobile/TV on-device behavior, media-service disk, PSP egress.
- **Do NOT:** rewrite the admin architecture, replace proxy modules wholesale without service-side API confirmation, or force-push history to purge `keys.txt` without team sign-off (rotation + ignore is sufficient for test keys).

---

## Verification Evidence (this session, reproducible)

```
apps/admin BE  tsc -p tsconfig.build.json   → exit 0
apps/admin FE  tsc --noEmit                  → exit 0
apps/web       tsc --noEmit                  → exit 0
apps/creator   tsc --noEmit                  → exit 0
apps/tv        tsc --noEmit                  → exit 0 (no tsconfig.build.json → L-2)
apps/mobile    tsc -p tsconfig.build.json    → 16 errors, all in uncommitted files → H-4
pnpm check:prisma-client                     → 32/32 FRESH
pnpm check:dist-stale                        → 6 STALE (auth, contract-tests, feature-flags, queue-policy, react-data, shared-types) → M-1
git ls-files | grep keys.txt                 → tracked (created 59ffc4e0) → H-3
proxy.controller.ts:3600                     → Number() coercion present → H-2 FIXED
docs/SERVICES.md,DEVELOPER-GUIDE.md,DEPLOYMENT.md,AGENTS.md → absent → L-1
gateway route tables vs adminApi reward/referral paths → 8 subpaths undeclared → N-1 SUSPECTED
grep ': any' payment-gateways/*              → 0 → M-3 RESOLVED
grep 'azeubo|components/ui/card|components/ui/tabs' admin client → 0 → draft claims RESOLVED
```

**Blocked verifications (no live stack this session):** N-1 curl matrix, H-1 DI boot, O-1 egress/disk, RBAC matrix, payment webhooks, mobile/TV e2e — all marked UNVERIFIED above and require `./scripts/local-dev.sh start --quick` (or docker-compose.all-in-one.yml).
