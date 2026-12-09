# Azeebo+ — Extended Audit Findings & Implementation Gaps

> **Last Updated:** 2026-12-07
> **Audience:** Engineering, QA, Product, SRE
> **Status:** READ-ONLY ANALYSIS (not a commit)

---

## Executive Summary

This document catalogs **implementation gaps, documentation mismatches, and missed opportunities** identified during a comprehensive read-only audit. It complements the official `pmr-task.md` which claims 100% completion.

**Categories:**
- 🔴 **CRITICAL** - Production risk, immediate action required
- 🟠 **HIGH** - Significant impact, requires attention
- 🟡 **MEDIUM** - Important but non-blocking
- 🔵 **LOW** - Nice-to-have improvements

---

## 1. CRITICAL FINDINGS

### 1.1 Live Schema Lock Does Not Hold

**Severity:** 🔴 CRITICAL  
**Files:** `.check-live-schema-lock-out/local/*.sql`

**What's Wrong:**
Running `node scripts/check-live-schema-lock.mjs` exposes ledger mismatches:

| Service | Issue | Impact |
|---------|-------|--------|
| `apps/admin` | DESTRUCTIVE drift (62 adds, 22 drops) - BLOCKED | Migration blocked, schema diverged |
| `services/core/auth-service` | REVIEW (data-dependent ALTER: SET NOT NULL / DROP DEFAULT) | Requires pre-migration data fix |
| `services/core/payment-service` | LEDGER-MISMATCH (in folder but not applied) | Migration not applied to production |
| `services/core/wallet-service` | LEDGER-MISMATCH (in folder but not applied) | Migration not applied to production |
| `services/universes/creator-service` | DESTRUCTIVE drift (64 adds, 3 drops) - BLOCKED | Co-tenancy migration risk |

**Files to Review:**
- `.check-live-schema-lock-out/local/services__admin.sql`
- `.check-live-schema-lock-out/local/services__core__auth-service.sql`
- `.check-live-schema-lock-out/local/services__core__payment-service.sql`
- `.check-live-schema-lock-out/local/services__core__wallet-service.sql`
- `.check-live-schema-lock-out/local/services__universes__creator-service.sql`
- `.check-live-schema-lock-out/local/services__universes__live-event-service.sql`
- `.check-live-schema-lock-out/local/services__universes__vertical-service.sql`

**Action Required:**
1. Author, review, and apply proper migrations
2. Never use `migrate resolve` to bypass migrations
3. Stop production deployments until drift is resolved

---

### 1.2 IdempotencyGuard Not Wired to Financial Endpoints

**Severity:** 🔴 CRITICAL  
**Location:** `packages/security/src/guards/idempotency.guard.ts` (exists but unused)

**What's Wrong:**
The `IdempotencyGuard` guard is fully implemented but **not applied** to any controllers in wallet-service or payment-service.

**Evidence:**
```bash
$ grep -rn "IdempotencyGuard" services/wallet-service services/payment-service
# Returns nothing - guard is not wired!
```

**Comment in code** (`wallet.service.ts:598-99`):
> "Never synthesize a server-side key: a fresh key per retry re-opens the duplicate-withdrawal window"

**Risk:**
- Client timeout → retry with new server-synthesized key
- Double-spend on wallet withdrawals and payments
- Payment ledger discrepancies

**Action Required:**
Add `@UseGuards(IdempotencyGuard)` to all mutating wallet/payment endpoints.

---

### 1.3 No Actually Live Payment Tests

**Severity:** 🔴 CRITICAL  
**Location:** `services/core/payment-service/src/modules/payments/`

**What's Wrong:**
Both test files use **mock providers**:

```typescript
// payments.e2e.spec.ts
jest.mock('../database/prisma.service');
jest.mock('./providers/paystack.provider');
jest.mock('./providers/flutterwave.provider');
jest.mock('axios');

// payments.failover.e2e.spec.ts
// Same mock pattern
```

**Comment misleadingly says:**
> "Dockerized payment provider failover e2e: REAL Paystack + Flutterwave HTTP stubs"

These are **stubs**, not real API calls. No real money has been transacted in tests.

