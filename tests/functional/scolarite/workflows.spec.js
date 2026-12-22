import path from 'node:path';
import { test, expect } from '@playwright/test';
import { config } from '../../../src/config/env.js';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Scolarité — End-to-End Business Workflows (E2E-SCO)', () => {
  test('E2E-SCO-001: Dashboard anomaly alert -> Import PV blocking check -> non-blocking confirm flow', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    // 1. Start on Dashboard and follow the anomaly report link
    await page.goto('/scolarite');
    await expect(page.getByRole('heading', { name: 'À traiter' })).toBeVisible();
    await page.getByRole('link', { name: "Voir le rapport d'import" }).click();
    await expect(page).toHaveURL(/\/scolarite\/imports\/nouveau$/);

    // 2. Upload PV with blocking anomaly: confirm must stay disabled
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(path.join(config.fixturesDir, 'sample-pv.txt'));
    await expect(page.getByText('Rapport de contrôle')).toBeVisible();
    const confirmBtn = page.getByRole('button', { name: "Confirmer l'import" });
    await expect(confirmBtn).toBeDisabled();

    // 3. Intercept report without blocking anomalies, re-upload, and confirm
    await page.route('**/mocks/notes/rapport-import.json', async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      json.anomalies = json.anomalies.filter((a) => a.gravite !== 'BLOQUANT');
      return route.fulfill({ json });
    });

    await fileInput.setInputFiles({
      name: 'clean-pv.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('260101;Alami;Youssef;14.5\n', 'utf8'),
    });
    await expect(confirmBtn).toBeEnabled();
    await confirmBtn.click();
    await expect(page.getByText('Import confirmé')).toBeVisible();
  });

  test('E2E-SCO-002: Etudiants search (260103) -> Deliberations student result modal inspection', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    // 1. Locate Chraibi Imane (260103) in Etudiants & Inscriptions
    await page.goto('/scolarite/etudiants');
    await page.locator('input[type="search"]').fill('260103');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText('Chraibi')).toBeVisible();

    // 2. Navigate to Deliberations & PV and open Chraibi Imane's detail modal
    await page.goto('/scolarite/deliberations');
    const chraibiRow = page.locator('tbody tr', { hasText: 'Chraibi' });
    await expect(chraibiRow).toBeVisible();
    await chraibiRow.getByRole('button', { name: 'Consulter' }).click();

    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Chraibi');
    await dialog.getByRole('button', { name: 'Fermer', exact: true }).last().click();
    await expect(dialog).toBeHidden();
  });

  test('E2E-SCO-003: Deliberations PV generation -> finalization workflow (mock in-memory)', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/deliberations');
    await page.getByRole('tab', { name: 'PV' }).click();
    await expect(page.getByText('Procès-verbaux générés')).toBeVisible();

    await page.getByRole('button', { name: 'Générer un PV' }).click();
    await expect(page.getByRole('button', { name: 'Finaliser le PV' })).toBeVisible();

    await page.getByRole('button', { name: 'Finaliser le PV' }).click();
    await expect(page.getByRole('button', { name: 'Finaliser le PV' })).toBeHidden();
  });
});
