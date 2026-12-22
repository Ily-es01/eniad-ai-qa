import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Scolarité — Archives (SCO-ARC)', () => {
  test('SCO-ARC-001: Displays empty state when all mock records belong to the open year', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/archives');
    await expect(page.locator('h1')).toContainText('Archives');
    await expect(page.getByText('Aucune archive disponible')).toBeVisible();
  });

  test('SCO-ARC-002: Displays closed-year archives, filters, opens preview, and enforces read-only mode', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.route('**/mocks/document/documents.json', (route) =>
      route.fulfill({
        json: {
          content: [
            {
              id: 99,
              type: 'PV',
              nomFichier: 'PV-AIIR1005-2024-2025-S2-definitif.pdf',
              pvId: 2,
              anneeUniversitaire: '2024-2025',
              version: 1,
              statut: 'DEFINITIF',
              dateCreation: '2025-07-10T10:00:00Z',
            },
          ],
        },
      }),
    );

    await page.goto('/scolarite/archives');
    await expect(page.getByText('PV archivés')).toBeVisible();
    await expect(page.getByText('PV-AIIR1005-2024-2025-S2-definitif.pdf').first()).toBeVisible();

    // Ensure read-only: no edit or delete buttons exist
    await expect(page.getByRole('button', { name: /Modifier|Supprimer/i })).toHaveCount(0);

    // Preview PDF & controlled mock download warning
    await page.getByRole('button', { name: 'Aperçu PDF' }).click();
    await expect(page.getByText('Source Gateway :')).toBeVisible();

    await page.getByRole('button', { name: 'Télécharger' }).last().click();
    await expect(page.getByText('Téléchargement PDF indisponible en mode mocks')).toBeVisible();
  });
});
