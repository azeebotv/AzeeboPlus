# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: homepage.spec.ts >> Server-Side Guard — Guest user on /home redirects to / >> should redirect guest from /home to / with login prompt
- Location: e2e/homepage.spec.ts:373:3

# Error details

```
Error: Channel closed
```

```
Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
Call log:
  - navigating to "http://localhost:4000/home", waiting until "load"

```

# Test source

```ts
  274 |     ({ user, token }) => {
  275 |       // Only seed localStorage if auth cookie is present
  276 |       const cookies = document.cookie ? document.cookie.split(';') : [];
  277 |       const hasAuth = cookies.some((c) => {
  278 |         const [k, v] = c.trim().split('=');
  279 |         // Namespaced marker only — bare `auth` is foreign jar noise
  280 |         return k === 'azeebo_web_auth' && Boolean(v);
  281 |       });
  282 |       if (hasAuth) {
  283 |         localStorage.setItem('azeebo_access_token', token);
  284 |         localStorage.setItem('azeebo_refresh_token', 'test-refresh-token');
  285 |         localStorage.setItem('azeebo_user', JSON.stringify(user));
  286 |       }
  287 |     },
  288 |     { user: MOCK_USER, token: MOCK_JWT }
  289 |   );
  290 | }
  291 | 
  292 | /** Clear all auth state. */
  293 | async function clearAuth(page: import('@playwright/test').Page): Promise<void> {
  294 |   await page.context().clearCookies();
  295 |   await page.evaluate(() => {
  296 |     try {
  297 |       localStorage.removeItem('azeebo_access_token');
  298 |       localStorage.removeItem('azeebo_refresh_token');
  299 |       localStorage.removeItem('azeebo_user');
  300 |       document.cookie = 'azeebo_web_auth=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
  301 |       document.cookie = 'access_token=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
  302 |     } catch {}
  303 |   }).catch(() => {});
  304 |   await page.goto('about:blank');
  305 | }
  306 | 
  307 | // ─── Guest Homepage (/) ─────────────────────────────────────────────────────
  308 | 
  309 | test.describe('Guest Homepage — Legacy (/)', () => {
  310 |   test('should load the legacy homepage for unauthenticated users', async ({ page }) => {
  311 |     await page.goto('/');
  312 |     await expect(page).toHaveTitle(/Azeebo\+/);
  313 |     await expect(page.getByRole('button', { name: /Get Started/i }).first()).toBeVisible({ timeout: 10000 });
  314 |   });
  315 | 
  316 |   test('should show login and register links in navigation', async ({ page }) => {
  317 |     await page.goto('/');
  318 |     await expect(page.locator('a[href="/auth/login"]').first()).toBeVisible();
  319 |     await expect(page.locator('a[href="/auth/register"]').first()).toBeVisible();
  320 |   });
  321 | 
  322 |   test('should display rewards section for guests', async ({ page }) => {
  323 |     await page.goto('/');
  324 |     await expect(page.locator('text=/Unlock Rewards|EARN WHILE WATCHING/i').first()).toBeVisible({
  325 |       timeout: 10000,
  326 |     });
  327 |   });
  328 | 
  329 |   test('should display explore by universe section', async ({ page }) => {
  330 |     await page.goto('/');
  331 |     await expect(page.locator('text=/Explore by Universe/i').first()).toBeVisible({ timeout: 10000 });
  332 |   });
  333 | 
  334 |   test('should render correctly on mobile (375px)', async ({ page }) => {
  335 |     await page.setViewportSize({ width: 375, height: 667 });
  336 |     await page.goto('/');
  337 |     await expect(page.getByRole('button', { name: /Get Started/i }).first()).toBeVisible({ timeout: 10000 });
  338 |   });
  339 | 
  340 |   test('should render correctly on tablet (768px)', async ({ page }) => {
  341 |     await page.setViewportSize({ width: 768, height: 1024 });
  342 |     await page.goto('/');
  343 |     await expect(page.getByRole('button', { name: /Get Started/i }).first()).toBeVisible({ timeout: 10000 });
  344 |   });
  345 | 
  346 |   test('should render correctly on desktop (1440px)', async ({ page }) => {
  347 |     await page.setViewportSize({ width: 1440, height: 900 });
  348 |     await page.goto('/');
  349 |     await expect(page.getByRole('button', { name: /Get Started/i }).first()).toBeVisible({ timeout: 10000 });
  350 |   });
  351 | });
  352 | 
  353 | // ─── Server-Side Guard: Auth → /home redirect ──────────────────────────────
  354 | 
  355 | test.describe('Server-Side Guard — Authenticated user on / redirects to /home', () => {
  356 |   test('should redirect authenticated user from / to /home', async ({ page }) => {
  357 |     await simulateAuth(page);
  358 | 
  359 |     await page.goto('/');
  360 |     await page.waitForLoadState('domcontentloaded');
  361 | 
  362 |     // URL should be /home
  363 |     expect(page.url()).toContain('/home');
  364 | 
  365 |     // The redesigned homepage should be visible
  366 |     await expect(page.locator('text=/Recently Watched/i').first()).toBeVisible({ timeout: 10000 });
  367 |   });
  368 | });
  369 | 
  370 | // ─── Server-Side Guard: Guest → / redirect ─────────────────────────────────
  371 | 
  372 | test.describe('Server-Side Guard — Guest user on /home redirects to /', () => {
  373 |   test('should redirect guest from /home to / with login prompt', async ({ page }) => {
> 374 |     await page.goto('/home');
      |                ^ Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
  375 |     await page.waitForLoadState('domcontentloaded');
  376 | 
  377 |     // URL should be / (after redirect)
  378 |     expect(page.url()).not.toContain('/home');
  379 | 
  380 |     // Guest homepage should be visible
  381 |     await expect(page.getByRole('button', { name: /Get Started/i }).first()).toBeVisible({ timeout: 10000 });
  382 |   });
  383 | });
  384 | 
  385 | // ─── Client-Side Guard: /home redirect with login prompt ───────────────────
  386 | 
  387 | test.describe('Client-Side Guard — /home login prompt', () => {
  388 |   test('should show login prompt on /home for guest users', async ({ page }) => {
  389 |     await page
  390 |       .context()
  391 |       .addCookies([
  392 |         { name: 'azeebo_web_auth', value: 'temp', domain: 'localhost', path: '/' },
  393 |       ]);
  394 | 
  395 |     await page.goto('/home');
  396 |     await page.waitForLoadState('domcontentloaded');
  397 | 
  398 |     // Should show sign-in prompt or redirect
  399 |     const signInButton = page.locator('text=/Sign In|Login/i').first();
  400 |     const getStartedButton = page.getByRole('button', { name: /Get Started/i }).first();
  401 | 
  402 |     await expect(signInButton.or(getStartedButton)).toBeVisible({ timeout: 10000 });
  403 |   });
  404 | });
  405 | 
  406 | // ─── Authenticated Homepage (/home) ────────────────────────────────────────
  407 | 
  408 | test.describe('Authenticated Homepage — /home', () => {
  409 |   test.beforeEach(async ({ page }) => {
  410 |     await simulateAuth(page);
  411 |     await page.goto('/home');
  412 |     await page.waitForLoadState('domcontentloaded');
  413 |   });
  414 | 
  415 |   test('should display personalized greeting or hero carousel', async ({ page }) => {
  416 |     const welcomeBack = page.locator('text=/Welcome back|Recommended/i').first();
  417 |     const heroCarousel = page.locator('[aria-roledescription="carousel"]').first();
  418 |     await expect(welcomeBack.or(heroCarousel)).toBeVisible({ timeout: 10000 });
  419 |   });
  420 | 
  421 |   test('should display recently watched section', async ({ page }) => {
  422 |     await expect(page.locator('text=/Recently Watched/i').first()).toBeVisible({ timeout: 10000 });
  423 |   });
  424 | 
  425 |   test('should display trending section', async ({ page }) => {
  426 |     await expect(page.locator('text=/Trending Now/i').first()).toBeVisible({ timeout: 10000 });
  427 |   });
  428 | 
  429 |   test('should display new releases section', async ({ page }) => {
  430 |     await expect(page.locator('text=/New Releases/i').first()).toBeVisible({ timeout: 10000 });
  431 |   });
  432 | 
  433 |   test('should display popular in region section', async ({ page }) => {
  434 |     await expect(page.locator('text=/Popular in Your Region/i').first()).toBeVisible({
  435 |       timeout: 10000,
  436 |     });
  437 |   });
  438 | 
  439 |   test('should display referral CTA section', async ({ page }) => {
  440 |     await expect(page.locator('text=/Invite Friends/i').first()).toBeVisible({
  441 |       timeout: 10000,
  442 |     });
  443 |   });
  444 | 
  445 |   test('should be responsive on mobile (375px)', async ({ page }) => {
  446 |     await page.setViewportSize({ width: 375, height: 667 });
  447 |     await expect(page.locator('text=/Recently Watched/i').first()).toBeVisible({ timeout: 10000 });
  448 |   });
  449 | 
  450 |   test('should be responsive on tablet (768px)', async ({ page }) => {
  451 |     await page.setViewportSize({ width: 768, height: 1024 });
  452 |     await expect(page.locator('text=/Recently Watched/i').first()).toBeVisible({ timeout: 10000 });
  453 |   });
  454 | 
  455 |   test('should be responsive on desktop (1440px)', async ({ page }) => {
  456 |     await page.setViewportSize({ width: 1440, height: 900 });
  457 |     await expect(page.locator('text=/Recently Watched/i').first()).toBeVisible({ timeout: 10000 });
  458 |   });
  459 | });
  460 | 
  461 | // ─── Carousel Accessibility ─────────────────────────────────────────────────
  462 | 
  463 | test.describe('Authenticated Homepage — Carousel Accessibility', () => {
  464 |   test('should have ARIA labels on carousel controls', async ({ page }) => {
  465 |     await simulateAuth(page);
  466 |     await page.goto('/home');
  467 |     await page.waitForLoadState('domcontentloaded');
  468 | 
  469 |     const carousel = page.locator('[aria-roledescription="carousel"]');
  470 |     if ((await carousel.count()) > 0) {
  471 |       await expect(carousel.first()).toHaveAttribute('aria-label', /Featured content/i);
  472 |       await expect(page.locator('button[aria-label*="slide" i]').first()).toBeVisible();
  473 |     }
  474 |   });
```