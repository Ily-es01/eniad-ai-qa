import path from 'node:path';
import { evaluateAssertion } from '../assertions/assertionEngine.js';
import { config, isApprovedUrl } from '../config/env.js';

/**
 * Executes a single validated step using only allowlisted Playwright operations.
 */
export async function executeStep(page, step, evidence) {
  if (step.action === 'navigate') {
    const targetUrl = step.target.startsWith('http')
      ? step.target
      : `${config.baseUrl}${step.target}`;

    if (!isApprovedUrl(targetUrl)) {
      throw new Error(`Navigation blocked: unapproved origin for "${targetUrl}"`);
    }

    await page.goto(targetUrl, { waitUntil: 'domcontentloaded' });
    return {
      status: 'PASS',
      expected: `Navigate to ${step.target}`,
      actual: page.url(),
    };
  }

  if (step.action === 'wait_for_url') {
    await page.waitForURL(
      (url) =>
        step.target.startsWith('http')
          ? url.href.startsWith(step.target)
          : url.pathname.startsWith(step.target),
      { timeout: 15_000 },
    );
    return {
      status: 'PASS',
      expected: `URL reaches ${step.target}`,
      actual: page.url(),
    };
  }

  if (step.action === 'click') {
    const locator = page.locator(step.selector).first();
    await locator.waitFor({ state: 'visible', timeout: 10_000 });
    await locator.click();
    return {
      status: 'PASS',
      expected: `Click "${step.selector}"`,
      actual: 'Clicked',
    };
  }

  if (step.action === 'fill') {
    const locator = page.locator(step.selector).first();
    await locator.waitFor({ state: 'visible', timeout: 10_000 });
    await locator.fill(step.value);
    return {
      status: 'PASS',
      expected: `Fill "${step.selector}"`,
      actual: 'Filled',
    };
  }

  if (step.action === 'select') {
    const locator = page.locator(step.selector).first();
    await locator.waitFor({ state: 'visible', timeout: 10_000 });
    await locator.selectOption(step.value);
    return {
      status: 'PASS',
      expected: `Select "${step.value}" in "${step.selector}"`,
      actual: `Selected "${step.value}"`,
    };
  }

  if (step.action === 'upload') {
    const filePath = path.join(config.fixturesDir, step.fixture);
    const locator = page.locator(step.selector).first();
    await locator.waitFor({ state: 'attached', timeout: 10_000 });
    await locator.setInputFiles(filePath);
    return {
      status: 'PASS',
      expected: `Upload fixture "${step.fixture}"`,
      actual: `Uploaded "${step.fixture}"`,
    };
  }

  if (step.action === 'screenshot') {
    const saved = await evidence.captureScreenshot(step.name);
    return {
      status: 'PASS',
      expected: `Capture screenshot "${step.name}"`,
      actual: saved,
    };
  }

  // Remaining actions are deterministic assertions
  const assertion = await evaluateAssertion(page, step);
  return {
    status: assertion.passed ? 'PASS' : 'FAIL',
    expected: assertion.expected,
    actual: assertion.actual,
  };
}
