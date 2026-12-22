import { chromium } from '@playwright/test';
import { config, isApprovedUrl } from '../config/env.js';
import { createEvidenceCollector } from '../evidence/evidenceCollector.js';
import { appendHistory } from '../reporter/historyStore.js';
import { writeHtmlReport } from '../reporter/htmlReporter.js';
import { validatePlan } from '../validator/validatePlan.js';
import { loginWithKeycloak } from './auth.js';
import { executeStep } from './browserTools.js';

export async function checkServiceReachable(url, timeoutMs = 2000) {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    clearTimeout(timer);
    return res.status < 500;
  } catch {
    return false;
  }
}

export async function executePlan(rawPlan) {
  const startedAt = Date.now();
  const runId = `run-${new Date().toISOString().replace(/[:.]/g, '-')}`;

  const validation = validatePlan(rawPlan);
  if (!validation.valid) {
    const invalidRecord = {
      runId,
      name: rawPlan?.name || 'Invalid Plan',
      description: rawPlan?.description || '',
      module: rawPlan?.module || 'unknown',
      role: rawPlan?.role || 'ANONYMOUS',
      dataMode: rawPlan?.dataMode || 'mock',
      status: 'BLOCKED',
      failureCategory: 'Planning',
      failureReason: validation.errors.join('; '),
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      steps: [],
      evidence: { consoleErrors: [], networkFailures: [], screenshots: [], trace: null },
    };
    invalidRecord.reportUrl = await writeHtmlReport(invalidRecord);
    await appendHistory(invalidRecord);
    return invalidRecord;
  }

  const plan = validation.plan;

  // Prerequisite checks: Frontend & Keycloak availability
  const frontendUp = await checkServiceReachable(config.baseUrl);
  if (!frontendUp) {
    const blocked = {
      runId,
      ...plan,
      status: 'BLOCKED',
      failureCategory: 'Environment',
      failureReason: `ENIAD frontend is not reachable at ${config.baseUrl}. Start gestion-eniad before executing browser tests.`,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      steps: plan.steps.map((s) => ({ ...s, status: 'SKIPPED', expected: '—', actual: 'Skipped (frontend unavailable)' })),
      evidence: { consoleErrors: [], networkFailures: [], screenshots: [], trace: null },
    };
    blocked.reportUrl = await writeHtmlReport(blocked);
    await appendHistory(blocked);
    return blocked;
  }

  if (plan.authentication) {
    const keycloakUp = await checkServiceReachable(`${config.keycloakUrl}/realms/eniad`);
    if (!keycloakUp) {
      const blocked = {
        runId,
        ...plan,
        status: 'BLOCKED',
        failureCategory: 'Environment',
        failureReason: `Keycloak is not reachable at ${config.keycloakUrl}. Start Keycloak before executing authenticated tests.`,
        durationMs: Date.now() - startedAt,
        timestamp: new Date().toISOString(),
        steps: plan.steps.map((s) => ({ ...s, status: 'SKIPPED', expected: '—', actual: 'Skipped (Keycloak unavailable)' })),
        evidence: { consoleErrors: [], networkFailures: [], screenshots: [], trace: null },
      };
      blocked.reportUrl = await writeHtmlReport(blocked);
      await appendHistory(blocked);
      return blocked;
    }
  }

  let browser;
  const stepResults = [];
  let finalStatus = 'PASS';
  let failureCategory = null;
  let failureReason = null;

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    // Enforce origin restriction on all main-frame navigations
    await page.route('**/*', (route) => {
      const req = route.request();
      if (req.isNavigationRequest() && req.frame() === page.mainFrame() && !isApprovedUrl(req.url())) {
        return route.abort();
      }
      return route.continue();
    });

    const evidence = await createEvidenceCollector(runId, page, context);

    try {
      if (plan.authentication) {
        await loginWithKeycloak(page, plan.role);
      }

      for (let i = 0; i < plan.steps.length; i += 1) {
        const step = plan.steps[i];
        try {
          const res = await executeStep(page, step, evidence);
          stepResults.push({ ...step, ...res });
          if (res.status === 'FAIL') {
            finalStatus = 'FAIL';
            failureCategory = 'Application';
            failureReason = `Step ${i + 1} (${step.action}) failed: expected ${res.expected}, got ${res.actual}`;
            await evidence.captureScreenshot(`failure-step-${i + 1}.png`).catch(() => {});
            break;
          }
        } catch (stepErr) {
          finalStatus = stepErr?.statusCode || 'FAIL';
          failureCategory = stepErr?.category || (step.action.startsWith('assert_') ? 'Application' : 'Automation');
          failureReason = stepErr?.message || 'Step execution failed';
          stepResults.push({
            ...step,
            status: finalStatus,
            expected: step.target || step.selector || step.action,
            actual: failureReason,
          });
          await evidence.captureScreenshot(`error-step-${i + 1}.png`).catch(() => {});
          break;
        }
      }
    } catch (authErr) {
      finalStatus = authErr?.statusCode || 'BLOCKED';
      failureCategory = authErr?.category || 'Authentication';
      failureReason = authErr?.message || 'Authentication failed';
      await evidence.captureScreenshot('auth-error.png').catch(() => {});
    }

    // Mark remaining unexecuted steps as SKIPPED
    while (stepResults.length < plan.steps.length) {
      const skipped = plan.steps[stepResults.length];
      stepResults.push({ ...skipped, status: 'SKIPPED', expected: '—', actual: 'Skipped after earlier failure' });
    }

    const traceFile = await evidence.finalizeTrace(finalStatus !== 'PASS');
    const summaryEvidence = evidence.getSummary();

    const record = {
      runId,
      ...plan,
      status: finalStatus,
      failureCategory,
      failureReason,
      durationMs: Date.now() - startedAt,
      timestamp: new Date().toISOString(),
      steps: stepResults,
      evidence: {
        ...summaryEvidence,
        trace: traceFile ? `/reports/runs/${runId}/${traceFile}` : null,
      },
    };

    record.reportUrl = await writeHtmlReport(record);
    await appendHistory(record);
    return record;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
