/**
 * Selects an option from the shared custom <Dropdown> component by its accessible label.
 * @param {import('@playwright/test').Page} page
 * @param {string} label
 * @param {string} optionText
 */
export async function selectDropdownOption(page, label, optionText) {
  await page.getByRole('button', { name: label }).click();
  await page.getByRole('option', { name: optionText, exact: true }).click();
}
