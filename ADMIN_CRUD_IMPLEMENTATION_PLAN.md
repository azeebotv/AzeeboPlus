# Admin CRUD Implementation Plan - Complete Platform Coverage

## Overview
Implementing ~80+ missing CRUD endpoints across 29 services to achieve 100% admin coverage.

## Phase 1: Tier 1 Critical (Revenue/Operations) - Week 1-2

### 1.1 auth-service CRUD (NEW MODULE)
**Backend**: `apps/admin/src/modules/auth-admin/`
- Models: UserSession, Device, MFASecret, SocialAuth, DeviceLink, PasswordReset, EmailVerification, OTP
- Endpoints: CRUD for sessions, devices, MFA, social auth, device links, password resets, email verifications, OTPs
- Frontend: `apps/admin/client/src/routes/auth-admin.tsx`

### 1.2 payment-service CRUD (EXTEND payment-gateways)
**Backend**: `apps/admin/src/modules/payment-gateways/` (extend)
- Models: FraudRule, ProviderConfig, WebhookConfig, PaymentProvider
- Endpoints: CRUD for fraud rules, provider configs, webhook management
- Frontend: Extend `payment-gateways.tsx`

### 1.3 wallet-service CRUD (EXTEND wallet-management)
**Backend**: `apps/admin/src/modules/wallet-management/` (extend)
- Models: LedgerEntry, WalletLimit, TransactionFilter
- Endpoints: Ledger entries CRUD, transaction filters, wallet limits
- Frontend: Extend `wallets.tsx`

### 1.4 subscription-service CRUD (EXTEND subscription-admin)
**Backend**: `apps/admin/src/modules/subscription-admin/` (extend)
- Models: PromoCode, Bundle, PayoutRequest, SubscriptionPlan
- Endpoints: Promo codes CRUD, bundles CRUD, payouts CRUD
- Frontend: Extend `subscriptions.tsx`

### 1.5 creator-service CRUD (EXTEND creators-proxy)
**Backend**: `apps/admin/src/modules/creators-proxy/` (extend)
- Models: CreatorEarning, Subscription, Tip, PayoutRequest, MonetizationInsight
- Endpoints: Earnings CRUD, subscriptions CRUD, tips CRUD, payouts CRUD, insights
- Frontend: Extend `creators.tsx`

## Phase 2: Tier 2 High (Content/Engagement) - Week 2-3

### 2.1 content-service CRUD (EXTEND content-management)
**Backend**: `apps/admin/src/modules/content-management/` (extend)
- Models: MediaAsset, ContentRelationship, ReleaseWindow, AIProvenance, RightsClearance
- Endpoints: Media assets CRUD, content relationships CRUD, release windows CRUD
- Frontend: Extend `content.tsx`

### 2.2 reward-service CRUD (NEW MODULE)
**Backend**: `apps/admin/src/modules/reward-admin/`
- Models: Level, Badge, Mission, MissionReward, MissionCompletion, Reward, RewardRedemption, PointsLedger, RewardAccount
- Endpoints: Full CRUD for all reward models
- Frontend: `rewards-admin.tsx` (replace rewards.tsx)

### 2.3 referral-service CRUD (NEW MODULE)
**Backend**: `apps/admin/src/modules/referral-admin/`
- Models: Referral, ReferralConfig, ReferralCode, ReferralReward
- Endpoints: Full CRUD for all referral models
- Frontend: `referrals-admin.tsx` (replace referrals.tsx)

### 2.3 notification-service CRUD (EXTEND notification-admin)
**Backend**: `apps/admin/src/modules/notification-admin/` (extend)
- Models: Campaign, Schedule, ChannelConfig, Template
- Endpoints: Campaigns CRUD, schedules CRUD, channel configs CRUD
- Frontend: Extend `notifications.tsx`

