# ENIAD AI QA

Independent AI-assisted and deterministic Playwright QA platform for **ENIAD Gestion** (`http://localhost:4200`).

---

## Architecture

- `src/config/` — Environment configuration (`env.js`), origin allowlists, and `gestion-eniad` discovery map (`appMap.js`).
- `src/validator/` — Zod test-plan schema (`planSchema.js`) and allowlist/injection validator (`validatePlan.js`).
- `src/planner/` — Deterministic offline planner (`deterministicPlanner.js`), optional Gemini REST planner (`geminiPlanner.js`), and unified `planner.js`.
- `src/assertions/` — Deterministic Playwright assertion engine (`assertionEngine.js`).
- `src/evidence/` — Screenshots, Playwright traces, console errors, and failed network request collector with secret redaction.
- `src/runner/` — Keycloak browser login (`auth.js`), allowlisted browser tools (`browserTools.js`), and execution orchestrator (`orchestrator.js`).
- `src/reporter/` — Execution history store (`historyStore.js`) and HTML report generator (`htmlReporter.js`).
- `src/ui/` — QA Control Center HTTP server (`server.js`) and dashboard UI (`public/`).
- `tests/` — Deterministic Playwright suites (`smoke`, `authentication`, `authorization`, `functional`) and Node unit tests (`qa-unit`).

---

## Prerequisites

- Node.js 22+ and npm 11+
- Chromium installed for Playwright (`npx playwright install chromium`)
- Running ENIAD services (for browser tests):
  - Frontend: `http://localhost:4200`
  - Keycloak: `http://localhost:8180`

---

## Setup & Configuration

```bash
npm install
cp .env.example .env
```

Edit `.env` with your synthetic test account credentials for the two active roles (`TEST_SCOLARITE_*`, `TEST_ETUDIANT_*`). Never commit `.env`. (`ENSEIGNANT`, `DIRECTION`, and `COORDONNATEUR` are currently out of scope / not implemented.)

To enable optional Gemini AI planning (otherwise deterministic mode runs automatically):

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key-here
GEMINI_MODEL=gemini-2.0-flash
```

---

## Running ENIAD AI QA

### 1. Launch the QA Dashboard UI
```bash
npm start
# Open http://localhost:4300
```

### 2. Plan & Run from Natural Language (CLI)
```bash
# Generate and validate a JSON test plan
npm run qa:plan -- "Verify that an Etudiant can consult their grades"

# Plan + validate + execute in Playwright + generate HTML report
npm run qa:run -- "Verify that an Enseignant cannot access /scolarite/imports/nouveau"
```

### 3. Run Deterministic Test Suites
```bash
npm run test:unit       # QA unit tests (offline, no browser/Keycloak needed)
npm run test:smoke      # Smoke test
npm run test:auth       # Authentication & RBAC suites
npm run test:scolarite  # Scolarité functional suite
npm run test:etudiant   # Étudiant functional suite
npm test                # Complete Playwright suite
npm run report          # Open Playwright HTML report
```

---

## Viewing Reports & Evidence

- **QA Dashboard (`http://localhost:4300`):** View live environment status, execution history (`PASS` / `FAIL` / `BLOCKED` / `SKIPPED`), and open per-run HTML reports (`reports/runs/<runId>/report.html`) with screenshots and `trace.zip`.
- **Playwright HTML Report:** `npm run report` opens `playwright-report/index.html`.

---

## Documentation & Coverage

- `docs/SCOLARITE-COVERAGE-MATRIX.md` — Scolarité & RBAC scenario coverage matrix
- `docs/SCOLARITE-FRONTEND-AUDIT.md` — Scolarité frontend delivery audit
- `docs/SCOLARITE-DELIVERY-ROADMAP.md` — Prioritized frontend, backend/Gateway, and QA roadmap
- `docs/PROGRESS.md` — Milestone and QA triage log
