# Playwright QA Audit Plan

## Phase 1: Infrastructure Setup

- [ ] Check API Gateway service running on port 3013
- [ ] Start API Gateway if not running
- [ ] Configure payment gateway API keys
- [ ] Verify all backend services are responsive
- [ ] Create valid test user accounts (admin, creator)
- [ ] Verify disk space on media service

## Phase 2: Route Inventory & Documentation - IN PROGRESS

**Web App Routes Discovered:**
- 140+ pages identified from Next.js App Router
- 39 dynamic route pages with `[id]`, `[slug]`, `[code]` parameters
- Key directories: `/app/home`, `/app/auth`, `/app/reality`, `/app/movies`, `/app/games`, `/app/music`, `/app/lifestyle`, `/app/watch`, `/app/vote`, `/app/rewards`, `/app/subscription`, `/app/messages`

**Dynamic Route Structure:**
- 39 pages with URL parameters - see route analysis for full list
- Includes: reality-show pages, movie details, games tournaments, music tracks, etc.

**Admin Routes Discovered:**
- 102 routes total in App.tsx
- Nested directories: `/ops/`, `/subscriptions/`
- Missing route definitions identified in App.tsx (see findings below)

### Web App Routes (140+ pages)

#### Core Pages
- [ ] Document homepage `/`
- [ ] Document `/browse/[universe]` routes
- [ ] Document `/categories`
- [ ] Document `/search`
- [ ] Document `/leaderboard`
- [ ] Document `/recommendations`
- [ ] Document `/wallet`
- [ ] Document `/profile`
- [ ] Document `/settings`
- [ ] Document `/notifications`
- [ ] Document `/messages`
- [ ] Document `/rewards`
- [ ] Document `/tipping`
- [ ] Document `/subscription`
- [ ] Document `/support`

#### Authentication Pages
- [ ] Document `/auth/login`
- [ ] Document `/auth/register`
- [ ] Document `/auth/forgot-password`
- [ ] Document `/auth/reset-password`
- [ ] Document `/auth/otp-verification`
- [ ] Document `/auth/role-selection`
- [ ] Document `/auth/profile-setup`
- [ ] Document `/auth/expired-session`
- [ ] Document `/unauthorized`
- [ ] Document `/forbidden`
- [ ] Document `/offline`
- [ ] Document `/maintenance`

#### Content Pages by Universe
- [ ] Document Reality routes: `/reality/[showName]`, `/reality/shows/[id]`, etc.
- [ ] Document Movie routes: `/movies`, `/movies/[id]`
- [ ] Document Comedy routes: `/comedy/[slug]`, `/comedy/comedians/[id]`
- [ ] Document Sports routes: `/sports/[slug]`, `/sports/fixtures/[id]`
- [ ] Document Games routes: `/games`, `/games/[slug]`, `/games/tournaments/[id]`
- [ ] Document Music routes: `/music`, `/music/artists/[id]`, `/music/tracks/[id]`
- [ ] Document Lifestyle routes: `/lifestyle/[slug]`, `/lifestyle/offers/[id]`
- [ ] Document Creator routes: `/creator`, `/creator/drafts`, `/creator/published`
- [ ] Document Live routes: `/live/[id]`, `/live/event/[id]`

#### Dynamic Routes
- [ ] Document `/watch/[id]`
- [ ] Document `/vote`
- [ ] Document `/vertical/[slug]`
- [ ] Document `/aou/[slug]`
- [ ] Document `/prediction/[id]`
- [ ] Document `/rewards/[id]`
- [ ] Document `/vertical-title/[id]`
- [ ] Document `/bundles/[id]`

### Admin Dashboard Routes (102 routes)

#### Dashboard Modules
- [ ] Document `/users` and `/users/:id`
- [ ] Document `/content` and `/content/:id`
- [ ] Document `/movies` and `/movies-admin`
- [ ] Document `/reality` and `/reality-admin`
- [ ] Document `/comedy` and `/comedy-admin`
- [ ] Document `/sports` and `/sports-admin`
- [ ] Document `/games` and `/games-admin`
- [ ] Document `/music` and `/music-admin`
- [ ] Document `/lifestyle` and `/lifestyle-admin`
- [ ] Document `/creators`

