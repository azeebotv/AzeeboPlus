# Azeebo+ — Full-Platform Audit & Remediation Plan

**Date:** 2026-12-23 · **Branch:** `Major-Upgrade` · **Method:** evidence-driven (every finding below is tied to a reproducible command; nothing is assumed)

> This report is the consolidated deliverable of a 9-phase audit. It supersedes and corrects the stale claims in `FINAL_AUDIT_REPORT.md` / `PLATFORM_AUDIT_COMPLETE.md` (both dated 2026-12-22 and based on a live-stack snapshot I could not reproduce). Where a claim cannot be verified in this environment it is explicitly marked **UNVERIFIED**.

---

## 0. How to read this report / TL;DR

The codebase is **not uniformly broken** — the two populations are in very different states:

- **The 29 microservices + web + creator + tv apps are clean.** All 29 services pass `tsc` strict; web/creator/tv pass typecheck. This is the healthy core.
- **The admin dashboard (`apps/admin`) is a large, uncommitted, in-progress layer that is currently non-buildable and has significant dead/unfinished UI.** It is the source of nearly every functional gap.
- **One latent production bug** exists in the gateway (`UPSTREAM_TIMEOUT` type coercion) that matches a real recorded crash.

The admin work is split into three tranches by *maturity*: (a) **established wired screens** (rewards, referrals, movies, subscriptions, feature-flags, etc. — registered in `App.tsx`, compiling, calling `adminApi`), (b) **new untracked `*-admin` screens** (22 files — mostly broken/unwired), and (c) **backend modules** (mostly compiling, but one DI defect).

**Top 5 things to fix, in order** (full roadmap in §7):
1. Admin backend: 90 syntax errors in 6 DTO files (`!:` misused inside object types & interfaces) — blocks the whole app from booting.
2. Admin client: 10 syntax errors in 6 `*-admin.tsx` files, which are *hiding* 485 further semantic errors.
3. `creator-admin` NestJS module is missing its `providers` entry → DI crash at boot even after #1/#2.
4. Gateway `UPSTREAM_TIMEOUT` string → `AbortSignal.timeout` RangeError (latent, matches recorded incident).
5. 21 of 22 new admin route screens are unreachable (no `<Route>`, no nav link) + duplicate/contradictory screens.

---

## 1. Project Health Assessment

