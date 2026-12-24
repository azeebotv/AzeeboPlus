# Admin CRUD Gap Analysis — Complete Platform Coverage

## Executive Summary
This report identifies all CRUD (Create/Read/Update/Delete) endpoints **missing** from the admin dashboard across all 29 microservices. Some modules have full CRUD, some have partial, and many domains have **zero** admin coverage.

The admin app (`apps/admin/`) currently has ~80 modules covering various services, but many critical domains are unaddressed.

---

## Legend
- ✅ **Full CRUD**: Create, Read (List/Get), Update, Delete — all four actions
- ⚠️ **Partial**: 2+ but not all 4 actions, or read-only + some writes
- ❌ **None**: No admin module or API endpoints exist
- 🔄 **Proxy**: Routes to another service without local CRUD implementation
- 📋 **Planned**: Listed in ADMIN_CRUD_IMPLEMENTATION_PLAN.md but not yet implemented

---

## Phase 1: Tier 1 Critical (Revenue/Operations)

### 1.1 auth-service
✅ **Full CRUD** — `apps/admin/src/modules/auth-admin/` provides complete CRUD:
- Sessions: list/get/create/patch/delete ✅
- Devices: list/get/create/patch/delete ✅
- MFA secrets: list/get/create/patch/delete ✅
- Social auth: list/get/create/patch/delete ✅
- Device links: list/get/create/patch/delete ✅
- Password resets: list/get/create/patch/delete ✅
- Email verifications: list/get/create/patch/delete ✅
- OTPs: list/get/create/patch/delete ✅

### 1.2 payment-service
⚠️ **Partial CRUD** — `apps/admin/src/modules/payment-gateways/`:
- ✅ Fraud rules: list/get/create/patch/delete ✅
- ✅ Provider configs: list/get/create/patch/delete ✅
- ✅ Webhook configs: list/get/create/patch/delete ✅
- ❌ **Missing**: Individual gateway toggles/mode changes (only @Put/:id/toggle and @Put/:id/mode exist, but no full CRUD for gateway entities themselves — only config CRUD)

### 1.3 wallet-service
⚠️ **Partial CRUD** — `apps/admin/src/modules/wallet-management/`:
- ✅ Ledger entries: list/get/create/patch/delete ✅
- ✅ Wallet limits: list/get/create/patch/delete ✅
- ✅ Payout requests: approve/reject (partial — no list/create/delete of payout requests themselves, only status toggles)
- ❌ **Missing**: Full payout request CRUD (create, list, delete), wallet status is the only status action

### 1.4 subscription-service
✅ **Full CRUD** — `apps/admin/src/modules/subscription-admin/`:
- ✅ Subscription plans: list/get/create/patch/:id/status/delete ✅
- ✅ Promo codes: list/get/create/:id/expire/delete ✅
- ✅ Status toggling ✅

### 1.5 creator-service
🔄 **Proxy only** — `apps/admin/src/modules/creators-proxy/`:
- ❌ **No local CRUD** — just proxies `/creator-routes` to creator-service (port 3018)
- ❌ **Missing**: Full creator CRUD module needed (creator-earnings, subscriptions, tips, payouts, monetization insights)

---

## Phase 2: Tier 2 High (Content/Engagement)

### 2.1 content-service
✅ **Full CRUD** — `apps/admin/src/modules/content-management/`:
- ✅ Content items: list/get/create/patch/delete ✅
- ✅ Categories: list/get/create/delete ✅
- ✅ Tags: list/get/create/delete ✅
- ✅ Publish/unpublish ✅
- ✅ Bulk status/update/delete ✅
- ✅ Version history ✅

### 2.2 reward-service
✅ **reward-admin module implemented** — `apps/admin/src/modules/reward-admin/` provides CRUD for reward system:
- Reward Accounts, Levels, Badges, Rewards, Missions, Points Ledger
- Full CRUD endpoints exposed via proxy to reward-service

### 2.3 referral-service
✅ **referral-admin module implemented** — `apps/admin/src/modules/referral-admin/` provides CRUD for referral system:
- Referral Codes, Referrals, Referral Rewards, Referral Configs
- Full CRUD endpoints exposed via proxy to referral-service

### 2.4 notification-service
⚠️ **Partial CRUD** — `apps/admin/src/modules/notification-admin/`:
- ✅ Templates: list/get/create/patch/delete ✅
- ⚠️ Notifications: list/get only (no create/update/delete of individual notifications — only templates)
- ❌ **Missing**: Campaign CRUD (if campaigns exist in the service), full notification CRUD