#### Financial Modules
- [ ] Document `/wallets` and `/wallets/:id`
- [ ] Document `/financial`
- [ ] Document `/payment-gateways`
- [ ] Document `/subscriptions`
- [ ] Document `/bundles`

#### User Management
- [ ] Document `/user-detail/:id`
- [ ] Document `/creators`
- [ ] Document `/moderation`
- [ ] Document `/audit-logs`

#### Content Management
- [ ] Document `/content-manager`
- [ ] Document `/content-review`
- [ ] Document `/movies/[id]`
- [ ] Document `/vertical-series`
- [ ] Document `/menus`
- [ ] Document `/merchandise`

#### System Modules
- [ ] Document `/feature-flags`
- [ ] Document `/feature-flags/global`
- [ ] Document `/settings`
- [ ] Document `/analytics`
- [ ] Document `/reports`
- [ ] Document `/reports/builder`
- [ ] Document `/rewards` and `/rewards-admin`
- [ ] Document `/referrals` and `/referral-admin`
- [ ] Document `/notifications` and `/notifications-admin`
- [ ] Document `/announcements`
- [ ] Document `/agbala` and `/agbala/storyworlds/:id`
- [ ] Document `/live-events` and `/live-events-admin`
- [ ] Document `/rewards` and `/reward-admin`
- [ ] Document `/tipping`
- [ ] Document `/support`
- [ ] Document `/agents`
- [ ] Document `/ops`
- [ ] Document `/system-health`
- [ ] Document `/service-health`
- [ ] Document `/performance-monitor`
- [ ] Document `/rate-limits`
- [ ] Document `/risk-engine`
- [ ] Document `/capacity-ledger`
- [ ] Document `/task-router`
- [ ] Document `/dual-control`
- [] Document `/talent-clearance`
- [ ] Document `/lifestyle-guides`
- [ ] Document `/music`
- [ ] Document `/storyworld-detail`
- [ ] Document `/partner-banks`
- [ ] Document `/cost-dashboard`
- [ ] Document `/auth-admin`

### Creator Dashboard Routes (16 routes)

- [ ] Document `/login`
- [ ] Document `/` (Dashboard)
- [ ] Document `/overview`
- [ ] Document `/analytics`
- [ ] Document `/content`
- [ ] Document `/content-manager`
- [ ] Document `/content/[id]`
- [ ] Document `/upload`
- [ ] Document `/earnings` and `/earnings/[id]`
- [ ] Document `/subscribers`
- [ ] Document `/monetization`
- [ ] Document `/payouts`
- [ ] Document `/challenges` and `/challenges/:id`
- [ ] Document `/profile`
- [ ] Document `/settings`
- [ ] Document `/drafts`
- [ ] Document `/published`

## Phase 3: Authentication Testing

### Web App Authentication
- [ ] Test login page renders correctly
- [ ] Test invalid credentials show error
- [ ] Test empty form validation
- [ ] Test password visibility toggle
- [ ] Test "Forgot password" flow
- [ ] Test registration flow
- [ ] Test OTP verification
- [ ] Test profile setup after registration
- [ ] Test role selection
- [ ] Test session persistence
- [ ] Test logout flow
- [ ] Test protected route redirects

### Admin Authentication
- [ ] Test admin login page
- [ ] Test admin invalid credentials
- [ ] Test admin session handling
- [ ] Test admin logout

### Creator Authentication
- [ ] Test creator login page
- [ ] Test creator invalid credentials
- [ ] Test creator session handling

## Phase 4: UI/UX Testing

### Visual Regression Tests
- [ ] Homepage layout
- [ ] Login page
- [ ] Register page
- [ ] Dashboard pages
- [ ] Admin dashboard
- [ ] Creator dashboard
- [ ] Settings pages
- [ ] Content pages
- [ ] Responsive breakpoints (mobile, tablet, desktop)

### Design System Compliance
- [ ] Check typography consistency
- [ ] Check color palette adherence
- [ ] Check spacing and padding
- [ ] Check button styling
- [ ] Check form field styling
- [ ] Check card layouts

## Phase 5: Functional Testing

### Homepage & Navigation
- [ ] Test homepage loads
- [ ] Test navigation menu
- [ ] Test sidebar behavior
- [ ] Test footer links
- [ ] Test search functionality

