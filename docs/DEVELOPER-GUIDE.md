# Azeebo+ — Developer Onboarding & Day-to-Day Guide

> Companion to `CLAUDE.md` (engineering rules) and `CONTRIBUTING.md` (PR workflow).
> This page covers the practical day-to-day loop: setup, build, test, and the
> convention gates that run on every PR.

## Prerequisites

- **Node 22+**, **pnpm 9+** (`pnpm -v`), Docker for the local stack.
- A PostgreSQL + Redis instance (use `docker-compose.dev.yml` for local dev).
- Each service owns its own database (`azeebo_` prefix); Prisma client is
  generated per service from its own `prisma/schema.prisma`.

## Setup

```bash
pnpm install
pnpm -r build          # build shared packages + services
pnpm run prisma:generate   # generate every service's Prisma client
```

## Run the stack

```bash
./start-all.sh         # launch the local fleet (dev LaunchAgents / compose)
./stop-all.sh          # stop it
test-health.sh         # hit every service's /health
```

Per-app dev servers: web `4000`, admin `5173` (client) / `4016` (backend),
creator `5174`/`4014`, mobile `8081`, tv `8082`. See `RUNBOOK.md` → "Common
Operations" for the manifest-driven LaunchAgents and the shared runners.

## Day-to-day commands (root `package.json`)

| Task | Command |
|---|---|
| Typecheck everything | `pnpm run typecheck` (after `check:dist-stale` is clean) |
| Lint all workspaces | `pnpm -r lint` |
| Rebuild a stale package dist | `pnpm --filter <pkg> run build` then `pnpm check:dist-stale` |
| Verify Prisma clients fresh | `pnpm check:prisma-client` |
| Verify migrations match schema | `pnpm check:prisma-migrations` |
| Seed data | `pnpm seed` / `pnpm seed:dry-run` / `pnpm seed:universes` |
| Gateway smoke (GET) | `pnpm smoke:gateway` |
| Ops smoke | `pnpm smoke:ops` |
| Run unit tests | `pnpm -r test` |

## Convention gates (run in CI; keep them green locally)

- `check:dist-stale` — 6 packages historically go stale after source edits;
  rebuild before trusting the root `typecheck` gate.
- `check:prisma-client` / `check:prisma-migrations` — Prisma client and
  migration integrity per service.
- `check:route-contracts` / `check:upstreams` — gateway route table must match
  the services' declared endpoints; a new admin surface needs a gateway route.
- `check:flags` / `check:dev-wiring` / `check:build-chain` — feature-flag and
  dev-runner conventions from the `CLAUDE.md` "Never Do" list.
- `check:docs` (`node scripts/check-docs-consistency.mjs`) — every service, app,
  and package must be named in `docs/SERVICES.md`, `README.md`, `CLAUDE.md`,
  and `ARCHITECTURE.md`.

## Rules that bite in review (from `CLAUDE.md`)

- No `any` — TypeScript strict everywhere.
- No hardcoded prices or secrets — read from DB/config/env; per-service
  `.env` files are untracked, only `.env.example` is committed.
- Financial endpoints (wallet/payment) require idempotency keys, atomic
  transactions with row-level locking, and a ledger audit trail.
- New gateway routes ship behind the `gateway_new_routes` feature flag
  (`isNew: true` in `proxy.controller.ts`), removed once rolled out.
- Universes follow one shared pattern — don't diverge across the nine.

## Testing

- Unit: `pnpm -r test` (jest). Payment/wallet features **must** have tests.
- E2E: `cd apps/web && npx playwright test --timeout=120000`; regenerate
  visual-regression baselines with `--update-snapshots`.
- Contract: `pnpm smoke:gateway` plus a curl matrix through `:3013` for any
  newly wired admin route.
