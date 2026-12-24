# Azeebo+ — Microservices Endpoint Catalog & API Reference

> Source of truth: this catalog mirrors the service directories under `services/`.
> Every service exposes `GET /health` (and `/live`, `/ready` where implemented).
> Ports and database names follow the canonical catalog in `CLAUDE.md`.

## Core Services

| Service | Port | Database | Responsibility |
|---|---|---|---|
| auth-service | 3000 | azeebo_auth | Signup, login, MFA, social OAuth, token refresh, session/device management, admin user management |
| user-service | 3001 | azeebo_user | User profiles, settings, privacy controls, avatar/media links, user lookup |
| wallet-service | 3002 | azeebo_wallet | Atomic wallet ledger (row-level locking + Redis lock), balance queries, transfers, payout requests |
| payment-service | 3003 | azeebo_payment | PSP integrations, payment gateway configs, webhook intake, transaction records |
| content-service | 3004 | azeebo_content | Content CRUD, reviews, sharing, chunked media workflows, premium gating, content admin/tooling |
| search-service | 3005 | azeebo_search | Fuzzy/exact search (pg_trgm), faceted search, typo dictionary, trending, admin query log & index repair |
| media-service | 3019 | azeebo_media | Media upload (chunked, virus-scan gated), CDN cache control, transcoding jobs |
| knowledge-service | 3020 | azeebo_knowledge | Canonical events, knowledge units, grants, equivalence sets, content checkpoints, spoiler control |

## Universe Services

| Service | Port | Database | Responsibility |
|---|---|---|---|
| reality-service | 3010 | azeebo_reality | Reality-show voting, episode rewards payout, live vote feeds |
| creator-service | 3018 | azeebo_creator | Creator profiles, challenges, challenge-entry review, earnings, tips |
| lifestyle-service | 3016 | azeebo_lifestyle | Lifestyle content: music, city guides, events/RSVP, guides + guides-admin CRUD |
| vertical-service | 3017 | azeebo_vertical | Vertical-format storyworlds: characters, relationships, storyworlds, titles |
| movie-service | 3011 | azeebo_movie | Movie catalog, watchlist, shows, movies detail, music detail routes |
| games-service | 3014 | azeebo_games | Games catalog, tournaments, match results |
| comedy-service | 3012 | azeebo_comedy | Comedy feed, stand-up content, clips |
| sports-service | 3021 | azeebo_sports | Sports content, fixtures, live scores |
| live-event-service | 3027 | azeebo_live_event | Live events: tickets, tiers, PPV, streams, attendance |

## Engagement Services

| Service | Port | Database | Responsibility |
|---|---|---|---|
| notification-service | 3006 | azeebo_notification | Push/email/in-app notifications, topics, templates, campaigns, delivery logs |
| reward-service | 3007 | azeebo_reward | Reward points, levels, badges, missions, streaks; admin surface at `/v1/admin/*` (stats, rewards, transactions, missions, badges, levels CRUD) |
| referral-service | 3025 | azeebo_referral | Referral codes, application, completion, stats; admin surface at `/v1/admin/*` (stats, referrals, config) |
| messaging-service | 3024 | azeebo_messaging | Private messages, watch-party chat |
| engagement-service | 3023 | azeebo_engagement | Engagement metrics, trends |
| subscription-service | 3026 | azeebo_subscription | Plans, subscriptions, bundles, entitlements |

## Operations Services

| Service | Port | Database | Responsibility |
|---|---|---|---|
| moderation-service | 3022 | azeebo_moderation | Content/report moderation queue, trust scores, appeals |
| queue-service | 3015 | azeebo_queue | Distributed job queue, retries, DLQ, scheduled tasks |
| support-service | 3028 | azeebo_support | Support tickets, agent routing, SLAs |

## Intelligence Services

| Service | Port | Database | Responsibility |
|---|---|---|---|
| analytics-service | 3008 | azeebo_analytics | Event ingestion, KPIs, agent/risk/task analytics, reports |
| recommendation-service | 3009 | azeebo_recommendation | Personalized recommendations, experiments, content scoring |

## Gateway

| Service | Port | Database | Responsibility |
|---|---|---|---|
| api-gateway | 3013 | — | Public entry point: versioned proxy (`/api/:version/:service/*`), JWT auth, RBAC role guard, rate limiting, deny-by-default endpoint allowlist, GET response cache |

## Frontend Applications

| App | Port | Stack |
|---|---|---|
| apps/mobile | 8081 | Expo React Native (iOS/Android) |
| apps/web | 4000 | Next.js |
| apps/tv | 8082 | Expo React Native (TV) |
| apps/admin | 4016 | Vite+React SPA + NestJS backend (azeebo_admin DB, postgres_fdw federation) |
| apps/creator | 4014 | Vite+React SPA + NestJS backend |

## Shared Packages (packages/*)

`analytics-sdk`, `api-client`, `auth`, `contract-tests`, `design-tokens`,
`error-handling`, `eslint-rules`, `event-bus`, `feature-flags`, `flag-metrics`,
`http-client`, `internal-clients`, `logger`, `model-cost-tracker`, `monitoring`,
`observability`, `opentelemetry`, `queue-policy`, `react-data`, `security`,
`shared-services`, `shared-types`, `test-utils`, `ui`, `utils`, `validation`

## Cross-Cutting Conventions

- **Versioning:** services use URI versioning (`/v1/...`); the gateway exposes
  `/api/:version/:service/*path` and strips/rewrites via per-service
  `pathStrategy`/`pathRewrite` in `services/gateway/api-gateway/src/modules/proxy/proxy.controller.ts`.
- **Inter-service auth:** `INTERNAL_API_KEY` / `x-gateway-secret` header on
  gateway-proxied calls; JWT `AuthGuard` + `RolesGuard` on public surfaces.
- **Feature flags:** shared registries in `packages/feature-flags`
  (`gateway_new_routes` gates new gateway routes; admin flags gate admin surfaces).
- **Financial endpoints:** idempotency keys required on all wallet/payment routes.
- **Endpoint detail:** see `docs/openapi/` and each service's Swagger UI at
  `/api` (non-production builds).
