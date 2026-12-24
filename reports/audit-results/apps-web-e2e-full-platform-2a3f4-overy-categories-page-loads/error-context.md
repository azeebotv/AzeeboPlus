# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: apps/web/e2e/full-platform-audit.spec.ts >> Content Discovery >> categories page loads
- Location: apps/web/e2e/full-platform-audit.spec.ts:169:3

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/categories", waiting until "networkidle"

```

# Test source

```ts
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
  124 |     await page.goto('/', { waitUntil: 'networkidle' });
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
> 170 |     await page.goto('/categories', { waitUntil: 'networkidle' });
      |                ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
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
  225 |       await expect(skipLink).toBeVisible();
  226 |     }
  227 |   });
  228 | 
  229 |   test('images have alt attributes', async ({ page }) => {
  230 |     await page.goto('/', { waitUntil: 'networkidle' });
  231 | 
  232 |     const images = page.locator('img');
  233 |     const count = await images.count();
  234 | 
  235 |     for (let i = 0; i < count; i++) {
  236 |       const alt = await images.nth(i).getAttribute('alt');
  237 |       // Alt can be empty for decorative images, but should not be null
  238 |       expect(alt).not.toBeNull();
  239 |     }
  240 |   });
  241 | 
  242 |   test('buttons are accessible', async ({ page }) => {
  243 |     await page.goto('/', { waitUntil: 'networkidle' });
  244 | 
  245 |     const buttons = page.locator('button, [role="button"]');
  246 |     const count = await buttons.count();
  247 | 
  248 |     // Just check buttons are interactive
  249 |     for (let i = 0; i < Math.min(count, 5); i++) {
  250 |       await expect(buttons.nth(i)).toBeVisible();
  251 |     }
  252 |   });
  253 | });
  254 | 
  255 | test.describe('Error Handling', () => {
  256 |   test('handles undefined routes gracefully', async ({ page }) => {
  257 |     await page.goto('/undefined-route-xyz-123', { waitUntil: 'networkidle' });
  258 | 
  259 |     // Should not crash
  260 |     await expect(page.locator('body')).toBeVisible();
  261 | 
  262 |     // Should have some error indication
  263 |     const content = await page.textContent('body');
  264 |     expect(content?.toLowerCase()).toMatch(/404|not found|page|error/i);
  265 |   });
  266 | 
  267 |   test('handles navigation errors', async ({ page }) => {
  268 |     // Try to navigate to a route that might fail
  269 |     await page.goto('/wallet', { waitUntil: 'networkidle' });
  270 | 
```