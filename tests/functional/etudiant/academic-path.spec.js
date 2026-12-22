import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Étudiant — Mon parcours et filière (ETU-PATH)', () => {
  test('ETU-PATH-001: Displays academic track and orientation choices', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.goto('/etudiant/parcours');
    await expect(page).toHaveURL(/\/etudiant\/parcours$/);
    await expect(page.locator('h1')).toContainText('Mon parcours');
    await expect(page.getByText('AIIR').first()).toBeVisible();
    await expect(page.getByText('GDAT').first()).toBeVisible();
    await expect(page.getByText('GINF').first()).toBeVisible();
  });

  test('ETU-PATH-002: Displays error alert when student track mock fails with HTTP 500', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.route('**/mocks/inscription/etudiant.json', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
    );

    await page.goto('/etudiant/parcours');
    await expect(page.getByText('Erreur de chargement')).toBeVisible();
  });
});
