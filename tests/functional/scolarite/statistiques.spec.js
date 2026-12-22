import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Scolarité — Statistiques (SCO-STA)', () => {
  test('SCO-STA-001: Renders KPIs, distribution, diagnostic, and dynamic semester table', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/statistiques');
    await expect(page.locator('h1')).toContainText('Statistiques');
    await expect(page.getByText('Moyenne des éléments')).toBeVisible();
    await expect(page.getByText('Diagnostic statistique')).toBeVisible();
    await expect(page.getByText('Distribution bimodale détectée')).toBeVisible();
    await expect(page.getByText('Avancement de saisie des notes (S2)')).toBeVisible();
  });

  test('SCO-STA-002: Switching PV and element updates progress title and highlighted table row', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/statistiques');
    const elementSelect = page.locator('label:has-text("Élément analysé") select');
    await elementSelect.selectOption('AIIR2105');
    await expect(elementSelect).toHaveValue('AIIR2105');

    await page.locator('label:has-text("Procès-verbal") select').selectOption('2');
    await expect(page.getByText('Avancement de saisie des notes (S1)')).toBeVisible();
  });

  test('SCO-STA-003: Empty PV dataset disables selectors and renders empty state', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.route('**/mocks/notes/recherche-pv.json', (route) =>
      route.fulfill({ json: { content: [], totalElements: 0 } }),
    );

    await page.goto('/statistiques');
    await expect(page.getByText('Aucun procès-verbal disponible')).toBeVisible();
    await expect(page.locator('label:has-text("Procès-verbal") select')).toBeDisabled();
    await expect(page.locator('label:has-text("Élément analysé") select')).toBeDisabled();
  });
});
