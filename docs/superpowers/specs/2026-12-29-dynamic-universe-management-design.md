# Dynamic Universe Management — Design Spec

> **Date:** 2026-12-29
> **Status:** Approved (brainstorming)
> **Owner:** Platform

## Context & Goal

Azeebo+ must launch with **one active universe** and progressively activate
more as the platform grows. Admins need to enable/disable individual universes
at any time; a disabled universe must be invisible to clients and API routes
without redeployment, without affecting existing users of enabled universes,
and without breaking shared functionality (wallet, auth, feeds).

### What already exists (review findings)

- `packages/shared-types/universe.ts` — `UNIVERSE_SLUGS` (single source of truth
  for slug values), `universeEnabledKey` (`universe.<slug>.enabled` nav
  sentinels), `universeFlagKey` (per-universe feature flags).
- Admin backend `apps/admin/src/modules/universe-management/` — CRUD +
  toggle/bulk on `universes` / `universe_feature_flags` (admin DB), Redis
  publish of the enabled sentinel with retry/backoff, `flagSync` reporting,
  boot-time resync, reserved slug rows, audit on every mutation, prune/restore
  of stale flags.
- Gateway `universe-gate.middleware.ts` — disabled-universe API routes answer
  404 ("Service not found"); `staleOnRedisError` keeps operator intent through
  a Redis outage. `GET /feature-flags/bootstrap` serves sentinels to clients.
- Web — `FlagsContext.universeEnabled()`, `UniverseGate` (redirects disabled
  universe routes to home), sitemap gating.
- `content-service/content-feed.service.ts` — discovery feeds already AND the
  visibility sentinel into queries.

### Gaps this design fills

1. No first-class **universe catalog service**: universe state lives in the
   admin app's DB; no platform-wide API surface, no event stream.
2. **content-service keeps a local `Universe` read table** — a second copy of
   truth that can drift from admin DB / Redis.
3. **Mobile/TV nav surfaces are not gated** on the sentinels — hardcoded
   screens and switchers remain reachable in `apps/mobile` and `apps/tv`.
4. **No launch profile** — "ship with one universe active" is not expressible
   in the deployment today (seeds set everything `isEnabled: true`).

## Decisions

1. **New `services/core/platform-service`** owns the universe catalog
   (port **3029**, DB **`azeebo_platform`**).
2. **content-service reads universe state from the catalog service** via
   `@azeebo/internal-clients`; its local `Universe`/`UniverseFeatureFlag`
   tables are dropped. The client carries a 30s in-process cache and
   **fails open** on catalog outages (last-known list).
