# Admin CRUD Implementation Roadmap — Phased Plan

## Overview

This roadmap breaks down the ~60+ missing CRUD endpoints across 23 new modules + 8 existing partial modules into **4 phases** with clear milestones, dependencies, and deliverables. Total estimated effort: **4-5 sprints** (2-week each).

---

## Phase 1: Tier 1 Critical (Weeks 1-2)

### Goals: Highest revenue/operation impact modules

| Module | Key Endpoints | Dependencies | Deliverables |
|--------|--------------|--------------|-------------|
| **reward-admin** | Levels CRUD, Badges CRUD, Rewards CRUD, Missions CRUD, Points Ledger CRUD, Reward Account CRUD | None (standalone) | - `apps/admin/src/modules/reward-admin/`<br>- Backend: controller, service, DTOs, module<br>- Frontend: `rewards-admin.tsx`<br>- Unit tests + E2E |
| **referral-admin** | Referral Codes CRUD, Referrals CRUD, Referral Rewards CRUD, Referral Configs CRUD | None (standalone) | - `apps/admin/src/modules/referral-admin/`<br>- Backend: controller, service, DTOs, module<br>- Frontend: `referrals-admin.tsx`<br>- Unit tests + E2E |
| **payment-gateways** enhancements | Individual gateway entity CRUD (beyond fraud/provider/webhook) | None | - Extend `payment-gateways.service.ts`<br>- Add gateway entity endpoints<br>- Frontend updates |
| **wallet-management** enhancements | Full payout request CRUD (create, list, delete) | None | - Extend `wallet-management.service.ts`<br>- Add payout request CRUD endpoints<br>- Frontend updates |

### Phase 1 Milestone
- ✅ All 4 modules implemented with full CRUD
- ✅ Frontend routes created and wired
- ✅ Unit tests passing (80%+ coverage)
- ✅ TypeScript strict mode compliance

---

## Phase 2: Tier 2 High (Weeks 2-3)

### Goals: Content/engagement systems that drive user value

| Module | Key Endpoints | Dependencies | Deliverables |
|--------|--------------|--------------|-------------|
| **notification-admin** campaigns | Campaign CRUD, Schedule CRUD, Channel Config CRUD | Requires notification-admin templates (already done) | - Extend `notification-admin.service.ts`<br>- Add campaign/schedule/channel endpoints<br>- Frontend: `notifications-admin.tsx` |
| **live-events-admin** | Tickets CRUD, Tiers CRUD, PPV CRUD, Streams CRUD, Schedules CRUD | Requires live-events-service connection | - Full `live-events-admin` module (not proxy)<br>- Backend controller/service<br>- Frontend: `live-events-admin.tsx` |
| **movie-admin** | Movie, Series, Episode, Season, Genre, Cast, Crew, Rating, Watchlist CRUD | None (standalone universe service) | - Full `movie-admin` module<br>- Backend + DTOs + interfaces<br>- Frontend: `movie-admin.tsx` |
| **games-admin** | Game, Challenge, Question, GameSession, ScoreEntry, Tournament, TournamentPrize, TournamentEntry, TournamentMatch CRUD | None (standalone universe service) | - Full `games-admin` module<br>- Backend + DTOs + interfaces<br>- Frontend: `games-admin.tsx` |

### Phase 2 Milestone
- ✅ All 4 modules implemented with full CRUD
- ✅ Frontend routes created and wired
- ✅ Analytics events fired for all conversion screens
- ✅ Error/loading/empty states on all pages

---

## Phase 3: Tier 3 Medium (Weeks 3-4)

### Goals: Universe service admin coverage

| Module | Key Endpoints | Dependencies | Deliverables |
|--------|--------------|--------------|-------------|
| **sports-admin** | Event, League, Team, Player, Match, Standing, Statistic, Highlight CRUD | None (standalone) | - Full `sports-admin` module<br>- Frontend: `sports-admin.tsx` |
| **comedy-admin** | Special, Series, Episode, Comedian, Rating, Watchlist CRUD | None (standalone) | - Full `comedy-admin` module<br>- Frontend: `comedy-admin.tsx` |
| **lifestyle-admin** | Partner, Offer, Place, Category, MusicTrack, MusicArtist, MusicGenre CRUD | None (standalone) | - Full `lifestyle-admin` module<br>- Frontend: `lifestyle-admin.tsx` |
| **reality-admin** | Episode, Clip, PremiumPurchase CRUD | None (standalone) | - Full `reality-admin` module<br>- Frontend: `reality-admin.tsx` |
| **creator-admin** (universe) | CreatorEarning, Subscription, Tip, PayoutRequest, MonetizationInsight CRUD | build on existing creators-proxy | - Extend creators-proxy into full admin module<br>- Frontend: creator-admin.tsx |

