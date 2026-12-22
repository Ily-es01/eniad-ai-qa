import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Étudiant — Relevés et attestations (ETU-DOCS)', () => {
  test('ETU-DOCS-001: Displays transcripts and certificates list', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.goto('/etudiant/documents');
    await expect(page).toHaveURL(/\/etudiant\/documents$/);
    await expect(page.locator('h1')).toContainText('Relevés et attestations');
    await expect(page.getByRole('table').getByText('releve-260103-S1.pdf')).toBeVisible();
  });

  test('ETU-DOCS-002: Empty documents dataset renders empty state', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.route('**/mocks/document/documents.json', (route) =>
      route.fulfill({ json: { content: [], totalElements: 0 } }),
    );

    await page.goto('/etudiant/documents');
    await expect(page.getByText('Aucun document disponible')).toBeVisible();
  });

  test('ETU-DOCS-003: Displays error alert when documents mock fails with HTTP 500', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.route('**/mocks/document/documents.json', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
    );

    await page.goto('/etudiant/documents');
    await expect(page.getByText('Erreur de chargement')).toBeVisible();
  });
});
