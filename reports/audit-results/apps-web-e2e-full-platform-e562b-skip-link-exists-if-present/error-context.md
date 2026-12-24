# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: apps/web/e2e/full-platform-audit.spec.ts >> Accessibility >> skip link exists if present
- Location: apps/web/e2e/full-platform-audit.spec.ts:220:3

# Error details

```
Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
Call log:
  - navigating to "/", waiting until "networkidle"

```

# Test source

```ts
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
> 221 |     await page.goto('/', { waitUntil: 'networkidle' });
      |                ^ Error: page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL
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
  271 |     // Should handle gracefully (redirect to login or show message)
  272 |     await expect(page.locator('body')).toBeVisible();
  273 |   });
  274 | });
  275 | 
  276 | test.describe('Static Assets', () => {
  277 |   test('CSS loads without errors', async ({ page }) => {
  278 |     await page.goto('/');
  279 | 
  280 |     // Check response for CSS files
  281 |     const response = await page.goto('/');
  282 |     const html = await response.text();
  283 | 
  284 |     // Check CSS is referenced
  285 |     const hasStyles = html.includes('stylesheet') || html.includes('<style');
  286 |     expect(hasStyles).toBe(true);
  287 |   });
  288 | 
  289 |   test('JavaScript loads without errors', async ({ page }) => {
  290 |     await page.goto('/', { waitUntil: 'networkidle' });
  291 | 
  292 |     // Check for JS errors
  293 |     const errors: string[] = [];
  294 |     page.on('pageerror', (error) => {
  295 |       errors.push(error.message);
  296 |     });
  297 | 
  298 |     await page.waitForTimeout(1000);
  299 | 
  300 |     // Filter out non-critical errors
  301 |     const criticalErrors = errors.filter((e) => !e.includes('ResizeObserver loop limit') && !e.includes('Not enough memory'));
  302 |     // We're just logging, not failing - this helps identify issues
  303 |     if (criticalErrors.length > 0) {
  304 |       console.log('Potential JS errors:', criticalErrors);
  305 |     }
  306 |   });
  307 | });
  308 | 
  309 | test.describe('API Integration (Live)', () => {
  310 |   test('content service returns data', async ({ request }) => {
  311 |     const response = await request.get('http://localhost:3004/v1/content', {
  312 |       timeout: 10000,
  313 |     });
  314 | 
  315 |     const data = await response.json();
  316 |     expect(data.success).toBe(true);
  317 |     expect(data.data.items).toBeDefined();
  318 |   });
  319 | 
  320 |   test('search service responds', async ({ request }) => {
  321 |     const response = await request.get('http://localhost:3005/v1/search?q=test', {
```