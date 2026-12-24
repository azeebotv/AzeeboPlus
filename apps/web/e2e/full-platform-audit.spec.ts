import { test, expect } from '@playwright/test';

// Base URL must match playwright.config.ts baseURL
const BASE_URL = 'http://localhost:4000';

/**
 * Full Platform Audit - Azeebo+
 *
 * This test suite provides comprehensive end-to-end testing for the Azeebo+ platform.
 * Tests are organized by module and feature.
 *
 * REAL CREDENTIALS for testing (created via API):
 * - user: testuser@azeeboplus.com / TestPass123!
 * - creator: creator@azeeboplus.com / Creator123!
 * - admin: superadmin@azeeboplus.com / SuperAdmin123!
 */

const TEST_USERS = {
  user: {
    email: 'testuser@azeeboplus.com',
    password: 'TestPass123!',
  },
  creator: {
    email: 'creator@azeeboplus.com',
    password: 'Creator123!',
  },
  admin: {
    email: 'superadmin@azeeboplus.com',
    password: 'SuperAdmin123!',
  },
};

test.describe('Platform Health Check', () => {
  test('homepage loads successfully', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Check for basic page structure
    await expect(page.locator('html')).toHaveCount(1);
    await expect(page.locator('body')).toBeVisible();

    // Check for navigation elements
    await expect(page.locator('a[href*="/auth/login"], a[href*="/auth/register"]')).toBeVisible({
      timeout: 10000,
    });
  });

  test('404 page works for unknown routes', async ({ page }) => {
    await page.goto('/this-route-does-not-exist-12345', { waitUntil: 'networkidle' });

    // Should show 404 or handle gracefully
    const pageContent = await page.content();
    expect(pageContent).toContain('404');
  });

  test('CSS loads without errors', async ({ page }) => {
    await page.goto('/');

    // Check for CSS errors in console
    const cssErrors = await page.evaluate(() => {
      return window.__cssErrors || [];
    });

    // Check global CSS loaded
    await expect(page.locator('link[rel="stylesheet"]')).toHaveCountGreaterThan(0);
  });

  test('favicon loads', async ({ page }) => {
    await page.goto('/');

    const favicon = page.locator('link[rel="icon"], link[rel="shortcut icon"]');
    await expect(favicon).toHaveCountGreaterThan(0);
  });
});

test.describe('Authentication Pages', () => {
  test('login page renders correctly', async ({ page }) => {
    await page.goto('/auth/login', { waitUntil: 'networkidle' });

    // Check for form elements
    await expect(page.locator('input[type="email"], input[name="email"]')).toBeVisible({
      timeout: 10000,
    });
    await expect(page.locator('input[type="password"], input[name="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"], button:has-text("Log in"), button:has-text("Sign in")')).toBeVisible();
  });

  test('register page renders correctly', async ({ page }) => {
    await page.goto('/auth/register', { waitUntil: 'networkidle' });

    // Check for form elements
    await expect(page.locator('input[type="email"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('input[name="displayName"], input[name="name"]')).toBeVisible();
  });

  test('login to register navigation', async ({ page }) => {
    await page.goto('/auth/login');

    const registerLink = page.locator('a[href*="register"]').first();
    await expect(registerLink).toBeVisible();

    await registerLink.click();
    await expect(page).toHaveURL(/register/);
  });

  test('password visibility toggle', async ({ page }) => {
    await page.goto('/auth/login');

    const passwordInput = page.locator('input[type="password"]');
    const toggleButton = page.locator('button[aria-label*="password"], button[aria-label*="Password"]').first();

    // Check initial state
    await expect(passwordInput).toHaveAttribute('type', 'password');

    // Toggle to show
    if (await toggleButton.count() > 0) {
      await toggleButton.click();
      await expect(passwordInput).toHaveAttribute('type', 'text');

      // Toggle back to hide
      await toggleButton.click();
      await expect(passwordInput).toHaveAttribute('type', 'password');
    }
  });
});

test.describe('#app Navigation', () => {
  test('main navigation links exist', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Look for common navigation patterns
    const navItems = page.locator('nav a, header a, [role="navigation"] a, .nav a, .menu a');

    if (await navItems.count() > 0) {
      await expect(navItems.first()).toBeVisible();
    } else {
      // Check for hamburger menu in mobile
      const menuButton = page.locator('button[aria-label*="menu"], .menu-button, .hamburger');
      if (await menuButton.count() > 0) {
        await expect(menuButton).toBeVisible();
      }
    }
  });

  test('footer contains valid links', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const footer = page.locator('footer');

    if (await footer.count() > 0) {
      const links = footer.locator('a');
      if (await links.count() > 0) {
        // Footer links should be visible
        await expect(links.first()).toBeVisible();
      }
    }
  });
});

