# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: homepage.spec.ts >> Guest Homepage — Legacy (/) >> should display explore by universe section
- Location: e2e/homepage.spec.ts:329:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: expect(locator).toBeVisible() failed

Locator: locator('text=/Explore by Universe/i').first()
Expected: visible
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('text=/Explore by Universe/i').first() with timeout 10000ms
  - waiting for locator('text=/Explore by Universe/i').first()
  - Test timeout of 30000ms exceeded.

```

```yaml
- link "Skip to main content":
  - /url: "#main-content"
- main:
  - status "Loading homepage"
- alert
```

# Test source

```ts
  231 |   await page.route(/\/api\/v1\/analytics/, async (route) => {
  232 |     await route.fulfill({
  233 |       status: 200,
  234 |       contentType: 'application/json',
  235 |       body: JSON.stringify({ success: true }),
  236 |     });
  237 |   });
  238 | 
  239 |   await page.route(/\/api\/v1\/wallet/, async (route) => {
  240 |     await route.fulfill({
  241 |       status: 200,
  242 |       contentType: 'application/json',
  243 |       body: JSON.stringify({
  244 |         success: true,
  245 |         data: {
  246 |           balance: 10000,
  247 |           currency: 'NGN',
  248 |           pendingBalance: 0,
  249 |           transactions: [],
  250 |         },
  251 |       }),
  252 |     });
  253 |   });
  254 | });
  255 | 
  256 | /** Simulate authentication by setting localStorage + auth cookie before navigation. */
  257 | async function simulateAuth(page: import('@playwright/test').Page): Promise<void> {
  258 |   await page.context().addCookies([
  259 |     {
  260 |       name: 'auth',
  261 |       value: 'test-user-1',
  262 |       domain: 'localhost',
  263 |       path: '/',
  264 |     },
  265 |     {
  266 |       name: 'access_token',
  267 |       value: MOCK_JWT,
  268 |       domain: 'localhost',
  269 |       path: '/',
  270 |     },
  271 |   ]);
  272 | 
  273 |   await page.addInitScript(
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
> 331 |     await expect(page.locator('text=/Explore by Universe/i').first()).toBeVisible({ timeout: 10000 });
      |                                                                       ^ Error: expect(locator).toBeVisible() failed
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
  374 |     await page.goto('/home');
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
```