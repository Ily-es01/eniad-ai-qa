import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Étudiant — Mes réclamations (ETU-COMP)', () => {
  test('ETU-COMP-001: Displays student complaints list', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.goto('/etudiant/voeux');
    await expect(page).toHaveURL(/\/etudiant\/voeux$/);
    await expect(page.locator('h1')).toContainText('Mes réclamations');
    await expect(page.getByRole('table').getByText('RECH OPER')).toBeVisible();
    await expect(page.getByRole('table').getByText('BASE DE DONNEES')).toBeVisible();
  });

  test('ETU-COMP-002: Empty complaints dataset renders empty state', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.route('**/mocks/reclamation/mes-reclamations.json', (route) =>
      route.fulfill({ json: [] }),
    );

    await page.goto('/etudiant/voeux');
    await expect(page.getByText('Aucune réclamation déposée')).toBeVisible();
  });

  test('ETU-COMP-003: Displays error alert when complaints mock fails with HTTP 500', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.route('**/mocks/reclamation/mes-reclamations.json', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
    );

    await page.goto('/etudiant/voeux');
    await expect(page.getByText('Erreur de chargement')).toBeVisible();
  });
});
