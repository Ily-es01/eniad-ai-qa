const envStatusEl = document.getElementById('env-status');
const objectiveInput = document.getElementById('objective-input');
const planBtn = document.getElementById('plan-btn');
const planOutput = document.getElementById('plan-output');
const scenariosList = document.getElementById('scenarios-list');
const historyList = document.getElementById('history-list');
const discoveryTable = document.getElementById('discovery-table');

let currentPlan = null;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function refreshHealth() {
  const res = await fetch('/api/health').then((r) => r.json());
  envStatusEl.innerHTML = `
    <span class="pill ${res.frontendReachable ? 'ok' : 'warn'}">Frontend (${esc(res.baseUrl)}): ${res.frontendReachable ? 'Online' : 'Offline'}</span>
    <span class="pill ${res.keycloakReachable ? 'ok' : 'warn'}">Keycloak (${esc(res.keycloakUrl)}): ${res.keycloakReachable ? 'Online' : 'Offline'}</span>
    <span class="pill">Planner: ${esc(res.aiMode)}</span>
  `;
}

async function refreshHistory() {
  const { history } = await fetch('/api/history').then((r) => r.json());
  if (!history.length) {
    historyList.innerHTML = '<p class="muted">No executions recorded yet.</p>';
    return;
  }

  historyList.innerHTML = history
    .map(
      (run) => `
      <div class="item">
        <div>
          <div class="item-title"><span class="badge ${esc(run.status)}">${esc(run.status)}</span> ${esc(run.name)}</div>
          <p class="item-meta">Role: ${esc(run.role)} · ${esc(run.durationMs)} ms · ${esc(run.dataMode || 'mock')}</p>
          ${run.failureReason ? `<p class="item-meta" style="color:#b91c1c;">${esc(run.failureCategory)}: ${esc(run.failureReason)}</p>` : ''}
        </div>
        ${run.reportUrl ? `<a class="btn btn-secondary" style="display:inline-flex;align-items:center;text-decoration:none;" href="${esc(run.reportUrl)}" target="_blank">Report</a>` : ''}
      </div>`,
    )
    .join('');
}

async function runScenario(scenarioId) {
  const btn = document.querySelector(`[data-scenario="${scenarioId}"]`);
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Running…';
  }
  try {
    await fetch('/api/execute', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scenarioId }),
    });
    await refreshHistory();
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Run';
    }
  }
}

async function loadScenarios() {
  const { scenarios } = await fetch('/api/scenarios').then((r) => r.json());
  scenariosList.innerHTML = scenarios
    .map(
      (s) => `
      <div class="item">
        <div>
          <div class="item-title">${esc(s.id)} — ${esc(s.name)}</div>
          <p class="item-meta">Role: ${esc(s.role)} · Module: ${esc(s.module)} · ${s.steps.length} steps</p>
        </div>
        <button class="btn btn-secondary" type="button" data-scenario="${esc(s.id)}">Run</button>
      </div>`,
    )
    .join('');

  scenariosList.querySelectorAll('[data-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => runScenario(btn.dataset.scenario));
  });
}

async function loadDiscovery() {
  const { routes } = await fetch('/api/discovery').then((r) => r.json());
  discoveryTable.innerHTML = `
    <table>
      <thead><tr><th>Path</th><th>Module</th><th>Roles</th><th>Status</th><th>Data Mode</th></tr></thead>
      <tbody>
        ${routes
          .map(
            (r) => `
          <tr>
            <td><code>${esc(r.path)}</code></td>
            <td>${esc(r.module)}</td>
            <td>${esc(r.roles.join(', '))}</td>
            <td>${esc(r.status)}</td>
            <td>${esc(r.dataMode)}</td>
          </tr>`,
          )
          .join('')}
      </tbody>
    </table>`;
}

planBtn.addEventListener('click', async () => {
  const objective = objectiveInput.value.trim();
  if (!objective) return;
  planBtn.disabled = true;
  planBtn.textContent = 'Planning…';
  try {
    const res = await fetch('/api/plan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ objective }),
    }).then((r) => r.json());

    planOutput.classList.remove('hidden');
    if (res.status !== 'READY' || !res.plan) {
      currentPlan = null;
      planOutput.innerHTML = `
        <strong>Clarification needed (${esc(res.source)}):</strong>
        <ul>${(res.questions || []).map((q) => `<li>${esc(q)}</li>`).join('')}</ul>`;
      return;
    }

    currentPlan = res.plan;
    planOutput.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <strong>Validated Plan (${esc(res.source)}): ${esc(res.plan.name)}</strong>
        <button id="exec-plan-btn" class="btn btn-primary" type="button">Execute Plan</button>
      </div>
      <pre>${esc(JSON.stringify(res.plan, null, 2))}</pre>`;

    document.getElementById('exec-plan-btn').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = 'Executing…';
      try {
        await fetch('/api/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plan: currentPlan }),
        });
        await refreshHistory();
      } finally {
        btn.disabled = false;
        btn.textContent = 'Execute Plan';
      }
    });
  } finally {
    planBtn.disabled = false;
    planBtn.textContent = 'Generate Plan';
  }
});

await Promise.all([refreshHealth(), loadScenarios(), refreshHistory(), loadDiscovery()]);
