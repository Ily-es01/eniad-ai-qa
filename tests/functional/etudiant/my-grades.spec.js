import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Étudiant — Mes notes (ETU-GRADES)', () => {
  test('ETU-GRADES-001: Displays grades table and claim form', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.goto('/etudiant/notes');
    await expect(page).toHaveURL(/\/etudiant\/notes$/);
    await expect(page.locator('h1')).toContainText('Mes notes');
    await expect(page.getByRole('table').getByText('ADM SYS')).toBeVisible();
    await expect(page.getByRole('table').getByText('RECH OPER')).toBeVisible();
  });

  test('ETU-GRADES-002: Empty grades dataset renders empty state', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.route('**/mocks/notes/notes-etudiant.json', (route) =>
      route.fulfill({
        json: {
          numero: '260103',
          pvId: 1,
          semestreCode: 'S2',
          anneeUniversitaire: '2025-2026',
          notes: [],
        },
      }),
    );

    await page.goto('/etudiant/notes');
    await expect(page.getByText('Aucune note disponible')).toBeVisible();
  });

  test('ETU-GRADES-003: Displays error alert when grades mock fails with HTTP 500', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.route('**/mocks/notes/notes-etudiant.json', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
    );

    await page.goto('/etudiant/notes');
    await expect(page.getByText('Erreur de chargement')).toBeVisible();
  });
});