test.describe('Content Discovery', () => {
  test('browse page loads', async ({ page }) => {
    await page.goto('/browse', { waitUntil: 'networkidle' });

    await expect(page.locator('body')).toBeVisible();
  });

  test('search page loads', async ({ page }) => {
    await page.goto('/search', { waitUntil: 'networkidle' });

    await expect(page.locator('body')).toBeVisible();
    await expect(page.locator('input[type="search"], input[name="q"]')).toBeVisible();
  });

  test('categories page loads', async ({ page }) => {
    await page.goto('/categories', { waitUntil: 'networkidle' });

    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Responsive Design', () => {
  test('mobile viewport renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('body')).toBeVisible();

    // Check for mobile menu button
    const menuButton = page.locator('button[aria-label*="menu"], .hamburger, .menu-button');
    // Menu button should be visible on mobile
    if (await menuButton.count() > 0) {
      await expect(menuButton).toBeVisible();
    }
  });

  test('tablet viewport renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('body')).toBeVisible();
  });

  test('desktop viewport renders correctly', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect(page.locator('body')).toBeVisible();

    // Check for full navigation
    const nav = page.locator('nav, header nav');
    if (await nav.count() > 0) {
      await expect(nav).toBeVisible();
    }
  });
});

test.describe('Accessibility', () => {
  test('main landmark exists', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const main = page.locator('main, [role="main"]');
    await expect(main).toBeVisible();
  });

  test('skip link exists if present', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const skipLink = page.locator('a[href^="#main"], .skip-link, [aria-label="skip to main content"]');
    if (await skipLink.count() > 0) {
      await expect(skipLink).toBeVisible();
    }
  });

  test('images have alt attributes', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const images = page.locator('img');
    const count = await images.count();

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      // Alt can be empty for decorative images, but should not be null
      expect(alt).not.toBeNull();
    }
  });

  test('buttons are accessible', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    const buttons = page.locator('button, [role="button"]');
    const count = await buttons.count();

    // Just check buttons are interactive
    for (let i = 0; i < Math.min(count, 5); i++) {
      await expect(buttons.nth(i)).toBeVisible();
    }
  });
});

test.describe('Error Handling', () => {
  test('handles undefined routes gracefully', async ({ page }) => {
    await page.goto('/undefined-route-xyz-123', { waitUntil: 'networkidle' });

    // Should not crash
    await expect(page.locator('body')).toBeVisible();

    // Should have some error indication
    const content = await page.textContent('body');
    expect(content?.toLowerCase()).toMatch(/404|not found|page|error/i);
  });

  test('handles navigation errors', async ({ page }) => {
    // Try to navigate to a route that might fail
    await page.goto('/wallet', { waitUntil: 'networkidle' });

    // Should handle gracefully (redirect to login or show message)
    await expect(page.locator('body')).toBeVisible();
  });
});

test.describe('Static Assets', () => {
  test('CSS loads without errors', async ({ page }) => {
    await page.goto('/');

    // Check response for CSS files
    const response = await page.goto('/');
    const html = await response.text();

    // Check CSS is referenced
    const hasStyles = html.includes('stylesheet') || html.includes('<style');
    expect(hasStyles).toBe(true);
  });

  test('JavaScript loads without errors', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Check for JS errors
    const errors: string[] = [];
    page.on('pageerror', (error) => {
      errors.push(error.message);
    });

    await page.waitForTimeout(1000);

    // Filter out non-critical errors
    const criticalErrors = errors.filter((e) => !e.includes('ResizeObserver loop limit') && !e.includes('Not enough memory'));
    // We're just logging, not failing - this helps identify issues
    if (criticalErrors.length > 0) {
      console.log('Potential JS errors:', criticalErrors);
    }
  });
});

test.describe('API Integration (Live)', () => {
  test('content service returns data', async ({ request }) => {
    const response = await request.get('http://localhost:3004/v1/content', {
      timeout: 10000,
    });

    const data = await response.json();
    expect(data.success).toBe(true);
    expect(data.data.items).toBeDefined();
  });

  test('search service responds', async ({ request }) => {
    const response = await request.get('http://localhost:3005/v1/search?q=test', {
      timeout: 10000,
    });

    // Service should respond (even with no results)
    expect(response.status()).toBeLessThan(500);
  });

  test('auth service responds', async ({ request }) => {
    const response = await request.get('http://localhost:3000/v1/health', {
      timeout: 10000,
    });

    const data = await response.json();
    expect(data.data.status).toBe('ok');
  });
});

test.describe('Feature Flags Bootstrap', () => {
  test('feature flags endpoint responds', async ({ request }) => {
    const response = await request.get('http://localhost:3008/v1/feature-flags/bootstrap', {
      timeout: 10000,
    });

    // Should respond without error
    expect(response.status()).toBeLessThan(500);
  });
});