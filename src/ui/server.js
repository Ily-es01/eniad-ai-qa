import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { APP_ROUTES, ROLE_HOMES } from '../config/appMap.js';
import { config } from '../config/env.js';
import { PREDEFINED_SCENARIOS } from '../planner/deterministicPlanner.js';
import { planFromObjective } from '../planner/planner.js';
import { getRunById, readHistory } from '../reporter/historyStore.js';
import { checkServiceReachable, executePlan } from '../runner/orchestrator.js';
import { validatePlan } from '../validator/validatePlan.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.zip': 'application/zip',
};

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

async function serveStaticFile(res, baseDir, relPath) {
  const normalized = path.normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, '');
  const fullPath = path.join(baseDir, normalized);
  if (!fullPath.startsWith(baseDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  try {
    const content = await fs.readFile(fullPath);
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
}

export function createQaServer() {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', `http://localhost:${config.qaPort}`);
    const { pathname } = url;

    try {
      if (req.method === 'GET' && pathname === '/api/health') {
        const [frontendUp, keycloakUp] = await Promise.all([
          checkServiceReachable(config.baseUrl),
          checkServiceReachable(`${config.keycloakUrl}/realms/eniad`),
        ]);
        return sendJson(res, 200, {
          ok: true,
          baseUrl: config.baseUrl,
          keycloakUrl: config.keycloakUrl,
          frontendReachable: frontendUp,
          keycloakReachable: keycloakUp,
          aiMode: config.aiProvider === 'gemini' && Boolean(config.geminiApiKey) ? 'gemini' : 'deterministic',
        });
      }

      if (req.method === 'GET' && pathname === '/api/discovery') {
        return sendJson(res, 200, { roleHomes: ROLE_HOMES, routes: APP_ROUTES });
      }

      if (req.method === 'GET' && pathname === '/api/scenarios') {
        return sendJson(res, 200, { scenarios: PREDEFINED_SCENARIOS });
      }

      if (req.method === 'GET' && pathname === '/api/history') {
        const history = await readHistory();
        return sendJson(res, 200, { history });
      }

      if (req.method === 'GET' && pathname.startsWith('/api/runs/')) {
        const runId = pathname.replace('/api/runs/', '');
        const run = await getRunById(runId);
        return run ? sendJson(res, 200, run) : sendJson(res, 404, { error: 'Run not found' });
      }

      if (req.method === 'POST' && pathname === '/api/plan') {
        const { objective } = await readJsonBody(req);
        const planned = await planFromObjective(objective);
        return sendJson(res, 200, planned);
      }

      if (req.method === 'POST' && pathname === '/api/execute') {
        const body = await readJsonBody(req);
        const rawPlan = body.scenarioId
          ? PREDEFINED_SCENARIOS.find((s) => s.id === body.scenarioId)
          : body.plan;

        if (!rawPlan) {
          return sendJson(res, 400, { error: 'Missing plan or unknown scenarioId' });
        }

        const validation = validatePlan(rawPlan);
        if (!validation.valid) {
          return sendJson(res, 400, { error: 'Plan validation failed', errors: validation.errors });
        }

        const result = await executePlan(validation.plan);
        return sendJson(res, 200, result);
      }

      if (req.method === 'GET' && pathname.startsWith('/reports/')) {
        return serveStaticFile(res, config.reportsDir, pathname.replace('/reports/', ''));
      }

      if (req.method === 'GET') {
        const target = pathname === '/' ? 'index.html' : pathname.slice(1);
        return serveStaticFile(res, PUBLIC_DIR, target);
      }

      res.writeHead(405);
      res.end('Method not allowed');
    } catch (err) {
      sendJson(res, 500, { error: err?.message || 'Internal server error' });
    }
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const server = createQaServer();
  server.listen(config.qaPort, () => {
    console.log(`ENIAD AI QA Dashboard running at http://localhost:${config.qaPort}`);
  });
}