3. **Admin keeps its DB + module** as the system of record today; a
   best-effort mirror client keeps the catalog in sync (drift healed by the
   catalog's boot reconciler + audit log). Known transitional limitation: two
   stores hold universe state. End-state migration (admin module becomes a
   thin UI over the catalog API, admin tables dropped) is out of scope and
   documented in the runbook as a follow-up.
4. **Launch control** is env-driven on the catalog service:
   `LAUNCH_UNIVERSES` (comma list, default all ON) plus the existing
   `FEATURE_FLAG_DEFAULT_UNIVERSE_<SLUG>_ENABLED` overrides. No new flag
   logic — the env-override mechanism in `packages/feature-flags/src/core.ts`
   already exists.

## Architecture

```
Admin app (system of record, today)
  │  mirror (best-effort, retried)
  ▼
platform-service  ◄──── Redis flag store (universe.<slug>.enabled + universe.<slug>.<feature>)
  │  REST via gateway          │  @azeebo/event-bus: universe.updated /
  │  /api/platform/...        │  universe.feature_flag.updated
  ▼                          ▼
gateway (UniverseGate 404)  consumers (user-service, recommendation-service,
                            content-service client, analytics-service …)
content-service: local Universe table → catalog client (30s in-process cache,
fail-open on catalog outage)
clients (mobile/TV/web): GET /feature-flags/bootstrap → universeEnabled(name)
```

### 1. platform-service (new, port 3029, DB `azeebo_platform`)

Scaffolded from an existing minimal universe service (sports-service skeleton).
NestJS app, Prisma schema with `Universe` + `UniverseFeatureFlag` models (same
shape as `apps/admin/prisma/schema.prisma`), `GET /health`, shared `logger`,
`AuthGuard` on mutations, `INTERNAL_API_KEY` on internal reads.

API (gateway-routed at `/api/platform/`):

- `GET /universes` (list, filter `isEnabled`), `GET /universes/enabled`,
  `GET /universes/name/:name`, `GET /universes/:id`
- `POST /universes`, `PUT /universes/:id`, `PUT /universes/:id/toggle`,
  `POST /universes/bulk/toggle` — every mutation publishes the Redis sentinel
  (shared `UniverseFlagPublisher`, extracted so catalog and admin don't
  diverge)
- `PUT /universes/:id/feature-flags`,
  `DELETE /universes/:id/feature-flags/:key`,
  `GET /universes/check/:universeName/:featureKey`
- Events via `@azeebo/event-bus` (Redis pub/sub): `universe.updated`
  `{ name, isEnabled }`, `universe.feature_flag.updated`

**Launch profile + boot reconciler** (`OnApplicationBootstrap`):

- `azeebo_platform` ships **unseeded** (no `universes` rows from
  `prisma/seed/universes-settings.sql`) so an empty table is the reliable
  "first boot" signal.
- `LAUNCH_UNIVERSES=reality` (absent/empty = all ON) seeds the launch state
  **only when the catalog `universes` table is empty** (a genuinely fresh
  boot). It upserts `isEnabled` for the listed slugs, disables the rest, and
  republishes all sentinels to the flag-store Redis (admin's
  `onApplicationBootstrap` pattern). On any later boot the table is non-empty,
  so the reconciler **does not re-apply the launch set** — it only re-publishes
  existing rows' sentinels (drift heal). This guarantees a later admin
  toggle is never clobbered by a platform-service restart.
- `FEATURE_FLAG_DEFAULT_UNIVERSE_<SLUG>_ENABLED` env overrides win per slug
  when the catalog stores no explicit value for that slug.
- Reserved slugs (e.g. `music`) get rows created (admin's
  `ensureReservedUniverseRows` pattern).
- The reconciler also heals drift: a lost mirrored admin write is republished
  from DB truth on the next platform-service boot (runbook procedure).

**Mirror ingestion**: `POST /internal/universes/sync`
(INTERNAL_API_KEY-authed). The admin mirror client POSTs each mutation;
platform-service upserts the row, republishes the sentinel, emits the event.
Mirror failures audit as `universe.mirror_failed`; a `:id/resync` admin
endpoint provides the manual heal.

### 2. content-service migration

- Drop the local `Universe` / `UniverseFeatureFlag` models **and their FK
  relations** from `services/core/content-service/prisma/schema.prisma`:
  `ContentItem.universeId` and the other FK-carrying columns
  (`ContentItem.universe` cascade, one `SetNull` relation,
  `UniverseFeatureFlag.universe` cascade) become plain indexed `String`
  columns (universe ids are minted once by the catalog; cross-service
  referential integrity is not DB-enforced by design). Migration ships with
  P3.
- `content-feed.service.ts` (`getEnabledUniverseIds` bridge) switches from
  `prisma.universe.findMany` to a new `UniverseCatalogClient` in
  `@azeebo/internal-clients`: `getUniverses()`, `getEnabledUniverseIds()`,
  `checkFeatureFlag(name, key)` — 30s in-process cache, fail-open. The Redis
  sentinel bridge stays as-is (already runtime-true); the client supplies
  id/name/feature-flag metadata.
- `public.controller.ts` (`GET /public/universes`, `:name/features`) and
  `cache-warmer.service.ts` switch to the same client.
- Universe-domain services (movie/comedy/…) keep their own domain flag tables —
  no change.

### 3. Mobile / TV nav gating

- `apps/mobile`: homepage universe sections (`AuthenticatedHomepage.tsx`,
  `GuestHomepage.tsx`) filter by `universeEnabled(name)` from the shared
  `@azeebo/react-data` `FlagsContext`; deep-link routes belonging to a disabled
  universe redirect to home (mirror of web's `UniverseGate`).
- `apps/tv`: switcher / rail items gate the same way in
  `apps/tv/app/_layout.tsx` + watch surfaces. Hidden items are **unmounted**,
  never merely visually hidden (10-foot D-pad rule).
- A shared `UniverseGate`-style component lands in `packages/react-data` so
  mobile/TV (and web, opportunistically) share the redirect logic.

### 4. Launch profiles, runbook, docs

- `RUNBOOK.md`: "Universe launch & progressive activation" — ship with one
  universe (`LAUNCH_UNIVERSES` + optional
  `FEATURE_FLAG_DEFAULT_UNIVERSE_<SLUG>_ENABLED`), activate more later (admin
  toggle → gateway 404 lifts → feeds reappear → clients pick up on next
  bootstrap, ≤5min TTL), drift-heal procedure (`mirror_failed` audit → resync).
- `prisma/seed/universes-settings.sql` stays all-ON (staging seed); prod
  launch profile is env-driven.
- `CLAUDE.md` service catalog + `ARCHITECTURE.md` + `docs/SERVICES.md`: add
  platform-service (3029 / `azeebo_platform`) and the two event names.
- Analytics: admin actions already fire audit events; add lightweight
  client-side `view`/`success` events when the switcher hides a universe.

### 5. Admin app wiring

- `universe-management.service.ts`: inject `UniverseCatalogClient`; after each
  successful local mutation, fire the mirror POST (fire-and-forget, 2 retries,
  same backoff as the Redis publisher); report `mirrorSync: {ok, failedKeys}`
  alongside `flagSync`; audit `universe.mirror_failed`; admin UI shows the
  mirror badge + Resync button (pattern: existing `resync` endpoint).

## Sequencing (independently shippable PRs, each < 400 lines)

1. **P1** — shared `UniverseFlagPublisher` + `UniverseCatalogClient` (admin-side
   stub behind a mirror flag; admin runs untouched until P2).
2. **P2** — platform-service: scaffold, Prisma schema + migration + seed, REST
   API, event publishing, launch-profile boot reconciler,
   `/internal/.../sync`; admin mirror switches on; gateway route table adds
   `/platform`.
3. **P3** — content-service migration: client-backed universe reads, drop local
   tables + migration.
4. **P4** — mobile/TV nav gating + shared `UniverseGate` in `packages/react-data`.
5. **P5** — docs: RUNBOOK launch section, CLAUDE.md/ARCHITECTURE.md/SERVICES.md
   catalog updates.

## Verification

- `pnpm --filter @azeebo/platform-service test` (unit: reconciler, launch
  profile, publisher, sync endpoint) and `pnpm --filter @azeebo/content-service
  test` (feed bridge with catalog client mocked / failing — fail-open path).
- Gateway e2e (`services/gateway/api-gateway/src/app.e2e-spec.ts`): a disabled
  sentinel 404s `/api/reality`; `/api/platform` routes pass through.
- End-to-end local stack: boot with `LAUNCH_UNIVERSES=reality` →
  `GET /feature-flags/bootstrap` shows only `universe.reality.enabled` on;
  gateway 404s `/api/movie`; content feed lists only reality; admin toggles
  `movie` on → mirror lands in `azeebo_platform` → gateway lifts the 404
  within one 30s cache TTL.
- Mobile/TV: with one universe enabled, the switcher/sections hide it without a
  focus gap (TV D-pad walk); re-enabling makes it reappear within the 5min
  bootstrap TTL or on refresh.

## Constraints (from CLAUDE.md)

- TypeScript strict, no `any`; no `console.log` (shared `logger`); loading/
  empty/error/success states on new UI; analytics events on conversion screens;
  PR size < 400 lines per step.
