import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Scolarité — UI Reliability & Responsiveness (UI-REL)', () => {
  test('UI-REL-001: Browser reload preserves authenticated Scolarité route and content', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/etudiants');
    await expect(page.locator('h1')).toContainText('Étudiants et inscriptions');

    await page.reload();
    await expect(page).toHaveURL(/\/scolarite\/etudiants$/);
    await expect(page.locator('h1')).toContainText('Étudiants et inscriptions');
  });

  test('UI-REL-002: Browser back and forward navigation works across Scolarité routes', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite');
    await expect(page.locator('h1')).toContainText('Semestre S2');

    await page.goto('/statistiques');
    await expect(page.locator('h1')).toContainText('Statistiques');

    await page.goBack();
    await expect(page).toHaveURL(/\/scolarite$/);
    await expect(page.locator('h1')).toContainText('Semestre S2');

    await page.goForward();
    await expect(page).toHaveURL(/\/statistiques$/);
    await expect(page.locator('h1')).toContainText('Statistiques');
  });

  test('UI-REL-003: Desktop, tablet, and mobile viewports render without uncaught page errors', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    const viewports = [
      { width: 1280, height: 800 },
      { width: 768, height: 1024 },
      { width: 390, height: 844 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      await page.goto('/scolarite');
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.getByText('Étudiants au PV')).toBeVisible();
    }

    expect(pageErrors).toEqual([]);
  });

  test('UI-REL-004: Escape key closes open detail modal in Deliberations', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/deliberations');
    await page.getByRole('button', { name: 'Consulter' }).first().click();

    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});
