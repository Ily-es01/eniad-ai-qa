import path from 'node:path';
import { test, expect } from '@playwright/test';
import { config } from '../../../src/config/env.js';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Scolarité — Import des notes (SCO-IMP)', () => {
  test('SCO-IMP-001: Rejects invalid extension and disables confirmation when blocking anomaly exists', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/imports/nouveau');
    await expect(page.locator('h1')).toContainText('Import des notes');

    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(path.join(config.fixturesDir, 'invalid-pv.csv'));
    await expect(page.locator('[role="alert"]')).toContainText('Format non supporté');

    await fileInput.setInputFiles(path.join(config.fixturesDir, 'sample-pv.txt'));
    await expect(page.getByText('Métadonnées détectées')).toBeVisible();
    await expect(page.getByText('Rapport de contrôle')).toBeVisible();
    await expect(page.getByText('Aperçu des notes avant confirmation')).toBeVisible();
    await expect(page.getByRole('button', { name: "Confirmer l'import" })).toBeDisabled();
  });

  test('SCO-IMP-002: Rejects empty .txt file (0 bytes)', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/imports/nouveau');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'empty-pv.txt',
      mimeType: 'text/plain',
      buffer: Buffer.alloc(0),
    });

    await expect(page.locator('[role="alert"]')).toContainText('non vide');
  });

  test('SCO-IMP-003: Rejects oversized .txt file (> 5 Mo)', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/imports/nouveau');
    await page.locator('input[type="file"]').setInputFiles({
      name: 'large-pv.txt',
      mimeType: 'text/plain',
      buffer: Buffer.alloc(5 * 1024 * 1024 + 128, 'A'),
    });

    await expect(page.locator('[role="alert"]')).toContainText('inférieur à');
  });

  test('SCO-IMP-004: Allows confirmation when no blocking anomaly exists and supports reset', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.route('**/mocks/notes/rapport-import.json', async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      json.anomalies = json.anomalies.filter((a) => a.gravite !== 'BLOQUANT');
      return route.fulfill({ json });
    });

    await page.goto('/scolarite/imports/nouveau');
    await page.locator('input[type="file"]').setInputFiles(path.join(config.fixturesDir, 'sample-pv.txt'));

    const confirmBtn = page.getByRole('button', { name: "Confirmer l'import" });
    await expect(confirmBtn).toBeEnabled();
    await confirmBtn.click();

    await expect(page.getByText('Import confirmé')).toBeVisible();
    await page.getByRole('button', { name: 'Importer un autre fichier' }).click();
    await expect(page.getByText('Déposez un fichier PV (.txt) ici')).toBeVisible();
  });
});
