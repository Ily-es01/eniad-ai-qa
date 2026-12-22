import { test, expect } from '@playwright/test';
import { config } from '../../src/config/env.js';
import { authenticateOrSkip, logoutFromApp } from '../helpers/auth.js';

test.describe('Authentication workflows (Keycloak OIDC)', () => {
  test('AUTH-001: Unauthenticated root access redirects to Keycloak', async ({ page }) => {
    const keycloakOrigin = new URL(config.keycloakUrl).origin;
    await page.goto('/');
    await page.waitForURL((url) => url.origin === keycloakOrigin);
    await expect(page.locator('#kc-form-login')).toBeVisible();
  });

  test('AUTH-002: Valid SCOLARITE synthetic account authenticates and reaches /scolarite', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await expect(page).toHaveURL(/\/scolarite/);
    await expect(page.locator('h1')).toBeVisible();
  });

  test('AUTH-003: Invalid Keycloak credentials are rejected', async ({ page }) => {
    const keycloakOrigin = new URL(config.keycloakUrl).origin;
    await page.goto('/');
    await page.waitForURL((url) => url.origin === keycloakOrigin);

    await page.locator('input[name="username"]').fill('invalid-qa-user');
    await page.locator('input[name="password"]').fill('wrong-password');
    await page.locator('input[type="submit"], button[type="submit"]').first().click();

    await expect(page).toHaveURL(new RegExp(`^${keycloakOrigin}`));
    await expect(page.locator('#kc-form-login')).toBeVisible();
  });

  test('AUTH-004: Logout redirects back to Keycloak login', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await logoutFromApp(page);
    const keycloakOrigin = new URL(config.keycloakUrl).origin;
    await page.waitForURL((url) => url.origin === keycloakOrigin);
    await expect(page.locator('#kc-form-login')).toBeVisible();
  });
});
