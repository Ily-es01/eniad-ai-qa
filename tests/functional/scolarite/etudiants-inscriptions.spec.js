import { test, expect } from '@playwright/test';
import { authenticateOrSkip } from '../../helpers/auth.js';
import { selectDropdownOption } from '../../helpers/ui.js';

test.describe('Scolarité — Étudiants et inscriptions (SCO-ETU)', () => {
  test('SCO-ETU-001: Searches students by name, French accents, and handles nonexistent query', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/etudiants');
    await expect(page.locator('h1')).toContainText('Étudiants et inscriptions');

    const searchInput = page.locator('input[type="search"]');
    await searchInput.fill('Chraibi');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText('260103')).toBeVisible();

    await searchInput.fill('Chaïmae');
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await expect(page.getByText('Zerouali')).toBeVisible();

    await searchInput.fill('INEXISTANT-99999');
    await expect(page.getByText('Aucun étudiant trouvé.')).toBeVisible();
  });

  test('SCO-ETU-002: Creates and edits a student via modal form (in-memory)', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/etudiants');
    await page.getByRole('button', { name: 'Nouvel étudiant' }).click();

    const dialog = page.locator('dialog[open]');
    await expect(dialog).toBeVisible();
    await dialog.locator('label:has-text("N° Étudiant") input').fill('269999');
    await dialog.locator('label:has-text("CNE") input').fill('R999999999');
    await dialog.getByRole('textbox', { name: 'Nom', exact: true }).fill('Testeur');
    await dialog.getByRole('textbox', { name: 'Prénom', exact: true }).fill('Synthétique');
    await dialog.locator('label:has-text("E-mail") input').fill('testeur.qa@exemple.ma');
    await dialog.getByRole('button', { name: 'Enregistrer' }).click();

    await expect(dialog).toBeHidden();
    await expect(page.getByRole('table').getByText('269999')).toBeVisible();

    // Edit newly created student
    await page.getByRole('button', { name: 'Modifier le dossier' }).click();
    await expect(dialog).toBeVisible();
    await dialog.locator('label:has-text("Prénom") input').fill('Modifié');
    await dialog.getByRole('button', { name: 'Enregistrer' }).click();
    await expect(page.getByRole('cell', { name: 'Testeur Modifié' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Testeur Modifié' })).toBeVisible();
  });

  test('SCO-ETU-003: Inscriptions tab filters dossiers and creates a new dossier', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/etudiants');
    await page.getByRole('tab', { name: 'Inscriptions' }).click();
    await expect(page.getByText("Dossiers d'inscription")).toBeVisible();

    await selectDropdownOption(page, 'Statut', "Liste d'attente");
    await expect(page.locator('tbody tr')).toHaveCount(1);
    await selectDropdownOption(page, 'Statut', 'Tous les statuts');

    await page.getByRole('button', { name: 'Nouvelle inscription' }).click();
    const dialog = page.locator('dialog[open]');
    await dialog.locator('label:has-text("CNE") input').fill('R888888888');
    await dialog.getByRole('textbox', { name: 'Nom', exact: true }).fill('Candidat');
    await dialog.getByRole('textbox', { name: 'Prénom', exact: true }).fill('Qa');
    await dialog.locator('label:has-text("E-mail") input').fill('candidat.qa@exemple.ma');
    await dialog.getByRole('button', { name: 'Enregistrer' }).click();

    await expect(page.getByRole('cell', { name: 'R888888888' })).toBeVisible();
  });

  test('SCO-ETU-004: Historique tab displays academic and dossier history tables', async ({ page }, testInfo) => {
    const ok = await authenticateOrSkip(testInfo, page, 'SCOLARITE');
    if (!ok) return;

    await page.goto('/scolarite/etudiants');
    await page.getByRole('tab', { name: 'Historique' }).click();
    await expect(page.getByText('Parcours académique actuel')).toBeVisible();
    await expect(page.getByText("Suivi des dossiers d'inscription")).toBeVisible();
  });
});