| Area | Status | Evidence |
|---|---|---|
| 29 microservices | ✅ all pass strict `tsc -p tsconfig.build.json` | full sweep, exit 0 each |
| `apps/web` (Next.js) | ✅ typecheck clean | `tsc --noEmit` exit 0 |
| `apps/creator` (BE+FE) | ✅ typecheck clean | exit 0 |
| `apps/tv` | ✅ typecheck clean | exit 0 (no `tsconfig.build.json`; runner uses default tsconfig) |
| `apps/mobile` | ⚠️ 16 errors, **all in uncommitted working-tree edits** (`release-config.ts`, `architecture.ts`); committed baseline is clean | `tsc -p tsconfig.build.json` |
| `apps/admin` backend | ❌ **90 syntax errors in 6 files** → `tsc`/`build`/`start:dev` all fail → admin panel cannot boot | §3 C-1 |
| `apps/admin` client | ❌ **10 syntax errors** in 6 files; vite/esbuild build *succeeds* (no typecheck) so CI is blind to the **485** semantic errors underneath | §3 C-2/C-3 |
| Prisma clients | ⚠️ `apps/admin` client **stale** vs schema (repo's own `check-prisma-client-stale`) | pre-commit hook would block |
| Package dists | ⚠️ 6 packages stale (`auth, contract-tests, feature-flags, queue-policy, react-data, shared-types`) → root `typecheck` gate untrustworthy until rebuilt | `check-dist-stale` |
| Runtime (DB/Redis/services up) | ❓ **UNVERIFIED** this session (no Docker/services started) | — |
| Docs | ❌ 4 files referenced by ARCHITECTURE/CLAUDE **do not exist** | `docs/SERVICES.md` etc. |
| Secrets | ❌ `keys.txt` (Flutterwave **test** keys) is **committed to git history** (`59ffc4e0`) | `git log -- keys.txt` |

**Verdict:** not production-ready. Core services are sound; the admin layer is a big unfinished, uncommitted, currently-uncompilable addition; plus one latent gateway bug.

---

## 2. Architecture Assessment

- **Service isolation holds.** 29 services, per-service DBs, `@azeebo/*` shared packages, no cross-DB joins found. Gateway is the public entry; admin app uses `postgres_fdw` federation into `azeebo_admin` (documented in `apps/admin/prisma/schema.prisma` headers).
- **Admin SPA + Nest backend** pattern: `client/` (Vite/React) served by `src/` (NestJS, `azeebo_admin` DB). The frontend talks to `adminApi` (`client/src/lib/api/admin.ts`) → `/api/v1/admin/...`.
- **Two front-end families coexist and overlap:**
  - *Established wired pages* — `rewards.tsx`, `referrals.tsx`, `movies.tsx`, `subscriptions.tsx`, `feature-flags.tsx`… (registered in `App.tsx`, compile, call `adminApi`).
  - *New untracked `*-admin` screens* (22 files) — mostly **orphaned** (only `auth-admin` is registered). Many are near-duplicates of the established family (`movie-admin.tsx` 582 L vs `movies-admin.tsx` 80 L; `reward-admin.tsx` vs `rewards-admin.tsx`; `referral-admin.tsx` vs `referrals-admin.tsx`).
- **Backend is ahead of the client:** `app.module.ts` already registers every new admin module, but the corresponding client routes are largely unwired → user cannot reach the (working) backends.
- `notification-admin.service.ts` was **deleted** in the working tree; its controller is now a fetch-proxy to `notification-service`. Plausible but **UNVERIFIED** at runtime.

---

## 3. Functional Gap Register

Severity: **C**ritical / **H**igh / **M**edium / **L**ow. Root cause stated where established; "suspected" = needs a live boot to confirm.

| ID | Sev | Gap | Root cause / status |
|----|-----|-----|---------------------|
| **C-1** | C | Admin backend won't compile: `!:` (definite-assignment) placed **inside nested object-type literals and inside interfaces**, which is invalid TS. Affects 5 `api-gateway-admin/dto/*.ts` + `menus/dto/menu.dto.ts` (90 errors). | Established: produced by untracked mass-edit script `apps/admin/fix-dto-definite.ts` (regex rewrote `prop: type;` → `prop!: type;` at every indent). 5 such `fix-*.ts` scripts are untracked in `apps/admin/`. |
| **C-2** | C | Admin client won't typecheck: 10 syntax errors across 6 `*-admin.tsx` files — `interface Tab = …` (must be `type`), unbalanced JSX (`movie-admin`), `<TableCode>` nonexistent/unclosed tag (`referral-admin`), no-op `onClick` with bare comment (`rewards-admin`), missing colon (`search-admin`). | Established: AI-drafted files never compiled (vite build masks it). |
| **C-3** | C | 485 **hidden** semantic errors in the client, suppressed while parse errors exist. Hotspots: `creator-admin` (87, incl. a `@azeubo/ui` typo + 6 nonexistent `adminApi` imports), `auth-admin` (84, React Query v5 overload misuse + type/field mismatches), `moderation-admin` (35), ~12 universe screens importing **nonexistent** `components/ui/card` & `components/ui/tabs`, `lib/api/admin.ts` (33: 3 missing types + 27 post-`const` `adminApi.x =` assignments). | Established via scratch-copy experiment (removed the 6 broken files, re-ran tsc). |
| **C-4** | C | 21 of 22 new `*-admin` route files are **orphan** (no `<Route>`, no nav link in `AdminLayout`); only `auth-admin` is wired. `App.tsx` also references `<RewardAdminPage/>`/`<ReferralAdminPage/>` **with no import/lazy declaration** → runtime crash on those two paths. | Established. |
| **H-1** | H | `creator-admin.module.ts` declares `controllers` but **no `providers:[CreatorAdminService]`** (and no `imports`), while the controller constructor-injects the service → Nest DI resolution fails → admin app crashes at boot even after C-1/C-2 fixed. (`messaging/queue/media-admin` modules also declare no imports/providers — acceptable only if their controllers inject nothing; they appear to be express fetch-proxies, likely OK.) | Established. |
| **H-2** | H | Gateway: `UPSTREAM_TIMEOUT` read via `configService.get<number>(…)` **without `parse`**, `.env` sets it as a string → `AbortSignal.timeout("5000")` throws `RangeError: "delay" argument must be of type number` on every proxied route. | Established; matches recorded incident CRIT-002 in the 12-22 report (unfixed). One-line fix. |
| **H-3** | H | `keys.txt` (Flutterwave **test** keys, incl. secret + encryption key) **committed to git history**. Low blast radius (test keys) but a credential in history. | Established. |
| **H-4** | H | Mobile: 16 tsc errors, all inside **uncommitted** edits to `release-config.ts` (property access on `{}`: `.extra/.version/.android`) + a stale `@ts-expect-error` in `architecture.ts`. Committed baseline clean → these are unreviewed WIP. | Established. |
| **M-1** | M | Stale generated artifacts: `apps/admin` Prisma client + 6 package `dist/`s → pre-commit hook blocks; root `typecheck` gate untrustworthy. | Established. |
| **M-2** | M | `referral-admin.tsx` bypasses `adminApi`/`apiFetch` with raw `fetch('/api/admin/referral/…')` (no `/v1/`, no auth plumbing) → suspected contract/404 mismatch at runtime. | Suspected — verify on boot. |
| **M-3** | M | `payment-gateways.service.ts` uses `any` (2×), violating the no-`any` rule (introduced by `fix-all-ts-errors.ts`). | Established. |
| **M-4** | M | Dead/duplicate screens: `movie-admin.tsx` (582 L) calls several **nonexistent** `adminApi` methods (`createWatchlist`, `listSearchAnalytics`) and duplicates `movies-admin.tsx` (80 L, wired to the real module). Consolidate. | Established. |
| **L-1** | L | 4 referenced docs missing (`docs/SERVICES.md`, `DEVELOPER-GUIDE.md`, `DEPLOYMENT.md`, `AGENTS.md`). | Established. |
| **L-2** | L | `apps/tv` lacks `tsconfig.build.json` (build path drifts from shared runner contract). | Established. |
| **L-3** | L | Inherited test gaps: no visual-regression baselines; mobile/TV e2e not runnable; RBAC test users missing. | Carried from 12-22 report. |

---

## 4. UI/UX & Frontend Audit (admin SPA focus)

- **Established/wired pages (62 lazy routes):** type-level clean *except* `auth-admin` field mismatches (§3 C-3) — session/device tables render columns (`status`, `expiresAt`, `lastUsedAt`) the API types don't declare → blank/wrong cells at runtime (**suspected**, needs boot).
- **Unwired screens (21):** unreachable (§3 C-4). Nav shows legacy pages only.
- **States:** established pages follow the CLAUDE.md loading/empty/error convention. New `*-admin` drafts are inconsistent — `rewards-admin.tsx` tabs are **non-functional**: all six tab buttons have **no `onClick`**, content divs are permanently `hidden`, and "Create Level" is a comment-only no-op button. This is exactly the "button that looks functional but does nothing" class the audit targets.
- **Web app:** typecheck clean; 12-22 QA findings (login redirect HIGH-004, MED content/text mismatches) are **UNVERIFIED this session** — re-check after the stack boots.

## 5. Security & Reliability Audit

- **Confirmed:** H-3 committed test keys; H-2 gateway RangeError (also an availability bug — proxy 500s on every route once the env var is set).
- **Good:** per-service `.env` files untracked (only `.env.example`); gateway + admin enforce JWT `AuthGuard`/`RolesGuard` + rate limiting; `helmet` used in admin; no hardcoded prices in service code (only spec fixtures — compliant with the no-hardcoded-prices rule).
- **UNVERIFIED here (state explicitly):** runtime RBAC enforcement, CORS posture, payment-webhook integrity, backup/restore. These require the full stack running (Postgres/Redis/Docker unavailable this session) and carry over from the 12-22 report unchanged.

## 6. Feature Classification (requested scheme)

| Feature | Class |
|---|---|
| Admin CRUD (reward, referral, content, subscription, feature-flag, core) | **Implemented but not verified** (backend compiles except H-1 DI; runtime untested) |
| Admin *screens* for reward/referral/movies/games/sports/comedy/lifestyle/reality/knowledge/messaging/media/queue/api-gateway/analytics/recommendation | **Broken (compile) + Missing (wiring)** — C-2/C-3/C-4 |
| `auth-admin` screen | **Implemented, suspected runtime mismatch** (C-3) |
| `notification-admin` (post service deletion) | **UNVERIFIED** (fetch proxy, needs boot) |
| Gateway `UPSTREAM_TIMEOUT` path | **Broken (latent)** — H-2 |
| mobile / TV | **Implemented** (typecheck); mobile WIP edits **Broken** (H-4) |

---

## 7. Prioritized Remediation Roadmap

**Stage 1 — Critical blockers (small, low-risk, do first):**
1. Fix the 6 admin-backend DTO files: remove stray `!` from any property inside an object-type literal or interface; keep `!` only on top-level class fields. *(C-1)* — **Accept:** `cd apps/admin && npx tsc -p tsconfig.build.json` → 0 errors.
2. Add `providers:[CreatorAdminService]` (+ `imports:[DatabaseModule]` if Prisma) to `creator-admin.module.ts`; audit the 3 thin modules. *(H-1)* — **Accept:** admin backend boots, `/health` answers.
3. Add the two missing `lazy` imports in `client/src/App.tsx` for `reward-admin`, `referral-admin`. *(C-3/C-4)*
4. One-line `Number()` coercion for `UPSTREAM_TIMEOUT` in gateway `proxy.controller.ts`. *(H-2)* — **Accept:** gateway proxy works with `UPSTREAM_TIMEOUT` set in env.
5. Delete the 5 untracked `fix-*.ts` mass-edit scripts after their effects are folded in. *(C-1 hygiene)*

**Stage 2 — Admin client compile (~2 days, parallelizable):**
6. Fix the 6 broken `*-admin.tsx` (type alias, JSX, no-op handlers, `TableCode`). *(C-2)*
7. Create `components/ui/card.tsx` + `tabs.tsx`, **or** repoint the ~12 universe screens at existing `@azeebo/ui` / `components/ui` primitives (prefer reuse). *(C-3)*
8. Add `ReferralCodeAdmin/ReferralAdmin/ReferralRewardAdmin` to `admin-types.ts`; move the 27 `adminApi.adminReward* =` assignments into the main object literal (or a typed `declare module` augmentation); fix the `@azeubo/ui` typo; delete/consolidate duplicate drafts; wire kept screens into `App.tsx` + `AdminLayout` nav. *(C-3/C-4/M-4)*
9. Fix `auth-admin.tsx` React Query v5 overload + field mismatches. *(C-3)*
10. `pnpm run prisma:generate` + rebuild the 6 stale packages so the root `typecheck` gate is meaningful again. *(M-1)*
   **Accept:** `cd apps/admin && pnpm typecheck:client && pnpm build` → 0 errors; manually walk each newly-wired route with backend up.

**Stage 3 — Working-tree cleanup & runtime verification:**
11. Resolve mobile WIP (finish typing `release-config.ts` or revert the 2 files). *(H-4)*
12. Boot the full stack (`./scripts/local-dev.sh start --quick` + admin/creator); verify: admin CRUD smoke (reward/referral/notification), `referral-admin` endpoint contracts (M-2), notification-admin proxy, plus the 12-22 QA items (login redirect, content text).
13. Rotate/remove `keys.txt` secret; add to `.gitignore` + note on history. *(H-3)*

**Stage 4 — Performance/quality:** remove `any` in `payment-gateways.service.ts` (M-3); add `tsconfig.build.json` to `tv` (L-2); create or unlink the 4 missing docs (L-1).

**Stage 5 — Final verification:** `pnpm -r test`; Playwright suite (120s timeouts); visual-regression baselines (`--update-snapshots`); RBAC matrix with seeded role users; full `pnpm build`; `pnpm run smoke:gateway`.

**Execution notes:** Stage 1→2 items are independent per file and safe to parallelize (6 client files vs 6 backend DTOs). Stage 1 #4 touches a production-critical service — test gateway in isolation first. Anything touching `app.module.ts` providers must be verified by actually booting the admin backend (Nest DI errors surface at runtime, not in `tsc`).

---

## 8. Testing & Verification Plan

- **Static gate (must be green before any PR):** `pnpm run typecheck` (root, *after* M-1 rebuild), `apps/admin` backend `tsc -p tsconfig.build.json`, `apps/admin` `pnpm typecheck:client` + `pnpm build`, `pnpm run check:prisma-client` / `check:prisma-migrations`.
- **Contract smoke:** `pnpm run smoke:gateway` (H-2); per-module `curl` of each newly-wired admin route with backend + DB up.
- **E2E:** `apps/web` Playwright (auth, homepage, core journeys) at 120s timeout; generate visual-regression baselines; admin/creator e2e only after boot.
- **RBAC:** seed admin/moderator/creator/super_admin users; assert role-guard 403/401 per endpoint.
- **Regression:** run the repo's own `check:*` scripts (flag conventions, dead-exports, route-contracts, build-chain) — these gate the conventions the CLAUDE.md "Never Do" list enforces.
- **Blocked (state explicitly):** mobile/TV e2e and live DB/Redis/payment-webhook tests need the runtime stack, not available in this session.

## 9. Final Readiness Assessment

Blocking production: **C-1, C-2, C-3, C-4, H-1, H-2.** High: H-3, H-4. The core service estate is strong; the delta to "ready" is concentrated in the admin layer and one gateway line. Estimated to production-ready: **~Stage 1 (day 1) + Stage 2 (2–3 days) + Stage 3 verification (1 day)** if the stack is available; runtime verification (Stage 3/5) cannot be completed in this session and is the remaining unknown.

---

## Verification evidence (this session, reproducible)

```
services sweep:  29/29 tsc -p tsconfig.build.json → exit 0
apps/web:        tsc --noEmit → exit 0
apps/creator:    backend + client tsc → exit 0
apps/tv:         tsc → exit 0 (no tsconfig.build.json)
apps/mobile:     tsc -p tsconfig.build.json → 16 errors (working-tree files only)
apps/admin BE:   tsc -p tsconfig.build.json → 90 errors in 6 files
apps/admin FE:   tsc → 10 syntax errors (6 files); vite build SUCCEEDS;
                 scratch-copy minus those 6 files → 485 semantic errors
repo checks:     check-prisma-client-stale → apps/admin STALE
                 check-dist-stale → 6 packages stale
git:             keys.txt tracked (59ffc4e0); all new *-admin routes/modules untracked;
                 5 fix-*.ts scripts untracked in apps/admin/
```

**Blocked verifications:** live service/DB/Redis behavior, runtime RBAC, payment webhooks, mobile/TV e2e — none runnable this session; items marked *suspected/unverified* need a Stage-3 boot.
