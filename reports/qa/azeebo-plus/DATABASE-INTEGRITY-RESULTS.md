# Azeebo+ — Database Integrity Results

**Date:** 2026-12-15  
**Method:** Read-only SQL via `psql` and Node `pg` against PostgreSQL on `localhost:5432`. Raw JSON: `BROWSER-EVIDENCE/database-audit-results.json`. Script: `scripts/db-audit.mjs`.  
**Rule:** No schema changes, no migrations, no writes, no deletes.

## 1. Connectivity

| Check | Result |
|---|---|
| PostgreSQL `localhost:5432` | Accepting connections (`pg_isready`) |
| PgBouncer `127.0.0.1:6432` (services' DATABASE_URL host) | Accepting connections; `SELECT count(*) FROM users` on `azeebo_auth` returned 16 |
| Redis `localhost:6379` | `PONG` |
| Databases present | 29 `azeebo_*` service/admin databases + `azeebo_dev` (0 tables, not in the documented list) |

All 29 per-service applications connect through PgBouncer (`127.0.0.1:6432`), each to its own database. Service health endpoints report DB connected/up for all services except media-service (503 from disk threshold, not DB).

## 2. Databases, tables, migrations

| Database | Tables | Migrations applied | Unfinished / failed | Every table empty except `_prisma_migrations`? |
|---|---:|---:|---:|---|
| azeebo_auth | 11 | 9 | 0 | No (`users=16`, `sessions=27`, `audit_logs=64`) |
| azeebo_user | 12 | 3 | 0 | No (`users=3`, `user_profiles=12`, `user_roles=7`) |
| azeebo_wallet | 6 | 8 | 0 | No (`wallets=7`, `partner_banks=3`) |
| azeebo_payment | 10 | 6 | 0 | **Yes** |
| azeebo_content | 25 | 1 | 0 | No (`content_items=48`, `categories=8`, `universes=9`) |
| azeebo_search | 11 | 3 | 0 | No (`suggestions=5`) |
| azeebo_media | 4 | 3 | 0 | No (`media_uploads=3`) |
| azeebo_knowledge | 9 | 1 | 0 | **Yes** |
| azeebo_reality | 14 | 3 | 0 | **Yes** |
| azeebo_movie | 14 | 2 | 0 | **Yes** |
| azeebo_comedy | 18 | 1 | 0 | **Yes** |
| azeebo_games | 17 | 1 | 0 | **Yes** |
| azeebo_sports | 19 | 2 | 0 | **Yes** |
| azeebo_lifestyle | 35 | 3 | 0 | **Yes** |
| azeebo_vertical | 23 | 2 | 0 | **Yes** |
| azeebo_creator | 22 | 7 | **1 unfinished** | No (`creator_profiles=5`, `users=16`) |
| azeebo_live_event | 5 | 2 | 0 | **Yes** |
| azeebo_notification | 8 | 3 | 0 | No (`notification_templates=4`) |
| azeebo_reward | 11 | 1 | 0 | No (`levels=5`, `rewards=4`, `reward_accounts=1`) |
| azeebo_engagement | 5 | 2 | 0 | **Yes** |
| azeebo_messaging | 8 | 2 | 0 | **Yes** |
| azeebo_referral | 5 | 2 | 0 | **Yes** |
| azeebo_subscription | 6 | 2 | 0 | **Yes** |
| azeebo_queue | 7 | 4 | 0 | **Yes** |
| azeebo_support | 11 | 3 | 0 | **Yes** |
| azeebo_moderation | 11 | 1 | 0 | **Yes** |
| azeebo_analytics | 35 | 3 | 0 | No (`product_events=3`) |
| azeebo_recommendation | 11 | 1 | 0 | **Yes** |
| azeebo_admin | 34 | 5 | 0 | No (`users=16`, `universes=1`, `audit_logs=228`, mirror `tmp_admin_users=16`, `tmp_admin_universes=9`) |
| azeebo_dev | 0 | n/a | n/a | Empty legacy DB; no `_prisma_migrations` table |

### Failed migration (confirmed)

`azeebo_creator._prisma_migrations` has one unfinished row:

| migration_name | started_at | finished_at | rolled_back_at |
|---|---|---|---|
| `20261208100000_creator_schema_fix` | 2026-12-14 16:02:55+01 | NULL | NULL |

The row's `logs` field contains the Prisma "migration failed to apply" message. `issues.txt` at the repo root records the same failure from a Docker all-in-one startup with error code `42601` and `P3018` ("Migration still failed for creator-service after P3018 resolve"). The 22 expected tables exist, so the schema is partly usable, but migrations are in a failed state and new migrations cannot be applied until resolved. This is a **High** severity infrastructure/data-integrity finding.

## 3. Seed and application data coverage

Row counts are sparse for a "seeded demo" environment:

**Populated:**
- `azeebo_auth.users`: 16 seeded accounts (admin, moderator, creator1-3, user1-3, banned, unverified, sportscreator, etc.)
- `azeebo_content`: 48 `content_items`, 8 `categories`, 9 `universes`
- `azeebo_user`: 12 `user_profiles`, 7 `user_roles`, 3 `users`
- `azeebo_wallet`: 7 `wallets`, 3 `partner_banks`, **0 `wallet_transactions`**
- `azeebo_creator`: 5 `creator_profiles`
- `azeebo_reward`: 4 `rewards`, 5 `levels`, 1 `reward_account`
- `azeebo_media`: 3 `media_uploads`
- `azeebo_search`: 5 `suggestions`
- `azeebo_notification`: 4 `notification_templates`, 0 notifications
- `azeebo_analytics`: 3 `product_events`
- `azeebo_admin`: 16 `users`, 9 `tmp_admin_universes`, 228 `audit_logs`

**Empty (only `_prisma_migrations`):**
- reality (shows/votes), movie, comedy, games, sports, lifestyle, vertical, live_event, subscription (plans/entitlements), messaging, engagement, payment, queue, moderation, support, knowledge, recommendation.

**Impact:** Universe list APIs return empty arrays. Creator earnings/content/analytics are all 0. Admin dashboard shows `totalContent: 0` even though `azeebo_content.content_items` has 48 rows. Empty states are expected in the UI, but they cannot be visually verified because the web frontend is down (see `ENVIRONMENT-HEALTH-REPORT.md`).

## 4. Admin database federation

- `azeebo_admin` has 34 tables, including mirror tables `tmp_admin_users` (16 rows) and `tmp_admin_universes` (9 rows).
- `GET /api/v1/admin/ops/status` (admin token) returns:
  - `overall: "down"`
  - `db: { ok: true, detail: "azeebo_admin answering" }`
  - `federation: { ok: false, detail: "WARN: no foreign tables (mirror mode?)" }`
  - `jobs`: freshness job `ok: false` — `"ALERT: mirror seed failed and admin DB is not federated — still failing after 24h"`; audit retention `ok: false` — `"ERROR: purge failed on audit_logs"`; pool audit `ok: true` (`pgbouncer 45/200 clients`).
- **Finding:** Admin panel is operating in mirror mode, not federated mode. Ops health reports the platform as down and two scheduled jobs failing.

## 5. Data consistency and relationship checks

- Per-service DB isolation is intact: each service has its own database; no cross-database foreign keys were created (as designed).
- Auth users (16) vs user-service `users` (3) vs admin `tmp_admin_users` (16): an inconsistency across identity read models. Admin user list reads the 16-row mirror while user-service holds 3 rows in its own `users` table plus 12 `user_profiles`.
- Payment transactions, wallet ledger, and wallet transactions are all 0; no payment/wallet ledger trail exists to verify consistency for demo users.
- No CRUD write test was performed (non-destructive rule). Duplicate-submission prevention, transaction atomicity, and row-locking behavior were therefore not exercised.
- No destructive migrations, resets, truncations, or data modifications were run.

## 6. Not verified

- Schema drift between each `prisma/schema.prisma` and the live DB (would require `prisma migrate status` per service; not run to avoid locking/contention under high system load).
- Foreign-key/orphan checks on populated tables beyond row counts.
- Migration rollback/forward behavior.
- Backups/restores.
