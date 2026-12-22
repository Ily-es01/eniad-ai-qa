import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';

test.describe('Étudiant — UI Reliability & Responsiveness (UI-ETU)', () => {
  test('UI-ETU-001: Browser reload preserves authenticated Student route and content', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.goto('/etudiant/notes');
    await expect(page.locator('h1')).toContainText('Mes notes');

    await page.reload();
    await expect(page).toHaveURL(/\/etudiant\/notes$/);
    await expect(page.locator('h1')).toContainText('Mes notes');
  });

  test('UI-ETU-002: Browser back and forward navigation works across Student routes', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    await page.goto('/etudiant/notes');
    await expect(page.locator('h1')).toContainText('Mes notes');

    await page.goto('/etudiant/parcours');
    await expect(page.locator('h1')).toContainText('Mon parcours');

    await page.goBack();
    await expect(page).toHaveURL(/\/etudiant\/notes$/);

    await page.goForward();
    await expect(page).toHaveURL(/\/etudiant\/parcours$/);
  });

  test('UI-ETU-003: Desktop and mobile viewports render without uncaught page errors', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'ETUDIANT');
    if (!ok) return;

    const pageErrors = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    for (const vp of [
      { width: 1280, height: 800 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto('/etudiant/notes');
      await expect(page.locator('h1')).toContainText('Mes notes');
    }

    expect(pageErrors).toEqual([]);
  });
});
