# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: apps/web/e2e/full-platform-audit.spec.ts >> #app Navigation >> main navigation links exist
- Location: apps/web/e2e/full-platform-audit.spec.ts:123:3

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/", waiting until "networkidle"

```

# Test source

```ts
  24  | 
  25  | // Skip auth tests if we can't actually authenticate
  26  | const skipAuthTests = true;
  27  | 
  28  | test.describe('Platform Health Check', () => {
  29  |   test('homepage loads successfully', async ({ page }) => {
  30  |     await page.goto('/', { waitUntil: 'networkidle' });
  31  | 
  32  |     // Check for basic page structure
  33  |     await expect(page.locator('html')).toHaveCount(1);
  34  |     await expect(page.locator('body')).toBeVisible();
  35  | 
  36  |     // Check for navigation elements
  37  |     await expect(page.locator('a[href*="/auth/login"], a[href*="/auth/register"]')).toBeVisible({
  38  |       timeout: 10000,
  39  |     });
  40  |   });
  41  | 
  42  |   test('404 page works for unknown routes', async ({ page }) => {
  43  |     await page.goto('/this-route-does-not-exist-12345', { waitUntil: 'networkidle' });
  44  | 
  45  |     // Should show 404 or handle gracefully
  46  |     const pageContent = await page.content();
  47  |     expect(pageContent).toContain('404');
  48  |   });
  49  | 
  50  |   test('CSS loads without errors', async ({ page }) => {
  51  |     await page.goto('/');
  52  | 
  53  |     // Check for CSS errors in console
  54  |     const cssErrors = await page.evaluate(() => {
  55  |       return window.__cssErrors || [];
  56  |     });
  57  | 
  58  |     // Check global CSS loaded
  59  |     await expect(page.locator('link[rel="stylesheet"]')).toHaveCountGreaterThan(0);
  60  |   });
  61  | 
  62  |   test('favicon loads', async ({ page }) => {
  63  |     await page.goto('/');
  64  | 
  65  |     const favicon = page.locator('link[rel="icon"], link[rel="shortcut icon"]');
  66  |     await expect(favicon).toHaveCountGreaterThan(0);
  67  |   });
  68  | });
  69  | 
  70  | test.describe('Authentication Pages', () => {
  71  |   test('login page renders correctly', async ({ page }) => {
  72  |     await page.goto('/auth/login', { waitUntil: 'networkidle' });
  73  | 
  74  |     // Check for form elements
  75  |     await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible({
  76  |       timeout: 10000,
  77  |     });
  78  |     await expect(page.locator('input[type="password"], input[name="password"]')).toBeVisible();
  79  |     await expect(page.locator('button[type="submit"], button:has-text("Log in"), button:has-text("Sign in")')).toBeVisible();
  80  |   });
  81  | 
  82  |   test('register page renders correctly', async ({ page }) => {
  83  |     await page.goto('/auth/register', { waitUntil: 'networkidle' });
  84  | 
  85  |     // Check for form elements
  86  |     await expect(page.locator('input[type="email"]')).toBeVisible({ timeout: 10000 });
  87  |     await expect(page.locator('input[type="password"]')).toBeVisible();
  88  |     await expect(page.locator('input[name="displayName"], input[name="name"]')).toBeVisible();
  89  |   });
  90  | 
  91  |   test('login to register navigation', async ({ page }) => {
  92  |     await page.goto('/auth/login');
  93  | 
  94  |     const registerLink = page.locator('a[href*="register"]').first();
  95  |     await expect(registerLink).toBeVisible();
  96  | 
  97  |     await registerLink.click();
  98  |     await expect(page).toHaveURL(/register/);
  99  |   });
  100 | 
  101 |   test('password visibility toggle', async ({ page }) => {
  102 |     await page.goto('/auth/login');
  103 | 
  104 |     const passwordInput = page.locator('input[type="password"]');
  105 |     const toggleButton = page.locator('button[aria-label*="password"], button[aria-label*="Password"]').first();
  106 | 
  107 |     // Check initial state
  108 |     await expect(passwordInput).toHaveAttribute('type', 'password');
  109 | 
  110 |     // Toggle to show
  111 |     if (await toggleButton.count() > 0) {
  112 |       await toggleButton.click();
  113 |       await expect(passwordInput).toHaveAttribute('type', 'text');
  114 | 
  115 |       // Toggle back to hide
  116 |       await toggleButton.click();
  117 |       await expect(passwordInput).toHaveAttribute('type', 'password');
  118 |     }
  119 |   });
  120 | });
  121 | 
  122 | test.describe('#app Navigation', () => {
  123 |   test('main navigation links exist', async ({ page }) => {
> 124 |     await page.goto('/', { waitUntil: 'networkidle' });
      |                ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
  125 | 
  126 |     // Look for common navigation patterns
  127 |     const navItems = page.locator('nav a, header a, [role="navigation"] a, .nav a, .menu a');
  128 | 
  129 |     if (await navItems.count() > 0) {
  130 |       await expect(navItems.first()).toBeVisible();
  131 |     } else {
  132 |       // Check for hamburger menu in mobile
  133 |       const menuButton = page.locator('button[aria-label*="menu"], .menu-button, .hamburger');
  134 |       if (await menuButton.count() > 0) {
  135 |         await expect(menuButton).toBeVisible();
  136 |       }
  137 |     }
  138 |   });
  139 | 
  140 |   test('footer contains valid links', async ({ page }) => {
  141 |     await page.goto('/', { waitUntil: 'networkidle' });
  142 | 
  143 |     const footer = page.locator('footer');
  144 | 
  145 |     if (await footer.count() > 0) {
  146 |       const links = footer.locator('a');
  147 |       if (await links.count() > 0) {
  148 |         // Footer links should be visible
  149 |         await expect(links.first()).toBeVisible();
  150 |       }
  151 |     }
  152 |   });
  153 | });
  154 | 
  155 | test.describe('Content Discovery', () => {
  156 |   test('browse page loads', async ({ page }) => {
  157 |     await page.goto('/browse', { waitUntil: 'networkidle' });
  158 | 
  159 |     await expect(page.locator('body')).toBeVisible();
  160 |   });
  161 | 
  162 |   test('search page loads', async ({ page }) => {
  163 |     await page.goto('/search', { waitUntil: 'networkidle' });
  164 | 
  165 |     await expect(page.locator('body')).toBeVisible();
  166 |     await expect(page.locator('input[type="search"], input[name="q"]')).toBeVisible();
  167 |   });
  168 | 
  169 |   test('categories page loads', async ({ page }) => {
  170 |     await page.goto('/categories', { waitUntil: 'networkidle' });
  171 | 
  172 |     await expect(page.locator('body')).toBeVisible();
  173 |   });
  174 | });
  175 | 
  176 | test.describe('Responsive Design', () => {
  177 |   test('mobile viewport renders correctly', async ({ page }) => {
  178 |     await page.setViewportSize({ width: 375, height: 844 });
  179 |     await page.goto('/', { waitUntil: 'networkidle' });
  180 | 
  181 |     await expect(page.locator('body')).toBeVisible();
  182 | 
  183 |     // Check for mobile menu button
  184 |     const menuButton = page.locator('button[aria-label*="menu"], .hamburger, .menu-button');
  185 |     // Menu button should be visible on mobile
  186 |     if (await menuButton.count() > 0) {
  187 |       await expect(menuButton).toBeVisible();
  188 |     }
  189 |   });
  190 | 
  191 |   test('tablet viewport renders correctly', async ({ page }) => {
  192 |     await page.setViewportSize({ width: 768, height: 1024 });
  193 |     await page.goto('/', { waitUntil: 'networkidle' });
  194 | 
  195 |     await expect(page.locator('body')).toBeVisible();
  196 |   });
  197 | 
  198 |   test('desktop viewport renders correctly', async ({ page }) => {
  199 |     await page.setViewportSize({ width: 1920, height: 1080 });
  200 |     await page.goto('/', { waitUntil: 'networkidle' });
  201 | 
  202 |     await expect(page.locator('body')).toBeVisible();
  203 | 
  204 |     // Check for full navigation
  205 |     const nav = page.locator('nav, header nav');
  206 |     if (await nav.count() > 0) {
  207 |       await expect(nav).toBeVisible();
  208 |     }
  209 |   });
  210 | });
  211 | 
  212 | test.describe('Accessibility', () => {
  213 |   test('main landmark exists', async ({ page }) => {
  214 |     await page.goto('/', { waitUntil: 'networkidle' });
  215 | 
  216 |     const main = page.locator('main, [role="main"]');
  217 |     await expect(main).toBeVisible();
  218 |   });
  219 | 
  220 |   test('skip link exists if present', async ({ page }) => {
  221 |     await page.goto('/', { waitUntil: 'networkidle' });
  222 | 
  223 |     const skipLink = page.locator('a[href^="#main"], .skip-link, [aria-label="skip to main content"]');
  224 |     if (await skipLink.count() > 0) {
```