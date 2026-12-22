import { isApprovedUrl } from '../config/env.js';

/**
 * Deterministic assertion engine.
 * Never delegates PASS/FAIL decisions to an LLM.
 */
export async function evaluateAssertion(page, step) {
  switch (step.action) {
    case 'assert_visible': {
      const locator = page.locator(step.selector).first();
      await locator.waitFor({ state: 'visible', timeout: 10_000 });
      const visible = await locator.isVisible();
      return {
        passed: visible,
        expected: `Element "${step.selector}" is visible`,
        actual: visible ? 'Visible' : 'Not visible',
      };
    }

    case 'assert_hidden': {
      const locator = page.locator(step.selector).first();
      await locator.waitFor({ state: 'hidden', timeout: 10_000 });
      const visible = await locator.isVisible();
      return {
        passed: !visible,
        expected: `Element "${step.selector}" is hidden`,
        actual: visible ? 'Still visible' : 'Hidden',
      };
    }

    case 'assert_text': {
      const locator = page.locator(step.selector).first();
      await locator.waitFor({ state: 'visible', timeout: 10_000 });
      const actualText = (await locator.innerText()).trim();
      const passed = actualText.toLowerCase().includes(step.expected.toLowerCase());
      return {
        passed,
        expected: `Text matching "${step.expected}" in "${step.selector}"`,
        actual: actualText,
      };
    }

    case 'assert_url': {
      const expectedTarget = step.target;
      if (expectedTarget.startsWith('http') && !isApprovedUrl(expectedTarget)) {
        throw new Error(`Unapproved assertion URL: ${expectedTarget}`);
      }
      await page.waitForURL(
        (url) =>
          expectedTarget.startsWith('http')
            ? url.href.startsWith(expectedTarget)
            : url.pathname.startsWith(expectedTarget),
        { timeout: 10_000 },
      );
      const currentUrl = page.url();
      return {
        passed: true,
        expected: `URL matches "${expectedTarget}"`,
        actual: currentUrl,
      };
    }

    case 'assert_disabled': {
      const locator = page.locator(step.selector).first();
      await locator.waitFor({ state: 'attached', timeout: 10_000 });
      const disabled = await locator.isDisabled();
      return {
        passed: disabled,
        expected: `Element "${step.selector}" is disabled`,
        actual: disabled ? 'Disabled' : 'Enabled',
      };
    }

    case 'assert_enabled': {
      const locator = page.locator(step.selector).first();
      await locator.waitFor({ state: 'attached', timeout: 10_000 });
      const enabled = await locator.isEnabled();
      return {
        passed: enabled,
        expected: `Element "${step.selector}" is enabled`,
        actual: enabled ? 'Enabled' : 'Disabled',
      };
    }

    case 'assert_count': {
      const count = await page.locator(step.selector).count();
      const passed =
        step.exact !== undefined
          ? count === step.exact
          : count >= (step.min ?? 1);
      return {
        passed,
        expected:
          step.exact !== undefined
            ? `Count == ${step.exact} for "${step.selector}"`
            : `Count >= ${step.min ?? 1} for "${step.selector}"`,
        actual: `Count = ${count}`,
      };
    }

    default:
      throw new Error(`Unsupported assertion action: ${step.action}`);
  }
}
