import { test, expect } from '@playwright/test';
import { ROLE_HOMES } from '../../src/config/appMap.js';
import { authenticateOrSkip } from '../helpers/auth.js';

test.describe('Role-Based Frontend Access Control (Guard)', () => {
  test('RBAC-ETU-001: ETUDIANT cannot access /scolarite or /statistiques', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.goto('/scolarite');
    await expect(page).toHaveURL(new RegExp(`${ROLE_HOMES.ETUDIANT}$`));

    await page.goto('/statistiques');
    await expect(page).toHaveURL(new RegExp(`${ROLE_HOMES.ETUDIANT}$`));
  });

  test('RBAC-SCO-001: SCOLARITE can access all implemented Scolarité routes', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    for (const routePath of [
      '/scolarite',
      '/scolarite/imports/nouveau',
      '/scolarite/deliberations',
      '/scolarite/reclamations',
      '/scolarite/etudiants',
      '/statistiques',
      '/scolarite/archives',
    ]) {
      await page.goto(routePath);
      await expect(page).toHaveURL(new RegExp(`${routePath}$`));
      await expect(page.locator('h1')).toBeVisible();
    }
  });

  test('RBAC-ANON-001: Unauthenticated user accessing protected Scolarité routes is redirected to Keycloak', async ({ page }) => {
    for (const routePath of [
      '/scolarite',
      '/scolarite/imports/nouveau',
      '/scolarite/deliberations',
      '/scolarite/reclamations',
      '/scolarite/etudiants',
      '/statistiques',
      '/scolarite/archives',
    ]) {
      await page.goto(routePath);
      await page.waitForURL(/realms\/.*\/protocol\/openid-connect\/auth|8180/, { timeout: 15000 });
      await expect(page.locator('#username')).toBeVisible();
    }
  });

  test('RBAC-ETU-002: SCOLARITE cannot access Student routes', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    for (const routePath of ['/etudiant/notes', '/etudiant/parcours']) {
      await page.goto(routePath);
      await expect(page).toHaveURL(new RegExp(`${ROLE_HOMES.SCOLARITE}$`));
    }
  });

  test('RBAC-ANON-002: Unauthenticated user accessing Student routes is redirected to Keycloak', async ({ page }) => {
    for (const routePath of [
      '/etudiant/notes',
      '/etudiant/voeux',
      '/etudiant/documents',
      '/etudiant/parcours',
    ]) {
      await page.goto(routePath);
      await page.waitForURL(/realms\/.*\/protocol\/openid-connect\/auth|8180/, { timeout: 15000 });
      await expect(page.locator('#username')).toBeVisible();
    }
  });
});