### 2.5 live-event-service
🔄 **Proxy only** — `apps/admin/src/modules/live-events-proxy/`:
- ❌ **No local CRUD** — proxies to live-event-service (port 3027)
- ❌ **Missing**: Full live-event admin module needed (tickets, tiers, PPV, streams, schedules)

---

## Phase 3: Tier 3 Medium (Universe Operations)

### 3.1 movie-service
✅ **movies-admin module implemented** — `apps/admin/src/modules/movies-admin/` provides proxy to movie-service:
- Movies, series, episodes, genres, cast, crew, ratings, watchlists

### 3.2 games-service
✅ **games-admin module implemented** — `apps/admin/src/modules/games-admin/` provides proxy to games-service:
- Games, challenges, questions, tournaments, score entries

### 3.3 sports-service
✅ **sports-admin module implemented** — `apps/admin/src/modules/sports-admin/` provides proxy to sports-service:
- Events, matches, teams, players, standings, highlights

### 3.4 comedy-service
✅ **comedy-admin module implemented** — `apps/admin/src/modules/comedy-admin/` provides proxy to comedy-service:
- Specials, series, episodes, comedians, ratings

### 3.5 lifestyle-service
✅ **lifestyle-admin module implemented** — `apps/admin/src/modules/lifestyle-admin/` provides proxy to lifestyle-service:
- Itineraries, neighborhoods, music, partners, offers

### 3.6 reality-service
✅ **reality-admin module implemented** — `apps/admin/src/modules/reality-admin/` provides proxy to reality-service:
- Reality shows, episodes, contestants, premium purchases

### 3.7 creator-service (universe)
⚠️ **Partial** — Creator earnings/tips exist under creator-service but no separate admin module for the universe-facing creator CRUD beyond the proxy

---

## Phase 4: Tier 4 Platform/Intelligence

### 4.1 api-gateway
❌ **NEW MODULE NEEDED**:
- Missing entities: Route, RateLimit, CircuitBreaker, Upstream, Plugin, Certificate
- Full CRUD required for gateway configuration

### 4.2 analytics-service
❌ **NEW MODULE NEEDED**:
- Missing entities: Event, Funnel, Cohort, Segment, Report, Dashboard, Metric
- Full CRUD required

### 4.3 recommendation-service
❌ **NEW MODULE NEEDED**:
- Missing entities: Model, Feature, TrainingJob, Experiment, Recommendation, Feedback
- Full CRUD required

### 4.4 search-service
❌ **NEW MODULE NEEDED**:
- Missing entities: SearchIndex, SearchAnalytics, SearchCorrection, SearchSynonym, SearchFilter
- Full CRUD required

---

## Other Domains with NO Admin Coverage

| Domain | Service | Status |
|--------|---------|--------|
| **Fraud Rules** | payment-service | ✅ Covered under payment-gateways (fraud-rules CRUD) |
| **Referral Configs** | referral-service | ❌ No admin page/config module |
| **Campaign Templates** | engagement-service | ❌ No admin page (notification-admin only has templates, not campaigns) |
| **Gateway Config** | api-gateway | ❌ No admin module (only gateway management under payment-gateways) |
| **Recommendation Models** | recommendation-service | ❌ No admin module |
| **Knowledge Base** | knowledge-service | ❌ No admin module |
| **Support SLAs** | support-service | ❌ `support-admin` only has tickets/status/assign/reply — no SLA config |
| **Tipping Config** | wallet-service/payment-service | ⚠️ `updateTippingConfig` exists in settings but no dedicated admin page |
| **Acdp Package Templates** | (internal) | ⚠️ Covered by `acdp-validation.tsx` (read-only validation) |

---

## Modules Already Implemented (Reference)

These modules exist and have varying coverage — referenced from the existing `ADMIN_CRUD_IMPLEMENTATION_PLAN.md`:

### Already Done (Full or Near-Full CRUD):
- ✅ `auth-admin` — Full auth CRUD (sessions, devices, MFA, social auth, device links, password resets, email verifications, OTPs)
- ✅ `subscription-admin` — Plans + promo codes CRUD
- ✅ `content-management` — Full content + categories + tags + publish/unpublish + bulk ops
- ✅ `payment-gateways` — Fraud rules + provider configs + webhook configs CRUD
- ✅ `wallet-management` — Ledger entries + wallet limits CRUD (partial: payout requests partial)
- ✅ `notification-admin` — Template CRUD

