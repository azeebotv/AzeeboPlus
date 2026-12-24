# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: full-platform-audit.spec.ts >> #app Navigation >> main navigation links exist
- Location: e2e/full-platform-audit.spec.ts:128:3

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
Call log:
  - navigating to "http://localhost:4000/", waiting until "networkidle"

```

# Test source

```ts
  29  |     password: 'SuperAdmin123!',
  30  |   },
  31  | };
  32  | 
  33  | test.describe('Platform Health Check', () => {
  34  |   test('homepage loads successfully', async ({ page }) => {
  35  |     await page.goto('/', { waitUntil: 'networkidle' });
  36  | 
  37  |     // Check for basic page structure
  38  |     await expect(page.locator('html')).toHaveCount(1);
  39  |     await expect(page.locator('body')).toBeVisible();
  40  | 
  41  |     // Check for navigation elements
  42  |     await expect(page.locator('a[href*="/auth/login"], a[href*="/auth/register"]')).toBeVisible({
  43  |       timeout: 10000,
  44  |     });
  45  |   });
  46  | 
  47  |   test('404 page works for unknown routes', async ({ page }) => {
  48  |     await page.goto('/this-route-does-not-exist-12345', { waitUntil: 'networkidle' });
  49  | 
  50  |     // Should show 404 or handle gracefully
  51  |     const pageContent = await page.content();
  52  |     expect(pageContent).toContain('404');
  53  |   });
  54  | 
  55  |   test('CSS loads without errors', async ({ page }) => {
  56  |     await page.goto('/');
  57  | 
  58  |     // Check for CSS errors in console
  59  |     const cssErrors = await page.evaluate(() => {
  60  |       return window.__cssErrors || [];
  61  |     });
  62  | 
  63  |     // Check global CSS loaded
  64  |     await expect(page.locator('link[rel="stylesheet"]')).toHaveCountGreaterThan(0);
  65  |   });
  66  | 
  67  |   test('favicon loads', async ({ page }) => {
  68  |     await page.goto('/');
  69  | 
  70  |     const favicon = page.locator('link[rel="icon"], link[rel="shortcut icon"]');
  71  |     await expect(favicon).toHaveCountGreaterThan(0);
  72  |   });
  73  | });
  74  | 
  75  | test.describe('Authentication Pages', () => {
  76  |   test('login page renders correctly', async ({ page }) => {
  77  |     await page.goto('/auth/login', { waitUntil: 'networkidle' });
  78  | 
  79  |     // Check for form elements
  80  |     await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible({
  81  |       timeout: 10000,
  82  |     });
  83  |     await expect(page.locator('input[type="password"], input[name="password"]')).toBeVisible();
  84  |     await expect(page.locator('button[type="submit"], button:has-text("Log in"), button:has-text("Sign in")')).toBeVisible();
  85  |   });
  86  | 
  87  |   test('register page renders correctly', async ({ page }) => {
  88  |     await page.goto('/auth/register', { waitUntil: 'networkidle' });
  89  | 
  90  |     // Check for form elements
  91  |     await expect(page.locator('input[type="email"]')).toBeVisible({ timeout: 10000 });
  92  |     await expect(page.locator('input[type="password"]')).toBeVisible();
  93  |     await expect(page.locator('input[name="displayName"], input[name="name"]')).toBeVisible();
  94  |   });
  95  | 
  96  |   test('login to register navigation', async ({ page }) => {
  97  |     await page.goto('/auth/login');
  98  | 
  99  |     const registerLink = page.locator('a[href*="register"]').first();
  100 |     await expect(registerLink).toBeVisible();
  101 | 
  102 |     await registerLink.click();
  103 |     await expect(page).toHaveURL(/register/);
  104 |   });
  105 | 
  106 |   test('password visibility toggle', async ({ page }) => {
  107 |     await page.goto('/auth/login');
  108 | 
  109 |     const passwordInput = page.locator('input[type="password"]');
  110 |     const toggleButton = page.locator('button[aria-label*="password"], button[aria-label*="Password"]').first();
  111 | 
  112 |     // Check initial state
  113 |     await expect(passwordInput).toHaveAttribute('type', 'password');
  114 | 
  115 |     // Toggle to show
  116 |     if (await toggleButton.count() > 0) {
  117 |       await toggleButton.click();
  118 |       await expect(passwordInput).toHaveAttribute('type', 'text');
  119 | 
  120 |       // Toggle back to hide
  121 |       await toggleButton.click();
  122 |       await expect(passwordInput).toHaveAttribute('type', 'password');
  123 |     }
  124 |   });
  125 | });
  126 | 
  127 | test.describe('#app Navigation', () => {
  128 |   test('main navigation links exist', async ({ page }) => {
> 129 |     await page.goto('/', { waitUntil: 'networkidle' });
      |                ^ Error: page.goto: net::ERR_ABORTED; maybe frame was detached?
  130 | 
  131 |     // Look for common navigation patterns
  132 |     const navItems = page.locator('nav a, header a, [role="navigation"] a, .nav a, .menu a');
  133 | 
  134 |     if (await navItems.count() > 0) {
  135 |       await expect(navItems.first()).toBeVisible();
  136 |     } else {
  137 |       // Check for hamburger menu in mobile
  138 |       const menuButton = page.locator('button[aria-label*="menu"], .menu-button, .hamburger');
  139 |       if (await menuButton.count() > 0) {
  140 |         await expect(menuButton).toBeVisible();
  141 |       }
  142 |     }
  143 |   });
  144 | 
  145 |   test('footer contains valid links', async ({ page }) => {
  146 |     await page.goto('/', { waitUntil: 'networkidle' });
  147 | 
  148 |     const footer = page.locator('footer');
  149 | 
  150 |     if (await footer.count() > 0) {
  151 |       const links = footer.locator('a');
  152 |       if (await links.count() > 0) {
  153 |         // Footer links should be visible
  154 |         await expect(links.first()).toBeVisible();
  155 |       }
  156 |     }
  157 |   });
  158 | });
  159 | 
  160 | test.describe('Content Discovery', () => {
  161 |   test('browse page loads', async ({ page }) => {
  162 |     await page.goto('/browse', { waitUntil: 'networkidle' });
  163 | 
  164 |     await expect(page.locator('body')).toBeVisible();
  165 |   });
  166 | 
  167 |   test('search page loads', async ({ page }) => {
  168 |     await page.goto('/search', { waitUntil: 'networkidle' });
  169 | 
  170 |     await expect(page.locator('body')).toBeVisible();
  171 |     await expect(page.locator('input[type="search"], input[name="q"]')).toBeVisible();
  172 |   });
  173 | 
  174 |   test('categories page loads', async ({ page }) => {
  175 |     await page.goto('/categories', { waitUntil: 'networkidle' });
  176 | 
  177 |     await expect(page.locator('body')).toBeVisible();
  178 |   });
  179 | });
  180 | 
  181 | test.describe('Responsive Design', () => {
  182 |   test('mobile viewport renders correctly', async ({ page }) => {
  183 |     await page.setViewportSize({ width: 375, height: 844 });
  184 |     await page.goto('/', { waitUntil: 'networkidle' });
  185 | 
  186 |     await expect(page.locator('body')).toBeVisible();
  187 | 
  188 |     // Check for mobile menu button
  189 |     const menuButton = page.locator('button[aria-label*="menu"], .hamburger, .menu-button');
  190 |     // Menu button should be visible on mobile
  191 |     if (await menuButton.count() > 0) {
  192 |       await expect(menuButton).toBeVisible();
  193 |     }
  194 |   });
  195 | 
  196 |   test('tablet viewport renders correctly', async ({ page }) => {
  197 |     await page.setViewportSize({ width: 768, height: 1024 });
  198 |     await page.goto('/', { waitUntil: 'networkidle' });
  199 | 
  200 |     await expect(page.locator('body')).toBeVisible();
  201 |   });
  202 | 
  203 |   test('desktop viewport renders correctly', async ({ page }) => {
  204 |     await page.setViewportSize({ width: 1920, height: 1080 });
  205 |     await page.goto('/', { waitUntil: 'networkidle' });
  206 | 
  207 |     await expect(page.locator('body')).toBeVisible();
  208 | 
  209 |     // Check for full navigation
  210 |     const nav = page.locator('nav, header nav');
  211 |     if (await nav.count() > 0) {
  212 |       await expect(nav).toBeVisible();
  213 |     }
  214 |   });
  215 | });
  216 | 
  217 | test.describe('Accessibility', () => {
  218 |   test('main landmark exists', async ({ page }) => {
  219 |     await page.goto('/', { waitUntil: 'networkidle' });
  220 | 
  221 |     const main = page.locator('main, [role="main"]');
  222 |     await expect(main).toBeVisible();
  223 |   });
  224 | 
  225 |   test('skip link exists if present', async ({ page }) => {
  226 |     await page.goto('/', { waitUntil: 'networkidle' });
  227 | 
  228 |     const skipLink = page.locator('a[href^="#main"], .skip-link, [aria-label="skip to main content"]');
  229 |     if (await skipLink.count() > 0) {
```