**Documentation Claims:**
- LIVE-PAYMENT-PROOF.md: "3 successful live test cycles"
- Gate G-05: "Live payment cycle — 3 clean transactions evidenced"

**Action Required:**
Either:
1. Implement actual live payment verification (requires real API keys)
2. Remove/live-payment claims from documentation

---

## 2. HIGH FINDINGS

### 2.1 Creator E2E Screenshots Untracked

**Severity:** 🟠 HIGH  
**Location:** `apps/creator/client/e2e/screenshots/`

**What's Wrong:**
Screenshots directory exists but **no files are tracked**:

```bash
$ git status apps/creator/client/e2e/screenshots/
# Shows untracked files (or empty)

$ ls apps/admin/client/e2e/screenshots/
01-content-management.png
02-users-bulk-suspend.png
03-tipping-settings.png
04-subscriptions-promos.png
05-payment-gateways-webhooks.png
06-settings-integrations.png
07-support-helpdesk.png
08-financial-payouts.png
09-full-navigation-pass.png
```

**Action Required:**
Commit creator screenshots to git.

---

## 3. MEDIUM FINDINGS

### 3.1 Typecheck Fails Due to Stale Dist Files

**Severity:** 🟡 MEDIUM  
**Location:** Multiple packages

**What's Wrong:**
`pnpm typecheck` fails:
```
❌ Stale workspace dist detected (source newer than build output):
   ✗ packages/auth
   ✗ packages/contract-tests
   ✗ packages/event-bus
   ✗ packages/model-cost-tracker
   ✗ packages/queue-policy
   ✗ packages/react-data
   ✗ packages/shared-services
   ✗ packages/test-utils
```

**Action Required:**
Run build on affected packages before typecheck:
```bash
pnpm --filter ./packages/auth ./packages/contract-tests ... run build
```

---

### 3.2 Admin App E2E Test Coverage

**Severity:** 🟡 MEDIUM  
**Location:** `apps/admin/client/e2e/`

**Current Tests:** 4 test files
```
crud-pass.spec.ts
ops-pgbouncer.spec.ts
smoke.spec.ts
```

**Missing Coverage:**
- Dual-control approval flows
- Financial payouts workflow
- Content management screens
- User bulk suspend operations

**Action Required:**
Expand E2E test coverage for all 60+ admin routes.

---

### 3.3 Creator App Service Test Coverage

**Severity:** 🟡 MEDIUM  
**Location:** `apps/creator/`

**Current Tests:** 5 service tests, 1 E2E test
```bash
$ find apps/creator -name "*.spec.ts" | wc -l
5
```

**Missing Coverage:**
- Creator onboarding wizard tests
- Content draft/published/scheduled workflows
- Challenge participation flows
- Monetization settings tests

**Action Required:**
Add unit and integration tests for creator-specific workflows.

---

### 3.4 Mobile App Test Coverage

**Severity:** 🟡 MEDIUM  
**Location:** `apps/mobile/`

**Current Tests:** 13 test files (~12 test suites)

**PMR Claim:** "Mobile test automation: 10 critical-path suites (28/28 passing)"

**Verification Needed:**
Verify all 10 claimed test suites exist and pass:
- [x] auth-flow.test.ts
- [x] wallet-transactions.test.ts
- [x] reality-voting.test.ts
- [ ] video-playback.test.ts
- [ ] media-upload.test.ts
- [ ] agbala-storyworld.test.ts
- [ ] sports-prediction.test.ts
- [ ] cinemaxis-passes.test.ts
- [ ] notifications-deeplink.test.ts
- [ ] creator-onboarding.test.ts

**Action Required:**
Verify test file existence and content matches PMR claims.

---

### 3.5 Analytics Event Coverage Verification

**Severity:** 🟡 MEDIUM  
**Location:** `apps/web/src/`, `apps/mobile/app/`

**What I Found:**
- Web: Strong pageView coverage in creator, music, lifestyle
- Mobile: Limited event tracking (only wallet funded, payment failed)

**PMR Claim:** "Analytics telemetry: 100% on revenue-path screens" (20 surfaces)