### Content Browsing
- [ ] Test content listing
- [ ] Test content detail pages
- [ ] Test content filtering
- [ ] Test pagination
- [ ] Test search within content

### Wallet Features
- [ ] Test wallet balance display
- [ ] Test transaction history
- [ ] Test withdrawal flow
- [ ] Test transfer flow

### Voting & Rewards
- [ ] Test voting functionality
- [ ] Test rewards redemption
- [ ] Test referral system

### Payments
- [ ] Test wallet funding (mock payment)
- [ ] Test subscription flow (mock)
- [ ] Test tipping flow

## Phase 6: Admin CRUD Operations

### Users Module
- [ ] Test user listing
- [ ] Test user search/filter
- [ ] Test user detail view
- [ ] Test user edit
- [ ] Test user deletion

### Content Module
- [ ] Test content listing
- [ ] Test content filtering by universe
- [ ] Test content edit
- [ ] Test content deletion
- [ ] Test bulk actions

### Financial Module
- [ ] Test wallet management
- [ ] Test transaction listing
- [ ] Test payment gateway settings
- [ ] Test subscription management
- [ ] Test payout processing

## Phase 7: Role-Based Access Control

- [ ] Test user cannot access admin routes
- [ ] Test creator cannot access user management
- [ ] Test admin can access all routes
- [ ] Test direct URL access to restricted routes
- [ ] Test unauthorized API requests blocked

## Phase 8: API Integration Testing

- [ ] Test login API response
- [ ] Test content API responses
- [ ] Test wallet API responses
- [ ] Test user profile API
- [ ] Test search API
- [ ] Test rewards API
- [ ] Test notifications API

## Phase 9: Error State Testing

- [ ] Test 404 page display
- [ ] Test 500 error handling
- [ ] Test network error handling
- [ ] Test empty states
- [ ] Test loading states

## Phase 10: Cross-Browser Testing

- [ ] Test Chrome (Desktop)
- [ ] Test Firefox (Desktop)
- [ ] Test Safari (Desktop)
- [ ] Test Mobile Chrome
- [ ] Test Mobile Safari

## Phase 11: Mobile Responsiveness

- [ ] Test desktop (1920×1080)
- [ ] Test laptop (1366×768)
- [ ] Test tablet (768×1024)
- [ ] Test phone (390×844)
- [ ] Test small mobile (360×800)

## Phase 12: Accessibility Testing

- [ ] Test screen reader navigation
- [ ] Test keyboard navigation
- [ ] Test color contrast
- [ ] Test focus indicators
- [ ] Test alt text on images

## Phase 13: Security Testing

- [ ] Test XSS prevention
- [ ] Test CSRF protection
- [ ] Test authentication bypass attempts
- [ ] Test SQL injection (via forms)
- [ ] Test session fixation

## Phase 14: Performance Testing

- [ ] Test page load times
- [ ] Test API response times
- [ ] Test images optimization
- [ ] Test lazy loading
- [ ] Test caching headers

## Phase 15: Analytics & Events

- [ ] Verify page view events track
- [ ] Verify button click events track
- [ ] Verify form submission events track
- [ ] Verify error events track

## Phase 16: Test Execution

### Run Tests
- [ ] Run auth tests
- [ ] Run flow tests
- [ ] Run admin tests
- [ ] Run creator tests
- [ ] Run visual regression tests

### Generate Artifacts
- [ ] Capture screenshots
- [ ] Generate traces for failures
- [ ] Collect console logs
- [ ] Download network logs
- [ ] Save test results

## Phase 17: Issue Documentation

For each failing test:
- [ ] Document the issue
- [ ] Assign severity (Critical/High/Medium/Low)
- [ ] Provide reproduction steps
- [ ] Provide expected vs actual behavior
- [ ] Suggest fix

## Completion Checklist

- [ ] All routes documented
- [ ] Authentication tested
- [ ] UI/UX verified
- [ ] Functional tests complete
- [ ] Admin CRUD tested
- [ ] RBAC tested
- [ ] API integration verified
- [ ] Error states tested
- [ ] Cross-browser compatible
- [ ] Mobile responsive
- [ ] Accessible
- [ ] Secure
- [ ] Performant
- [ ] Analytics working
- [ ] All tests run
- [ ] Artifacts generated
- [ ] Issues documented
- [ ] Final report generated