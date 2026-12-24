# Azeebo+ — Deployment & Production Environment Setup

> Companion to `RUNBOOK.md` (operational runbook) and the compose/K8s/Terraform
> artifacts this page references. Focus: taking a branch to production.

## Environments & stacks

| Environment | Artifact | Notes |
|---|---|---|
| Local dev | `docker-compose.dev.yml` | Postgres + Redis + services; LaunchAgents alternative via `start-all.sh` |
| Test | `docker-compose.test.yml` | CI / contract-test stack |
| Staging jobs | `docker-compose.staging-jobs.yml` | Background workers on staging |
| Production | `docker-compose.prod.yml` | Canonical `*_SERVICE_URL` keys unset → gateway fallback URLs |
| All-in-one | `docker-compose.all-in-one.yml` | Single container for quick local runs |
| Kubernetes | `infra/k8s/base` + `infra/k8s/overlays/{dev,production}` | One manifest per service in `base/`, env overlays on top |
| Terraform | `terraform/` (acm, cloudfront, route53, ecs, elasticache, rds, s3, iam, eventbridge, cloudwatch) | AWS infra modules |

## Pre-deploy checklist

- [ ] `pnpm check:dist-stale` — all package dists FRESH (rebuild first if stale)
- [ ] `pnpm run typecheck` — root gate green
- [ ] `pnpm check:prisma-client` + `pnpm check:prisma-migrations` — clients & migrations in sync
- [ ] `pnpm check:deployed-schema` / `pnpm check:live-drift` — no schema drift vs. the live DB
- [ ] `pnpm -r test` — unit tests green
- [ ] `pnpm smoke:gateway` — gateway GET smoke passes
- [ ] `git status` clean or an intentional commit — no stray WIP (see "working-tree pass")

## Database migrations (raw SQL against `azeebo_admin`)

Migration procedure, the schema-lock convention, and the raw-SQL rollout notes
live in `RUNBOOK.md` → "Database Migration" and "Rollout Notes: Raw SQL
Against `azeebo_admin`". Every service owns its DB; run migrations per service
and reconcile the Prisma ledger afterward (`pnpm reconcile:ledger`).

## Postgres connection pooling (pgbouncer)

Production routes service `.env` through a pgbouncer transaction-mode pool
(`infra/config/pgbouncer.ini`, `infra/config/pgbouncer_userlist.txt`). See
`RUNBOOK.md` → "Postgres Connection Pool Limits" for the per-service caps, the
idle-session reaper, and the `check:staging-hosts`/`check:env` consistency
gates. Point each service `.env` at the pooler (idempotent, reversible).

## Kubernetes rollout

- `infra/k8s/base/*.yaml` — one Deployment/Service per service plus a shared
  `configmap.yaml` and `namespace.yaml`.
- Apply base, then the environment overlay:
  `kustomize build infra/k8s/overlays/production | kubectl apply -f -`.
- Secrets (JWT signing keys, PSP credentials) are injected via K8s Secrets,
  **never** committed. The committed `keys.txt` (test keys) is rotated and
  git-ignored — see `AUDIT_2026-12-24_FRESH.md` H-3.

## Feature-flag rollout for new routes

New gateway routes are shipped `isNew: true` (behind the `gateway_new_routes`
flag, off by default) and only enabled by flipping the flag in Redis after the
services are up. Once fully rolled out, set `isNew: false` and remove the flag
reference — see `packages/feature-flags` and `RUNBOOK.md` → flag notes.

## Post-deploy verification

1. `GET /health` on all 29 services (via gateway `:3013` or directly).
2. `pnpm smoke:gateway` against the live gateway.
3. Walk the newly exposed admin routes in a browser (rewards/referrals/wallet).
4. RBAC matrix: admin / moderator / creator / superadmin each hit their
   endpoint groups; assert expected 401/403.
