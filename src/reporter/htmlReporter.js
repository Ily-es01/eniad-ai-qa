import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/env.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function badgeColor(status) {
  switch (status) {
    case 'PASS':
      return '#15803d';
    case 'FAIL':
      return '#b91c1c';
    case 'BLOCKED':
      return '#b45309';
    default:
      return '#475569';
  }
}

export async function writeHtmlReport(runRecord) {
  const runDir = path.join(config.reportsDir, 'runs', runRecord.runId);
  await fs.mkdir(runDir, { recursive: true });

  const stepRows = (runRecord.steps || [])
    .map(
      (s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><code>${escapeHtml(s.action)}</code></td>
        <td>${escapeHtml(s.description || s.target || s.selector || s.name || '')}</td>
        <td><strong style="color:${badgeColor(s.status)}">${escapeHtml(s.status)}</strong></td>
        <td>${escapeHtml(s.expected || '—')}</td>
        <td>${escapeHtml(s.actual || s.error || '—')}</td>
      </tr>`,
    )
    .join('');

  const screenshotsHtml = (runRecord.evidence?.screenshots || [])
    .map(
      (src) => `
      <figure style="margin:0;">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(src)}" style="max-width:100%;border:1px solid #cbd5e1;border-radius:8px;" />
        <figcaption style="font-size:12px;color:#64748b;margin-top:4px;">${escapeHtml(src)}</figcaption>
      </figure>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>ENIAD AI QA Report — ${escapeHtml(runRecord.name)}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; margin: 32px; color: #0f172a; background: #f8fafc; }
    .card { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin-bottom: 20px; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; color: #fff; font-weight: 700; font-size: 13px; background: ${badgeColor(runRecord.status)}; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { text-align: left; padding: 10px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
    th { background: #f1f5f9; }
    code { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">${escapeHtml(runRecord.status)}</span>
    <h1 style="margin:12px 0 4px;">${escapeHtml(runRecord.name)}</h1>
    <p style="margin:0;color:#475569;">${escapeHtml(runRecord.description)}</p>
    <p style="margin:12px 0 0;font-size:13px;color:#64748b;">
      Run ID: <code>${escapeHtml(runRecord.runId)}</code> ·
      Role: <strong>${escapeHtml(runRecord.role)}</strong> ·
      Module: <strong>${escapeHtml(runRecord.module)}</strong> ·
      Data Mode: <strong>${escapeHtml(runRecord.dataMode || 'mock')}</strong> ·
      Duration: <strong>${escapeHtml(runRecord.durationMs)} ms</strong> ·
      Timestamp: ${escapeHtml(runRecord.timestamp)}
    </p>
    ${runRecord.failureReason ? `<p style="margin:12px 0 0;color:#b91c1c;"><strong>Summary:</strong> ${escapeHtml(runRecord.failureCategory || 'Error')} — ${escapeHtml(runRecord.failureReason)}</p>` : ''}
  </div>

  <div class="card">
    <h2>Execution Steps &amp; Deterministic Assertions</h2>
    <table>
      <thead>
        <tr><th>#</th><th>Action</th><th>Target</th><th>Status</th><th>Expected</th><th>Actual</th></tr>
      </thead>
      <tbody>${stepRows}</tbody>
    </table>
  </div>

  <div class="card">
    <h2>Evidence</h2>
    <p style="font-size:13px;color:#475569;">
      Console Errors: <strong>${(runRecord.evidence?.consoleErrors || []).length}</strong> ·
      Failed Network Requests: <strong>${(runRecord.evidence?.networkFailures || []).length}</strong>
      ${runRecord.evidence?.trace ? ` · Trace: <a href="${escapeHtml(runRecord.evidence.trace)}">trace.zip</a>` : ''}
    </p>
    ${(runRecord.evidence?.consoleErrors || []).length ? `<pre style="background:#fef2f2;padding:12px;border-radius:8px;overflow:auto;">${escapeHtml(runRecord.evidence.consoleErrors.join('\n'))}</pre>` : ''}
    <div class="grid">${screenshotsHtml || '<p style="color:#64748b;">No screenshots captured.</p>'}</div>
  </div>
</body>
</html>`;

  const reportPath = path.join(runDir, 'report.html');
  await fs.writeFile(reportPath, html, 'utf8');
  return `/reports/runs/${runRecord.runId}/report.html`;
}
