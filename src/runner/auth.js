import { config, getCredentialsForRole } from '../config/env.js';

/**
 * Performs a real browser login through Keycloak using synthetic role credentials
 * from environment variables. Never logs passwords or tokens.
 */
export async function loginWithKeycloak(page, role) {
  const credentials = getCredentialsForRole(role);
  if (!credentials) {
    const err = new Error(
      `Missing synthetic credentials in .env for role ${role} (TEST_${role}_USERNAME / TEST_${role}_PASSWORD).`,
    );
    err.category = 'Authentication';
    err.statusCode = 'BLOCKED';
    throw err;
  }

  const keycloakOrigin = new URL(config.keycloakUrl).origin;
  const baseOrigin = new URL(config.baseUrl).origin;

  await page.goto(config.baseUrl, { waitUntil: 'domcontentloaded' });

  // Wait for either the OIDC redirect to Keycloak OR the already-authenticated app shell
  await Promise.race([
    page.waitForURL((url) => url.origin === keycloakOrigin, { timeout: 15_000 }),
    page.locator('aside[aria-label="Menu principal"]').waitFor({ state: 'visible', timeout: 15_000 }),
  ]);

  if (new URL(page.url()).origin === keycloakOrigin) {
    await page.locator('#kc-form-login').waitFor({ state: 'visible', timeout: 10_000 });
    await page.locator('input[name="username"]').fill(credentials.username);
    await page.locator('input[name="password"]').fill(credentials.password);
    await page.locator('input[type="submit"], button[type="submit"]').first().click();

    await page.waitForURL(
      (url) => url.origin === baseOrigin || url.href.includes('login-actions'),
      { timeout: 15_000 },
    );

    if (new URL(page.url()).origin !== baseOrigin) {
      const err = new Error(`Keycloak authentication failed for synthetic role ${role}.`);
      err.category = 'Authentication';
      err.statusCode = 'BLOCKED';
      throw err;
    }

    // Wait for oidc-client-ts PKCE token exchange + onSigninCallback redirect to complete
    await page.waitForURL(
      (url) => url.origin === baseOrigin && !url.searchParams.has('code'),
      { timeout: 15_000 },
    );
    await page.locator('aside[aria-label="Menu principal"]').waitFor({
      state: 'visible',
      timeout: 15_000,
    });
  }
}

export async function logoutFromApp(page) {
  const logoutBtn = page.getByRole('button', { name: /déconnecter/i });
  if (await logoutBtn.isVisible().catch(() => false)) {
    await logoutBtn.click();
  }
}