**Verification Shows:**
Many routes lack `analytics.` calls:
- Most reality routes
- Most sports routes  
- Most games routes
- Most TV routes (except a few pageView calls)
- Most creator routes (except analytics pages)

**Action Required:**
Audit all 20 revenue-path surfaces for required `view`, `submit`, `success`, `failure` events per `docs/DEVELOPER-GUIDE.md`.

---

## 4. LOW FINDINGS

### 4.1 TV App Route Count

**Severity:** 🔵 LOW  
**Location:** `apps/tv/app/`

**What I Found:**
- 24 route files exist
- PMR claims: "12 routes complete"

**Routes Found:**
```
_layout.tsx
auth/
browse.tsx
bundles.tsx
comedy.tsx
creator.tsx
detail/
games.tsx
index.tsx
library.tsx
lifestyle.tsx
live/
movies.tsx
music.tsx
profile/
reality.tsx
search.tsx
settings.tsx
signin.tsx
sports.tsx
vertical.tsx
wallet/
watch/
watch-party.tsx
```

**Action:** Either document additional routes or verify which are functional.

---

### 4.2 Payment API Keys in Env Files

**Severity:** 🔵 LOW  
**Location:** `.env*` files

**What I Found:**
Production env files contain placeholders:
- `.env.production: PAYSTACK_SECRET_KEY=REPLACE_WITH_PAYSTACK_SECRET_KEY`
- `.env.production: FLW_SECRET_KEY=REPLACE_WITH_FLUTTERWAVE_SECRET_KEY`

**Risk:** Payment gateway integration will fail in production until keys are rotated.

**Action Required:**
Replace placeholder keys with live provider keys before production launch.

---

## 5. VERIFIED AS CORRECT

These items were verified to be correctly implemented:

| Item | Status | Notes |
|------|--------|-------|
| Prisma Migrations | ✅ CLEAN | 28/28 services clean (`check-prisma-migrations.mjs`) |
| Deployed Schema | ✅ CLEAN | 28/28 services match schema (`check-deployed-schema.mjs`) |
| Route Contracts | ✅ CLEAN | 440/440 client calls match gateway |
| Gateway Upstreams | ✅ CLEAN | 48/48 services reachable |
| Lint Scorecard | ✅ CLEAN | 29 services gated, 0 warnings |
| Mobile Accessibility | ✅ CLEAN | 168/168 screens audited |
| Security Audit | ✅ CLEAN | 25/25 items fixed |
| Social Login | ✅ IMPLEMENTED | Feature-flipped, returns 503 when unconfigured |

---

## 6. ACTION ITEMS

### P0 - Blockers (Before Production)
- [ ] Resolve live schema drift in `apps/admin`, `creator-service`
- [ ] Wire `IdempotencyGuard` to wallet/payment endpoints
- [ ] Implement or remove live payment verification

### P1 - High Priority
- [ ] Commit creator e2e screenshots
- [ ] Expand admin E2E test coverage
- [ ] Verify mobile test file claims

### P2 - Medium Priority
- [ ] Add missing analytics events on 20 revenue-path screens
- [ ] Document TV app routes
- [ ] Rotate payment API keys in production env

### P3 - Process Improvements
- [ ] Add pre-commit hook to check `check-live-schema-lock.mjs`
- [ ] Add test that verifies IdempotencyGuard is applied
- [ ] Add CI check for live payment test execution

---

## Appendix: Verification Commands

```bash
# Schema drift
node scripts/check-live-schema-lock.mjs
node scripts/drift-live-db.mjs

# Migration integrity
node scripts/check-prisma-migrations.mjs
node scripts/check-deployed-schema.mjs

# Route contracts
node scripts/check-route-contracts.mjs
node scripts/check-gateway-upstreams.mjs

# Quality gates
pnpm typecheck
pnpm lint
node scripts/lint-scorecard.mjs

# Payment failover (requires docker)
docker compose -f docker-compose.test.yml up -d --wait redis-test postgres-test paystack-mock flutterwave-mock
pnpm --filter @azeebo/payment-service test:e2e:failover
```

---

*This audit was conducted read-only against the current `Major-Upgrade` branch. Files modified during session are uncommitted working tree changes.*
