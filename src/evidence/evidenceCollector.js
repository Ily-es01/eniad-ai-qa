import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/env.js';

function redactSecrets(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [REDACTED]')
    .replace(/(password|token|secret|api_key)\s*[:=]\s*\S+/gi, '$1=[REDACTED]');
}

export async function createEvidenceCollector(runId, page, context) {
  const runDir = path.join(config.reportsDir, 'runs', runId);
  const screenshotsDir = path.join(runDir, 'screenshots');
  await fs.mkdir(screenshotsDir, { recursive: true });

  const consoleErrors = [];
  const networkFailures = [];
  const screenshots = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(redactSecrets(msg.text()));
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(redactSecrets(err.message));
  });

  page.on('requestfailed', (req) => {
    networkFailures.push({
      url: redactSecrets(req.url()),
      method: req.method(),
      reason: req.failure()?.errorText || 'Request failed',
    });
  });

  await context.tracing.start({ screenshots: true, snapshots: true });

  return {
    runDir,
    async captureScreenshot(filename) {
      const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
      const fullPath = path.join(screenshotsDir, safeName);
      await page.screenshot({ path: fullPath, fullPage: true });
      const relativePath = `screenshots/${safeName}`;
      screenshots.push(relativePath);
      return relativePath;
    },
    async finalizeTrace(keepTrace) {
      const tracePath = path.join(runDir, 'trace.zip');
      if (keepTrace) {
        await context.tracing.stop({ path: tracePath });
        return 'trace.zip';
      }
      await context.tracing.stop();
      return null;
    },
    getSummary() {
      return {
        consoleErrors,
        networkFailures,
        screenshots,
      };
    },
  };
}
