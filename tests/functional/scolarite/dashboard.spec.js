import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Scolarité — Dashboard (SCO-DASH)', () => {
  test('SCO-DASH-001: Displays semester header, workflow steps, KPIs, chart, alerts, and element table', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite');
    await expect(page.locator('h1')).toContainText('Semestre S2 · 2025 / 2026');

    // Workflow steps
    await expect(page.getByText('Notes importées')).toBeVisible();
    await expect(page.getByText('Vérification', { exact: true })).toBeVisible();
    await expect(page.getByText('Délibération provisoire')).toBeVisible();
    await expect(page.getByText('PV définitif')).toBeVisible();

    // 4 KPIs
    await expect(page.getByText('Étudiants au PV')).toBeVisible();
    await expect(page.getByText('Éléments délibérés')).toBeVisible();
    await expect(page.getByText('Validations par compensation')).toBeVisible();
    await expect(page.getByText('Anomalies à traiter')).toBeVisible();

    // Chart, alerts, and table
    await expect(page.getByText('RECH OPER : deux groupes plutôt qu\'une cloche')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'À traiter' })).toBeVisible();
    await expect(page.getByText('Réussite par élément')).toBeVisible();
    await expect(page.getByText('↳ Français')).toBeVisible();
    await expect(page.getByText('↳ Anglais')).toBeVisible();
  });

  test('SCO-DASH-002: Importer un PV CTA and anomaly report links navigate to /scolarite/imports/nouveau', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite');
    await page.getByRole('button', { name: 'Importer un PV' }).click();
    await expect(page).toHaveURL(/\/scolarite\/imports\/nouveau$/);
    await expect(page.locator('h1')).toContainText('Import des notes');

    await page.goto('/scolarite');
    await page.getByRole('link', { name: "Voir le rapport d'import" }).click();
    await expect(page).toHaveURL(/\/scolarite\/imports\/nouveau$/);
  });

  test('SCO-DASH-003: Displays error alert on mock failure and recovers on retry', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    let shouldFail = true;
    await page.route('**/mocks/notes/dashboard.json', (route) => {
      if (shouldFail) {
        return route.fulfill({ status: 500, contentType: 'application/json', body: '{}' });
      }
      return route.continue();
    });

    await page.goto('/scolarite');
    await expect(page.locator('[role="alert"]')).toBeVisible();
    shouldFail = false;
    await page.getByRole('button', { name: 'Réessayer' }).click();
    await expect(page.locator('h1')).toContainText('Semestre S2');
  });
});