### 2.4 live-event-service CRUD (EXTEND live-events-proxy)
**Backend**: `apps/admin/src/modules/live-events-proxy/` (extend)
- Models: Ticket, TicketTier, PPVPurchase, Stream, Schedule
- Endpoints: Tickets CRUD, tiers CRUD, PPV CRUD, streams CRUD, schedules CRUD
- Frontend: Extend `live-events.tsx`

## Phase 3: Tier 3 Medium (Universe Operations) - Week 3-4

### 3.1 Universe Services CRUD (NEW MODULES)
Each needs: backend module + frontend route

| Service | Models | Priority |
|---------|--------|----------|
| movie-service | Movie, Series, Episode, Season, Genre, Cast, Crew, Rating, Watchlist | High |
| games-service | Game, Challenge, Question, GameSession, ScoreEntry, Tournament, TournamentPrize, TournamentEntry, TournamentMatch | High |
| sports-service | Event, League, Team, Player, Match, Standing, Statistic, Highlight | High |
| comedy-service | Special, Series, Episode, Comedian, Rating, Watchlist | Medium |
| lifestyle-service | Partner, Offer, Place, Category, MusicTrack, MusicArtist, MusicGenre | Medium |
| reality-service | Episode, Clip, PremiumPurchase | Medium |
| creator-service | CreatorEarning, Subscription, Tip, PayoutRequest, MonetizationInsight | High |

## Phase 4: Tier 4 Platform/Intelligence - Week 4-5

### 4.1 Platform Services CRUD
| Service | Models | Module |
|---------|--------|--------|
| api-gateway | Route, RateLimit, CircuitBreaker, Upstream, Plugin, Certificate | gateway-admin |
| analytics-service | Event, Funnel, Cohort, Segment, Report, Dashboard, Metric | analytics-admin |
| recommendation-service | Model, Feature, TrainingJob, Experiment, Recommendation, Feedback | recommendation-admin |
| search-service | SearchIndex, SearchAnalytics, SearchCorrection, SearchSynonym, SearchFilter | search-admin |

### 4.2 Operations Services CRUD
| Service | Models | Module |
|---------|--------|--------|
| moderation-service | Rule, Queue | moderation (extend) |
| queue-service | Schedule, RetryPolicy | ops (extend) |
| support-service | Category, SLA, Template, KnowledgeBase | support-admin (extend) |

## Implementation Standards

### Backend Module Structure
```
apps/admin/src/modules/{module-name}/
├── {module-name}.controller.ts
├── {module-name}.service.ts
├── {module-name}.module.ts
├── dto/
│   ├── create-{model}.dto.ts
│   ├── update-{model}.dto.ts
│   └── {model}.dto.ts
├── interfaces/
│   └── {model}-response.interface.ts
└── {module-name}.controller.spec.ts
```

### Frontend Route Structure
```
apps/admin/client/src/routes/{module-name}.tsx
├── Types matching backend DTOs
├── React Query hooks for CRUD
├── Table/List view with pagination, search, filters
├── Create/Edit modal forms
├── Bulk actions (where applicable)
└── Proper error/loading/empty states
```

### API Client Extension
```
apps/admin/client/src/lib/api/admin.ts
├── Add CRUD methods for new endpoints
├── TypeScript interfaces for request/response
└── Re-export from admin-types.ts
```

## Database Migrations
- Each new module may require Prisma schema updates
- Run `npx prisma migrate dev --name {feature}` after schema changes
- Update `_prisma_migrations` table tracking

## Testing Requirements
- Unit tests for services (`.spec.ts`)
- Controller tests (`.controller.spec.ts`)
- E2E tests for critical paths
- Frontend component tests

## Rollout Order
1. Tier 1 Critical (auth, payment, wallet, subscription, creator) - Immediate
2. Tier 2 High (content, reward, referral, notification, live-event) - Week 2
3. Tier 3 Medium (universe services) - Week 3
4. Tier 4 Platform (gateway, analytics, recommendation, search) - Week 4

## Dependencies
- Prisma schema must be updated before backend implementation
- Frontend routes depend on backend API availability
- Feature flags for gradual rollout
- Migration scripts for production deployment