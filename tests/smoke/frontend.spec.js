import { test, expect } from '@playwright/test';

const keycloakOrigin = new URL(process.env.KEYCLOAK_URL || 'http://localhost:8180').origin;

test.describe('Frontend smoke tests', () => {
  test('ENIAD frontend loads and redirects unauthenticated users to Keycloak', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    await page.waitForURL((url) => url.origin === keycloakOrigin);
    await expect(page.locator('#kc-form-login')).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