### Phase 3 Milestone
- ✅ All 5 modules implemented with full CRUD
- ✅ Cross-universe consistency verified
- ✅ Shared UI patterns from /packages/ui reused where possible

---

## Phase 4: Tier 4 Platform/Intelligence (Weeks 4-5)

### Goals: Platform services that enable the whole system

| Module | Key Endpoints | Dependencies | Deliverables |
|--------|--------------|--------------|-------------|
| **gateway-admin** | Route, RateLimit, CircuitBreaker, Upstream, Plugin, Certificate CRUD | May require api-gateway service updates | - Full `gateway-admin` module<br>- Backend with gateway service integration<br>- Frontend: `gateway-admin.tsx` |
| **analytics-admin** | Event, Funnel, Cohort, Segment, Report, Dashboard, Metric CRUD | May require analytics-service updates | - Full `analytics-admin` module<br>- Frontend with dashboards/reports<br>- Frontend: `analytics-admin.tsx` |
| **recommendation-admin** | Model, Feature, TrainingJob, Experiment, Recommendation, Feedback CRUD | May require recommendation-service updates | - Full `recommendation-admin` module<br>- Frontend with experiment tracking<br>- Frontend: `recommendation-admin.tsx` |
| **search-admin** | SearchIndex, SearchAnalytics, SearchCorrection, SearchSynonym, SearchFilter CRUD | May require search-service updates | - Full `search-admin` module<br>- Frontend with search management<br>- Frontend: `search-admin.tsx` |

### Phase 4 Milestone
- ✅ All 4 platform modules implemented with full CRUD
- ✅ API client extensions in `apps/admin/client/src/lib/api/admin.ts`
- ✅ Type-safe admin API types generated
- ✅ Documentation updated for all new endpoints

---

## Cross-Phase Dependencies & Ordering

### Hard Dependencies (must complete before):
1. **notification-admin campaigns** → requires `notification-admin` templates (Phase 1, already ✅)
2. **live-events-admin** → requires live-events-service API availability
3. **gateway-admin** → may require prisma schema updates in api-gateway service
4. **analytics-admin** → may require prisma schema updates in analytics-service
5. **recommendation-admin** → may require prisma schema updates in recommendation-service
6. **search-admin** → may require prisma schema updates in search-service

### Soft Dependencies (can parallelize):
- All universe modules (Phase 3) are standalone — can run in parallel
- All platform modules (Phase 4) can parallelize once their respective service APIs are stable
- reward-admin and referral-admin (Phase 1) are completely independent

### Recommended Parallelization Strategy:

| Sprint | Modules | Parallelization |
|--------|---------|-----------------|
| 1 | reward-admin, referral-admin, payment-gateways enhancement, wallet-management enhancement | 4 parallel sub-tasks |
| 2 | notification-admin campaigns, live-events-admin | 2 parallel sub-tasks |
| 3 | movie-admin, games-admin (Phase 3 start) | 2 parallel sub-tasks |
| 4 | sports-admin, comedy-admin, lifestyle-admin, reality-admin | 4 parallel sub-tasks |
| 5 | gateway-admin, analytics-admin, recommendation-admin, search-admin | 4 parallel sub-tasks |

---

## Deliverables Checklist per Module

### Backend (per module):
- [ ] `{module-name}.controller.ts` — `@nestjs/common` routes @Get/@Post/@Put/@Delete with proper HTTP status codes
- [ ] `{module-name}.service.ts` — Business logic, Prisma calls, error handling with logger
- [ ] `{module-name}.module.ts` — `@Module({ imports: [PrismaModule], providers: [] })`
- [ ] `dto/` — `create-{entity}.dto.ts`, `update-{entity}.dto.ts`, `{entity}.dto.ts`
- [ ] `interfaces/` — `{entity}-response.interface.ts`
- [ ] `{module-name}.controller.spec.ts` — Unit tests with 80%+ coverage
- [ ] Prisma schema updates (if needed) + migration generation

