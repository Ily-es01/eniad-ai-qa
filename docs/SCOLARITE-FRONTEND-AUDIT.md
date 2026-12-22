# Scolarité Frontend Delivery Audit

**Date:** 2026-12-21  
**Target application:** `gestion-eniad` (React + Vite + TanStack Query v5 + OIDC/Keycloak, strictly read-only during audit)  
**QA platform:** `eniad-ai-qa` (Playwright + deterministic planner + Zod route/action allowlisting)  
**QA baseline:** 30/30 Scolarité Playwright tests passing (after fixes to `SCO-REC-003` in `useReclamations.js` and `SCO-STA-003` in `useStatistiques.js`)

> **Key architectural finding:** `gestion-eniad` defaults to `UTILISER_MOCKS = true` (`src/api/mocks.js`: `import.meta.env?.VITE_UTILISER_MOCKS !== 'false'`). Every GET endpoint in `src/services/*` routes through `fetchOrMock(path)` to static JSON files in `public/mocks/**`. Every mutation (`POST`/`PUT`) either short-circuits in mock mode (`if (UTILISER_MOCKS) return ...`) or targets Gateway routes (`EniadFlow`) that have **not** been verified against a live API Gateway (`http://localhost:8080/api`). Therefore, **no Scolarité module can be classified as `REAL_API_INTEGRATED` yet**.

---

## 1. Classification Summary

| Module | Route(s) | Allowed Roles (`ROUTES_SCOLARITE.js`) | Classification | Automated QA Coverage |
|---|---|---|---|---|
| **Dashboard** | `/scolarite` | `SCOLARITE`, `DIRECTION` | **HYBRID** (mock-backed reads; Gateway paths wired) | `SCO-DASH-001`..`003`, `E2E-SCO-001` |
| **Import PV** | `/scolarite/imports/nouveau` | `SCOLARITE` | **HYBRID** (client validation + mock/FormData Gateway branch) | `SCO-IMP-001`..`004`, `E2E-SCO-001` |
| **Délibérations et PV** | `/scolarite/deliberations`, `/scolarite/pv/:pvId` | `SCOLARITE`, `DIRECTION` | **HYBRID** (mock-backed reads & mutations; Gateway paths wired) | `SCO-DEL-001`..`004`, `E2E-SCO-002`, `E2E-SCO-003` |
| **Réclamations** | `/scolarite/reclamations` | `SCOLARITE`, `DIRECTION` | **HYBRID** (mock-backed + cache update fixed; Gateway `POST` wired) | `SCO-REC-001`..`003` |
| **Étudiants et inscriptions** | `/scolarite/etudiants` | `PERSONNEL` (`SCOLARITE`, `DIRECTION`, `ENSEIGNANT`, `COORDONNATEUR`) | **HYBRID** (mock-backed + `setQueryData` for students; `useInscriptions` cache gap) | `SCO-ETU-001`..`004`, `E2E-SCO-002` |
| **Statistiques** | `/statistiques` | `PERSONNEL` | **HYBRID** (mock-backed reads; empty-PV loading fixed) | `SCO-STA-001`..`003` |
| **Archives** | `/scolarite/archives` | `PERSONNEL` | **HYBRID** (read-only mock-backed; PDF download disabled in mock mode) | `SCO-ARC-001`..`002` |
| **Redoublants** (unimplemented) | `/scolarite/redoublants` | `COORDONNATEUR` | **INCOMPLETE** (wired to `Login` placeholder in `ROUTES_SCOLARITE.js`) | `RBAC-COORD-001` (redirect check) |

---

## 2. Module-by-Module Findings

### 2.1 Dashboard (`src/features/DashBoard/`)
- **API & Hooks:** `useDashboard.js` runs two `standardQueryOptions` queries: `NotesService.dashboard()` (`/dashboard` -> `notes/dashboard.json`) and `AnalyticsService.distribution('AIIR2505', 1)` (`/stats/elements/AIIR2505/distribution?pvId=1` -> `analytics/distribution-rech-oper.json`).
- **States:** `DashBoard.jsx` uses `<ViewState>` with loading fallback, blocking `<Alerte>` + `Réessayer` calling `Promise.all([dashboardQuery.refetch(), distributionQuery.refetch()])`, and empty fallback.
- **Mutations / Validation:** Read-only overview; CTA `Importer un PV` (`<Button>` via `useNavigate`) and anomaly report links navigate to `/scolarite/imports/nouveau`.
- **Risks:** Distribution query arguments `('AIIR2505', 1)` are hardcoded in `useDashboard.js`.

### 2.2 Import PV (`src/features/PvImport/`)
- **API & Hooks:** `useImportNotes.js` manages `useMutation` for `importNotesService.validateFile(file)` and `confirmImport(id)`.
  - Mock mode: reads `NotesService.rapportImport(1)` + `NotesService.deliberation(1)` and returns `{ id, statut: 'CONFIRME' }`.
  - Live mode: `EniadFlow.post('/imports', formData)` and `EniadFlow.post('/imports/${id}/confirmer')`.
- **Validation:** `validateImportFile` enforces `.txt` extension, non-empty (`> 0` bytes), and `<= 5 Mo`. Blocking anomalies (`gravite === 'BLOQUANT' && !resolue`) disable `"Confirmer l'import"`.
- **Risks:** Live `multipart/form-data` upload contract (`/imports`) is unverified against `notes-service`.

