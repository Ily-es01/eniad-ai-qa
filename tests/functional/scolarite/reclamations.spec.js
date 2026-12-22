import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';
import { selectDropdownOption } from '../../helpers/ui.js';

test.describe('Scolarité — Réclamations (SCO-REC)', () => {
  test('SCO-REC-001: Displays summary KPIs, complaints table, and hides decision form for closed complaint', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/reclamations');
    await expect(page.locator('h1')).toContainText('Réclamations');
    await expect(page.getByText('Total réclamations')).toBeVisible();
    await expect(page.getByText('Liste des réclamations')).toBeVisible();

    // Select ACCEPTEE complaint (REC-0003)
    const rows = page.locator('tbody tr');
    await expect(rows).toHaveCount(3);
    await rows.nth(2).getByRole('button', { name: 'Consulter' }).click();
    await expect(page.getByText('Erreur de report confirmée').first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'Accepter et mettre à jour' })).toBeHidden();
  });

  test('SCO-REC-002: Filters by status including empty result state', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/reclamations');

    await selectDropdownOption(page, 'Statut', 'Déposée');
    await expect(page.locator('tbody tr')).toHaveCount(1);

    await selectDropdownOption(page, 'Statut', 'Rejetée');
    await expect(page.getByText('Aucune réclamation ne correspond aux filtres.')).toBeVisible();
  });

  test('SCO-REC-003: Validates decision justification and accepts a complaint with French accents', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/reclamations');
    const acceptBtn = page.getByRole('button', { name: 'Accepter et mettre à jour' });
    const rejectBtn = page.getByRole('button', { name: 'Rejeter' });

    // Empty / whitespace justification keeps buttons disabled
    await expect(acceptBtn).toBeDisabled();
    await expect(rejectBtn).toBeDisabled();

    await page.locator('textarea').fill('Révision validée après vérification de la copie.');
    await page.locator('input[type="number"]').fill('11.5');
    await expect(acceptBtn).toBeEnabled();
    await acceptBtn.click();

    await expect(page.getByText('Révision validée après vérification de la copie.').first()).toBeVisible();
    await expect(acceptBtn).toBeHidden();
  });
});
