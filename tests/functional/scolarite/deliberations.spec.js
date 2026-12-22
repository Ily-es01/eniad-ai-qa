import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';
import { selectDropdownOption } from '../../helpers/ui.js';

test.describe('Scolarité — Délibérations et PV (SCO-DEL)', () => {
  test('SCO-DEL-001: Filters deliberation results and opens/closes student detail modal', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/deliberations');
    await expect(page.locator('h1')).toContainText('Délibérations et PV');

    // Filter by ELIMINATOIRE (1 student: Lahlou Mehdi)
    await selectDropdownOption(page, 'Décision', 'Éliminatoire');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText('Lahlou')).toBeVisible();

    // Open modal and close via button
    await page.getByRole('button', { name: 'Consulter' }).first().click();
    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Lahlou Mehdi');
    await dialog.getByRole('button', { name: 'Fermer', exact: true }).last().click();
    await expect(dialog).toBeHidden();

    // Reset filter
    await selectDropdownOption(page, 'Décision', 'Toutes les décisions');
    await expect(page.locator('tbody tr')).toHaveCount(22);
  });

  test('SCO-DEL-002: PV tab filters by status and hides Finaliser button on DEFINITIF PV', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/deliberations');
    await page.getByRole('tab', { name: 'PV' }).click();
    await expect(page.getByText('Procès-verbaux générés')).toBeVisible();

    // PV 1 (IMPORTE) should show Finaliser le PV
    await expect(page.getByRole('button', { name: 'Finaliser le PV' })).toBeVisible();

    // Filter by DEFINITIF and select it
    await selectDropdownOption(page, 'Statut', 'Définitif');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await page.getByRole('button', { name: 'Voir' }).first().click();
    await expect(page.getByRole('button', { name: 'Finaliser le PV' })).toBeHidden();
  });

  test('SCO-DEL-003: Generates and finalizes a PV in mock mode (in-memory)', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/deliberations');
    await page.getByRole('tab', { name: 'PV' }).click();

    await page.getByRole('button', { name: 'Générer un PV' }).click();
    await expect(page.locator('tbody tr')).toHaveCount(3);
    await expect(page.getByRole('button', { name: 'Finaliser le PV' })).toBeVisible();

    await page.getByRole('button', { name: 'Finaliser le PV' }).click();
    await expect(page.getByRole('button', { name: 'Finaliser le PV' })).toBeHidden();
  });

  test('SCO-DEL-004: Displays error alert with retry when deliberation mock fails', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    let shouldFail = true;
    await page.route('**/mocks/notes/deliberation.json', (route) => {
      if (shouldFail) {
        return route.fulfill({ status: 500, contentType: 'application/json', body: '{}' });
      }
      return route.continue();
    });

    await page.goto('/scolarite/deliberations');
    await expect(page.locator('[role="alert"]')).toBeVisible();
    shouldFail = false;
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(page.getByText('Résultats des étudiants')).toBeVisible();
  });
});