### Frontend (per module):
- [ ] `apps/admin/client/src/routes/{module-name}.tsx` — React Query hooks for CRUD
- [ ] Table/List view with pagination, search, filters
- [ ] Create/Edit modal forms with validation
- [ ] Bulk actions (where applicable)
- [ ] Proper error/loading/empty states
- [ ] Analytics events: view, submit, success, failure

### API Client (cross-module):
- [ ] `apps/admin/client/src/lib/api/admin.ts` — Add CRUD methods for new endpoints
- [ ] TypeScript interfaces for request/response types
- [ ] Re-export from `admin-types.ts`

### Testing (cross-cutting):
- [ ] Unit tests for all services (.spec.ts)
- [ ] Controller tests (.controller.spec.ts)
- [ ] E2E tests for critical CRUD paths
- [ ] TypeScript strict mode compliance across all new files

---

## Rollout & Feature Flag Strategy

### Gradual Rollout:
1. **Feature flags** for each new module behind `AdminFeatureFlag` toggle
2. **Canary release** — enable for internal users first, then beta, then production
3. **Migration script** to update production databases as needed

### Feature Flag Example:
```typescript
// .env feature flags
ADMIN_REWARD_ADMIN_ENABLED=true
ADMIN_REFERRAL_ADMIN_ENABLED=true
ADMIN_GATEWAY_ADMIN_ENABLED=false  // feature flagged
```

### Rollback Plan:
- Each module behind feature flag → can disable instantly
- Database migrations reversible via `prisma migrate rollback`
- Frontend routes guarded by feature flag checks

---

## Success Metrics

### Phase 1 Success:
- ✅ reward-admin: All CRUD operations functional, tests passing
- ✅ referral-admin: All CRUD operations functional, tests passing
- ✅ payment-gateways: Gateway entity CRUD without breaking existing configs
- ✅ wallet-management: Full payout request CRUD + existing limits preserved

### Phase 2-4 Success:
- ✅ 100% of admin modules have full CRUD (40/40 modules)
- ✅ Zero TypeScript strict mode violations
- ✅ All conversion screens fire analytics events (view, submit, success, failure)
- ✅ All pages have loading, empty, error, and success states
- ✅ Shared UI components from /packages/ui reused (no duplicate components)
- ✅ No hardcoded prices or secrets in admin panels
- ✅ Wallet/payment flows use shared services

### Overall Project Success:
- ✅ 100% admin CRUD coverage across all 29 microservices
- ✅ Consistent patterns across all universes (movie, games, sports, etc.)
- ✅ Platform services (gateway, analytics, recommendation, search) fully manageable
- ✅ Documentation and type coverage complete

---

## Estimated Effort per Phase

| Phase | Modules | Backend Hours | Frontend Hours | Test Hours | Total |
|-------|---------|---------------|----------------|------------|-------|
| 1 | 4 modules | 64 | 48 | 32 | 144 |
| 2 | 4 modules | 64 | 48 | 32 | 144 |
| 3 | 5 modules | 80 | 60 | 40 | 180 |
| 4 | 4 modules | 64 | 48 | 32 | 144 |
| **Total** | **17 modules** | **272** | **204** | **136** | **612 hours** |

*Note: 612 hours across 5 sprints = ~122 hours/sprint (≈ 3 weeks with 40h/week team). Can be accelerated with parallel sub-agents.*

---

## Next Steps (Approval Required)

Please review this roadmap and confirm:

1. **Approve the phase structure** — proceed with Phase 1 (reward-admin + referral-admin)?
2. **Adjust priority modules** — any modules you want moved up/down?
3. **Resource allocation** — team size, parallelization approach?
4. **Feature flag strategy** — approve the gradual rollout plan?
5. **Testing standards** — approve the 80% coverage target and test types?

Once approved, I can start implementing Phase 1 modules (reward-admin and referral-admin) with the established patterns from existing modules (auth-admin, subscription-admin as references).