### 2.3 Délibérations et PV (`src/features/DeliberationPV/`)
- **API & Hooks:** `useDeliberations.js` fetches `deliberation(1)` and `filieres()`. `usePV.js` fetches `rechercherPv()` and runs `generateMutation` (`POST /pv/generer`) and `finalizeMutation` (`POST /pv/${pvId}/definitif`).
- **Defect / Risk in mock mode:** `usePV.js` calls `queryClient.invalidateQueries({ queryKey: pvKeys.all })` on both mutations even when `UTILISER_MOCKS === true`, which refetches static `recherche-pv.json` instead of updating the cached PV table (only `selectedPv` updates in memory). Also `pvService.getPdfUrl` returns `/api/pv/${pvId}/pdf` (relative) rather than `API_GATEWAY_URL`.

### 2.4 Réclamations (`src/features/Reclamations/`)
- **API & Hooks:** `useReclamations.js` fetches `ReclamationService.reclamations()`, `ReferentielService.filieres()`, and `ReclamationService.fenetre(1)`. `decideMutation` calls `reclamationService.submitDecision` (`POST /reclamations/${id}/decision` in live mode).
- **Fixed defect (`SCO-REC-003`):** `useReclamations.js` now updates `reclamationKeys.lists()` via `queryClient.setQueryData` in `UTILISER_MOCKS` mode and resolves default `selected` (`prev ?? reclamations.find(...)`) so accepting/rejecting updates status, renders `Décision / Réponse` + `ReclamationHistory`, and unmounts `ReclamationDecision`.
- **Validation:** `ReclamationDecision.jsx` disables `Rejeter` and `Accepter et mettre à jour` when justification is empty/whitespace.

### 2.5 Étudiants et inscriptions (`src/features/EtudiantsInscriptions/`)
- **API & Hooks:** `useStudents.js` fetches `InscriptionService.etudiants()` and `filieres()`, and uses `setQueryData` in `UTILISER_MOCKS` mode (live mode: `POST/PUT /inscriptions/etudiants`). `useInscriptions.js` fetches `InscriptionService.dossiers()` and mutates via `saveDossier` (`POST/PUT /inscriptions/dossiers`).
- **Risk in mock mode:** `useInscriptions.js` calls `invalidateQueries({ queryKey: inscriptionKeys.all })` even when `UTILISER_MOCKS === true` (unlike `useStudents.js`), so newly created dossiers update `selected` details but do **not** appear in the static mock table list.

### 2.6 Statistiques (`src/features/Statistiques/`)
- **API & Hooks:** `useStatistiques.js` fetches `rechercherPv()`, then conditionally fetches `statsElements(currentPvId)`, `avancement(annee, semestre)`, and `distribution(selectedElement, currentPvId)`.
- **Fixed defect (`SCO-STA-003`):** Guarded `elementsQuery.isPending || avancementQuery.isPending` with `Boolean(selectedPv)` (and `distributionQuery.isPending` with `Boolean(selectedPv && selectedElement)`), preventing TanStack Query v5 disabled queries from trapping `<ViewState>` in `Chargement des statistiques…` when `pvs` is `[]`.
- **Mock-data limitation:** `src/api/mocks.js` maps all `/stats/elements/:code/distribution` requests to `analytics/distribution-rech-oper.json` (`AIIR2505`), so switching elements does not change chart data in mock mode.

### 2.7 Archives (`src/features/Archives/`)
- **API & Hooks:** `useArchives.js` aggregates `anneeCourante()`, `filieres()`, `documents()`, `rechercherPv()`, and `dossiers()`, filtering strictly to closed academic years (`anneeUniversitaire < currentYear`).
- **Read-only enforcement & states:** No edit/delete actions exist; `archivesService.downloadRecord` throws a controlled warning (`statut: 'verifier'`) in `UTILISER_MOCKS` mode (`Téléchargement PDF indisponible en mode mocks`).
- **Mock-data limitation:** All default `public/mocks` records belong to `2025-2026` (the open year), so default render shows `Aucune archive disponible`.

---

## 3. QA Platform Assessment (`eniad-ai-qa`)

| Capability | Status | Evidence in `eniad-ai-qa` |
|---|---|---|
| Feature-based test organization | **Supported** | `tests/functional/scolarite/` (7 feature specs + `workflows.spec.js` + `ui-reliability.spec.js`) |
| RBAC scenario generation | **Supported** | `tests/authorization/rbac.spec.js` (`ETUDIANT`, `ENSEIGNANT`, `SCOLARITE`, `DIRECTION`, `COORDONNATEUR`, `ANONYMOUS`) + `src/config/appMap.js` |
| Deterministic planning without LLM | **Supported** | `src/planner/deterministicPlanner.js` (`PREDEFINED_SCENARIOS` + rule-based planner) |
| Safe route & action allowlisting | **Supported** | `src/validator/validatePlan.js` + `src/validator/planSchema.js` (Zod schema + `APPROVED_PATHS` + `FORBIDDEN_PATTERNS`) |
| Playwright execution & evidence | **Supported** | `src/runner/orchestrator.js`, `src/evidence/evidenceCollector.js`, Playwright screenshots/traces/`error-context.md` |
| Regression testing | **Supported** | `npm run test:scolarite`, `npm test`, `npm run test:unit` |
| Coverage reporting | **Supported** | `docs/SCOLARITE-COVERAGE-MATRIX.md`, `src/reporter/htmlReporter.js`, `src/reporter/historyStore.js` |

**QA platform gaps:**
1. No live API Gateway contract-testing mode (all Playwright runs target `VITE_UTILISER_MOCKS=true`).
2. `src/config/appMap.js` still lists `/scolarite/redoublants`, which is a `Login` placeholder in `gestion-eniad`.
3. Custom `<Dropdown>` interaction requires `tests/helpers/ui.js` (`selectDropdownOption`) rather than native `<select>`.
