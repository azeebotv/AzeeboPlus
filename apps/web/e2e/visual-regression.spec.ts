/**
 * Visual Regression Tests
 *
 * Takes screenshots of key pages and compares them to baseline.
 * Run: npx playwright test e2e/visual-regression.spec.ts --project=chromium
 */
import type { Page } from '@playwright/test';
import { test, expect } from '@playwright/test';

/* ── Test Data ──────────────────────────────────────────────────────────────── */

const MOCK_USER = {
  id: 'test-user-1',
  email: 'test@azeeboplus.com',
  name: 'Test User',
  displayName: 'TestUser',
  role: 'user',
};

const MOCK_SLIDES = [
  { id: 'slide-1', title: 'The Lagos Heist', description: 'An adrenaline-fueled chase.', duration: 7200, thumbnail: '/placeholder-hero.png', universe: { id: 'u-1', name: 'Movie', icon: '🎬' } },
  { id: 'slide-2', title: 'Naija Comedy Fest', description: 'Top stand-up comedians.', duration: 3600, thumbnail: '/placeholder-hero.png', universe: { id: 'u-2', name: 'Comedy', icon: '😂' } },
];

const MOCK_CONTENT_ITEMS = [
  { id: 'content-1', title: 'Super Eagles Documentary', description: 'The journey to the cup.', duration: 5400, thumbnail: '/placeholder-thumb.png', universe: { id: 'u-3', name: 'Sports', icon: '⚽' } },
  { id: 'content-2', title: 'BBN All Stars', description: 'Highlights from the house.', duration: 4800, thumbnail: '/placeholder-thumb.png', universe: { id: 'u-4', name: 'Reality', icon: '📺' } },
];

const MOCK_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LXVzZXItMSIsImVtYWlsIjoidGVzdEBhemVlYm9wbHVzLmNvbSIsInJvbGUiOiJ1c2VyIn0.mock_signature';

/* ── Helpers ────────────────────────────────────────────────────────────────── */

async function setupMocks(page: import('@playwright/test').Page) {
  // Cookie consent mock
  await page.addInitScript(() => {
    localStorage.setItem('azeebo_cookie_consent', JSON.stringify({ necessary: true, analytics: true, marketing: true, timestamp: new Date().toISOString(), version: '1.0' }));
    if (typeof navigator !== 'undefined') {
      try { navigator.sendBeacon = () => true; } catch {}
    }
  });

  // Content/home APIs
  await page.route(/\/api\/v1\/content\/home($|\?)/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { trending: MOCK_SLIDES, recommended: MOCK_CONTENT_ITEMS, latest: MOCK_CONTENT_ITEMS } }) });
  });
  await page.route(/\/api\/v1\/content\/home-feed/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { trending: MOCK_SLIDES, recommended: MOCK_CONTENT_ITEMS, latest: MOCK_CONTENT_ITEMS } }) });
  });
  await page.route(/\/api\/v1\/content\/(featured-slides|slides)/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: MOCK_SLIDES }) });
  });
  await page.route(/\/api\/v1\/content\/trending/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: MOCK_SLIDES }) });
  });
  await page.route(/\/api\/v1\/content\/new-releases/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: MOCK_CONTENT_ITEMS }) });
  });
  await page.route(/\/api\/v1\/content\/popular(-region)?/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: MOCK_CONTENT_ITEMS }) });
  });
  await page.route(/\/api\/v1\/content(\?|$)/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { items: MOCK_CONTENT_ITEMS, total: 2 } }) });
  });

  // Public settings
  await page.route(/\/api\/v1\/public\/settings/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [{ key: 'site_name', value: 'Azeebo+' }] }) });
  });

  // Feature flags
  await page.route(/\/feature-flags\/bootstrap/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { flags: [
      { key: 'web_recommendations_rail', enabled: true },
      { key: 'web_new_home', enabled: true },
    ], generatedAt: new Date().toISOString(), evaluatedFor: 'user' }}) });
  });
  await page.route(/\/api\/v1\/feature-flags/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: [
      { key: 'web_recommendations_rail', enabled: true },
      { key: 'web_new_home', enabled: true },
    ]}) });
  });

  // User API
  await page.route(/\/api\/v1\/users\/me/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: MOCK_USER }) });
  });

  // Auth APIs
  await page.route(/\/api\/v1\/auth\/refresh/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { access_token: MOCK_JWT, refresh_token: 'test-refresh-token' } }) });
  });
  await page.route(/\/(api\/v1\/auth|auth)\/login/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { access_token: MOCK_JWT, refresh_token: 'test-refresh-token', user: MOCK_USER } }) });
  });
  await page.route(/\/api\/auth\/(set-cookie|cookie|clear-cookie|refresh-cookie)/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', headers: { 'Set-Cookie': 'azeebo_web_auth=test-user-1; Path=/; SameSite=Strict' }, body: JSON.stringify({ success: true }) });
  });

  // Analytics
  await page.route(/\/api\/v1\/analytics/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true }) });
  });

  // Wallet
  await page.route(/\/api\/v1\/wallet/, async route => {
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, data: { balance: 10000, currency: 'NGN', pendingBalance: 0, transactions: [] } }) });
  });
}