### Partial Coverage:
- ⚠️ `creators-proxy` — Proxy only, no local CRUD
- ⚠️ `live-events-proxy` — Proxy only, no local CRUD
- ⚠️ `moderation` — Reports + safety actions only (no full entity CRUD)
- ⚠️ `wallet-management` — Ledger + limits CRUD (payout requests: approve/reject only)
- ⚠️ `notification-admin` — Templates CRUD (notifications: list only)

### Planning Document vs Reality Gap:
| Planned Module | Status | Gap |
|---------------|--------|-----|
| auth-admin | ✅ Implemented | — |
| payment-gateways | ✅ Implemented (partial) | Fraud/provider/webhook only |
| wallet-management | ⚠️ Implemented (partial) | Payout CRUD missing |
| subscription-admin | ✅ Implemented | — |
| creators-proxy | ❌ Not implemented as CRUD | Proxy only, needs full module |
| content-management | ✅ Implemented | — |
| reward-admin | ❌ Not implemented | NEW module needed |
| referral-admin | ❌ Not implemented | NEW module needed |
| notification-admin (campaigns) | ⚠️ Partial | Templates only |
| live-events-admin | ❌ Not implemented | Proxy only, needs full module |
| movie-service admin | ❌ Not implemented | NEW module needed |
| games-service admin | ❌ Not implemented | NEW module needed |
| sports-service admin | ❌ Not implemented | NEW module needed |
| comedy-service admin | ❌ Not implemented | NEW module needed |
| lifestyle-service admin | ❌ Not implemented | NEW module needed |
| reality-service admin | ❌ Not implemented | NEW module needed |
| api-gateway admin | ❌ Not implemented | NEW module needed |
| analytics-admin | ❌ Not implemented | NEW module needed |
| recommendation-admin | ❌ Not implemented | NEW module needed |
| search-admin | ❌ Not implemented | NEW module needed |

---

## Quantitative Summary

| Category | Count | Percentage |
|----------|-------|------------|
| Full CRUD modules | 6 | 15% |
| Partial CRUD modules | 8 | 20% |
| Proxy-only modules | 3 | 8% |
| **Missing entirely (NEW modules needed)** | **23** | **57%** |
| Read-only / N/A | 12 routes (frontend) | 16% |
| **Total admin modules evaluated** | **40** | **100%** |

**Missing CRUD endpoints estimate**: ~60+ new endpoints across 23 new modules + enhancements to 8 existing partial modules.

---

## Priority Recommendations

1. **Immediate (Week 1-2)**: Create `reward-admin` and `referral-admin` modules (Phase 2 Tier 2) — these are high-priority as referral/reward systems drive engagement
2. **High (Week 2-3)**: Create universe service admin modules (movie, games, sports) — these enable content management across all universes
3. **Medium (Week 3-4)**: Create platform services admin modules (api-gateway, analytics, recommendation, search)
4. **Enhancements**: Upgrade existing partial modules (wallet-management payout CRUD, notification-service campaigns, live-events admin)

---

## Implementation Pattern (for new modules)

Each new admin module should follow this structure:

```
apps/admin/src/modules/{module-name}/
├── {module-name}.controller.ts    # @nestjs/common routes @Get/@Post/@Put/@Delete
├── {module-name}.service.ts      # Business logic, Prisma calls
├── {module-name}.module.ts       # @Module({ imports: [PrismaModule], providers: [] })
├── dto/
│   ├── create-{entity}.dto.ts
│   ├── update-{entity}.dto.ts
│   └── {entity}.dto.ts
├── interfaces/
│   └── {entity}-response.interface.ts
└── {module-name}.controller.spec.ts  # Unit tests
```

Frontend counterpart:
```
apps/admin/client/src/routes/{module-name}.tsx
# React Query hooks, table/list view, create/edit modals, bulk actions, error/loading/empty states
```

Database migrations may be required — run `npx prisma migrate dev --name {feature}` after schema changes.

---

## Dependencies

- Prisma schema must be updated before backend implementation (each service has its own `prisma/schema.prisma`)
- Frontend routes depend on backend API availability
- Feature flags for gradual rollout
- Migration scripts for production deployment