/* Simulate authentication by setting localStorage + auth cookie */
async function simulateAuth(page: import('@playwright/test').Page) {
  await page.context().addCookies([{ name: 'azeebo_web_auth', value: 'test-user-1', domain: 'localhost', path: '/', httpOnly: false, secure: false, sameSite: 'Lax' as const }]);
  await page.addInitScript(({ user, token }) => {
    const cookies = document.cookie ? document.cookie.split(';') : [];
    const hasAuth = cookies.some(c => { const [k, v] = c.trim().split('='); return k === 'azeebo_web_auth' && Boolean(v); });
    if (hasAuth) {
      localStorage.setItem('azeebo_access_token', token);
      localStorage.setItem('azeebo_refresh_token', 'test-refresh-token');
      localStorage.setItem('azeebo_user', JSON.stringify(user));
    }
  }, { user: MOCK_USER, token: MOCK_JWT });
}

/* ── Guest Pages ────────────────────────────────────────────────────────────── */

test.describe('Visual Regression — Guest Pages', () => {
  test.beforeEach(async ({ page }) => {
    await setupMocks(page);
  });

  test('homepage screenshot', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('homepage.png', { maxDiffPixelRatio: 0.01 });
  });

  test('login page screenshot', async ({ page }) => {
    await page.goto('/auth/login');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot('login.png', { maxDiffPixelRatio: 0.01 });
  });

  test('register page screenshot', async ({ page }) => {
    await page.goto('/auth/register');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot('register.png', { maxDiffPixelRatio: 0.01 });
  });

  test('browse page screenshot', async ({ page }) => {
    await page.goto('/browse');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('browse-guest.png', { maxDiffPixelRatio: 0.01 });
  });
});

/* ── Authenticated Pages ────────────────────────────────────────────────────── */

test.describe('Visual Regression — Authenticated Pages', () => {
  test.beforeEach(async ({ page }) => {
    await setupMocks(page);
    await simulateAuth(page);
  });

  test('home page screenshot', async ({ page }) => {
    await page.goto('/home');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('home-authenticated.png', { maxDiffPixelRatio: 0.01 });
  });

  test('wallet page screenshot', async ({ page }) => {
    await page.goto('/wallet');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('wallet.png', { maxDiffPixelRatio: 0.01 });
  });

  test('profile page screenshot', async ({ page }) => {
    await page.goto('/profile');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('profile.png', { maxDiffPixelRatio: 0.01 });
  });

  test('settings page screenshot', async ({ page }) => {
    await page.goto('/settings');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('settings.png', { maxDiffPixelRatio: 0.01 });
  });

  test('search page screenshot', async ({ page }) => {
    await page.goto('/search');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('search.png', { maxDiffPixelRatio: 0.01 });
  });

  test('music page screenshot', async ({ page }) => {
    await page.goto('/music');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('music.png', { maxDiffPixelRatio: 0.01 });
  });

  test('movies page screenshot', async ({ page }) => {
    await page.goto('/movies');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('movies.png', { maxDiffPixelRatio: 0.01 });
  });

  test('games page screenshot', async ({ page }) => {
    await page.goto('/games');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('games.png', { maxDiffPixelRatio: 0.01 });
  });

  test('rewards page screenshot', async ({ page }) => {
    await page.goto('/rewards');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('rewards.png', { maxDiffPixelRatio: 0.01 });
  });

  test('notifications page screenshot', async ({ page }) => {
    await page.goto('/notifications');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('notifications.png', { maxDiffPixelRatio: 0.01 });
  });
});

/* ── Responsive Viewports ───────────────────────────────────────────────────── */

test.describe('Visual Regression — Responsive', () => {
  test.beforeEach(async ({ page }) => {
    await setupMocks(page);
    await simulateAuth(page);
  });

  test('homepage mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/home');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('home-mobile.png', { maxDiffPixelRatio: 0.01 });
  });

  test('homepage tablet viewport', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/home');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('home-tablet.png', { maxDiffPixelRatio: 0.01 });
  });

  test('homepage desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/home');
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot('home-desktop.png', { maxDiffPixelRatio: 0.01 });
  });
});
