# 00 — ENIAD AI QA Project Discovery Report

**Task:** TASK 00 — Read-Only Project Discovery  
**System Under Test (SUT):** `gestion-eniad` (read-only)  
**QA Repository:** `eniad-ai-qa`  
**Status:** Discovery Complete — Environment & QA Project Not Yet Initialized

---

## 1. Executive Summary

`gestion-eniad` is a React 18 + Vite 6 single-page application structured by business features, protected by Keycloak OIDC (Authorization Code Flow + PKCE), and backed by a dual-mode data layer (`fetchOrMock` + `EniadFlow`) that currently serves 22 JSON mock fixtures from `public/mocks/` by default (`VITE_UTILISER_MOCKS !== 'false'`).

All 7 main **Scolarité** modules (`DashBoard`, `PvImport`, `DeliberationPV`, `Reclamations`, `EtudiantsInscriptions`, `Statistiques`, `Archives`) and all 4 **Étudiant** modules (`MyGrades`, `MyComplaints`, `TranscriptsAndCertificates`, `AcademicPath` under `src/features/student-space/`) have implemented UIs. Two routes remain placeholders pointing to `Login` (`/scolarite/redoublants` and `/enseignant/notes`), and `useMyGrades.js` currently stubs `handleClaimSubmit` as a no-op (`async () => {}`).

The **`eniad-ai-qa` repository does not exist yet** in the workspace, and **no local runtime services** (`4200`, `8180`, `8080`) or `node`/`npm`/Playwright binaries are currently active in this shell environment. Therefore, the QA environment is **not ready for test execution** until `eniad-ai-qa` is initialized with Playwright and local services are started.

---

## 2. Repository Structure

### Verified Workspace Layout (`C:\Users\Ilyes\Documents\ENIAD\S7\Eniad app\`)
- `gestion-eniad/` — React 18 frontend (SUT, **untouched / read-only**).
  - `git status -s`: untracked `AGENTS.md` and `docs/` (`docs/ai-qa/01..06`).
- `notification-service/` — Spring Boot `4.2.0` (Java 25) Maven skeleton (`pom.xml`, `application.properties` with `spring.application.name=notification-service`).
- `eniad-ai-qa/` — **Did not exist** prior to this report (`Test-Path` returned `False`); created solely to store `docs/discovery/00-DISCOVERY-REPORT.md`.

### `gestion-eniad` Key Directories
- `src/app/` — `App.jsx`, `hooks/useAuthRedirect.js`, `guards/Guard.jsx`, `router/AppRouter.jsx`, `router/config/ROUTES_*.js`, `style/`.
- `src/auth/` — `oidc.js`, `roles.js`.
- `src/api/` — `EniadFlow/` (`index.js`, `constants/`, `utils/gateway.js`), `mocks.js`, `endpoints.js`.
- `src/services/` — `apiClient.js` (`fetchOrMock`, `buildQueryString`), domain services (`analytics`, `document`, `inscription`, `notes`, `notification`, `reclamation`, `referentiel`).
- `src/shared/` — `api/queryClient.js`, `api/services/studentAcademic.service.js`, `config/query/` (`queryPresets.js`, `queryOptions.js`, `time.js`), `constants/navigations/routes.js`, `components/`, `lib/vexa/`, `utils/`.
- `src/features/` — `DashBoard`, `PvImport`, `DeliberationPV`, `Reclamations`, `EtudiantsInscriptions`, `Statistiques`, `Archives`, `Login`, `student-space/*`, plus empty folders `scolarite-features/`, `student-features/`.
- `docker/` — `keycloak/realm-eniad.json` and custom Keycloak `eniad` login theme.
- `public/mocks/` — Static JSON fixtures grouped by service (`analytics`, `document`, `inscription`, `notes`, `notification`, `reclamation`, `referentiel`).

---

## 3. Frontend Architecture

### Verified Stack (`gestion-eniad/package.json`)
- **UI & Routing:** `react` `^18.3.1`, `react-dom` `^18.3.1`, `react-router-dom` `^6.28.0`.
- **Server State & Caching:** `@tanstack/react-query` `^5.108.9` (`QueryClientProvider` in `src/main.jsx`), `@tanstack/react-query-devtools` `^5.108.9`.
- **Auth:** `oidc-client-ts` `^3.1.0`, `react-oidc-context` `^3.2.0`.
- **Visualization & Motion:** `recharts` `^3.11.3`, `framer-motion` `^15.0.3` (`LazyMotion` in `src/main.jsx`).
- **Build & Lint:** `vite` `^6.0.0` (`server.port: 4200, strictPort: true`), `eslint` `^9.39.5` (`eslint.config.mjs`).

### Routing & Layout
- `App.jsx` delegates unauthenticated states to `useAuthRedirect()`, immediately calling `auth.signinRedirect()` rather than rendering an in-app login form.
- `AppRouter.jsx` redirects `/` and `/connexion` to `ROUTES[0].path` (`/scolarite`), wraps all routes inside `<Layout />`, and guards every route with `<Guard allowed={r.roles}>` + `<Suspense fallback={<PageLoader />}>`.
- Unknown routes (`path="*"`) hit `<Guard allowed={[]} />`, which redirects authenticated users to `homeFor(roles)`.

---

## 4. Route and Role Inventory

Verified from `src/shared/constants/navigations/routes.js`, `src/app/router/config/ROUTES_*.js`, `src/app/router/utils/index.js`, and `src/auth/roles.js`:

| Role | Default Home (`homeFor`) | Accessible Routes | Hidden / Special |
|---|---|---|---|
| `SCOLARITE` | `/scolarite` | `/scolarite`, `/scolarite/imports/nouveau`, `/scolarite/deliberations`, `/scolarite/reclamations`, `/scolarite/etudiants`, `/statistiques`, `/scolarite/archives` | `/scolarite/pv/:id/deliberation` (`menu: false`) |
| `DIRECTION` | `/scolarite` | `/scolarite`, `/scolarite/deliberations`, `/scolarite/reclamations`, `/scolarite/etudiants`, `/statistiques`, `/scolarite/archives` | `/scolarite/pv/:id/deliberation` (`menu: false`) |
| `COORDONNATEUR` | `/scolarite/redoublants` | `/scolarite/redoublants` *(placeholder)*, `/scolarite/etudiants`, `/statistiques`, `/scolarite/archives` | Home route renders `Login` placeholder |
| `ENSEIGNANT` | `/enseignant/reclamations` | `/enseignant/reclamations`, `/enseignant/notes` *(placeholder)*, `/scolarite/etudiants`, `/statistiques`, `/scolarite/archives` | `/enseignant/notes` renders `Login` placeholder |
| `ETUDIANT` | `/etudiant/notes` | `/etudiant/notes`, `/etudiant/voeux` (*Mes réclamations*), `/etudiant/documents`, `/etudiant/parcours` | `/etudiant/voeux` path maps to `MyComplaints` |

**Key observation:** `PERSONNEL = ['SCOLARITE', 'DIRECTION', 'COORDONNATEUR', 'ENSEIGNANT']` grants all 4 staff roles access to `/scolarite/etudiants`, `/statistiques`, and `/scolarite/archives`. Do not assume non-Scolarité staff are blocked from those three routes.

---

## 5. Module Implementation Status

### Scolarité Modules
| Module | Route | Status | Evidence & Notes |
|---|---|---|---|
| **DashBoard** | `/scolarite` | **Implemented (Mock-backed)** | Uses `NotesService.dashboard()` (`/mocks/notes/dashboard.json`) and `AnalyticsService.distribution()`. |
| **PvImport** | `/scolarite/imports/nouveau` | **Implemented (Mock-simulated)** | Client-side `.txt` / 5 Mo validation; mock mode ignores file contents and returns `rapport-import.json` + `deliberation.json`. |
| **DeliberationPV** | `/scolarite/deliberations`, `/scolarite/pv/:id/deliberation` | **Implemented (Mock + In-memory)** | Filters, summary KPIs, student modal, PV table; generate/finalize mutate React state in mock mode; PDF preview is a placeholder box. |
| **Reclamations** | `/scolarite/reclamations`, `/enseignant/reclamations` | **Implemented (Mock + In-memory)** | Summary, filters, table, detail card, decision form (`ACCEPTEE`/`REJETEE` in memory when mocked). |
| **EtudiantsInscriptions** | `/scolarite/etudiants` | **Implemented (TanStack Query + Mock/In-memory)** | `useStudents` uses `@tanstack/react-query` (`setQueryData` in mock mode); `useInscriptions` uses `useEffect`; CRUD forms update memory in mock mode. |
| **Statistiques** | `/statistiques` | **Implemented (Mock-backed + Local KPIs)** | PV/element selectors, `computeKpiSummary` (simple mean in React), `DistributionChart`, `DiagnosticCard`, element & progress tables. |
| **Archives** | `/scolarite/archives` | **Implemented (Mock-backed, Empty State)** | Excludes open year (`2025-2026` in `annee-courante.json`); because all mocks are `2025-2026`, renders `EtatVide` (`"Aucune archive disponible"`). |
| **Redoublants** | `/scolarite/redoublants` | **Not Implemented (Placeholder)** | Lazy-loads `@/features/Login/pages/Login`. |

### Étudiant Modules (`src/features/student-space/`)
| Module | Route | Status | Evidence & Notes |
|---|---|---|---|
| **MyGrades** | `/etudiant/notes` | **Partially Implemented (Mock-backed, Claim Stubbed)** | Reads via `fetchStudentAcademicContext` (`DEFAULT_STUDENT_NUMERO`, `TODO` to read from Keycloak token). `handleClaimSubmit` in `useMyGrades.js` is an empty stub (`async () => {}`). |
| **MyComplaints** | `/etudiant/voeux` | **Implemented (Mock-backed, Read-only)** | Lists and inspects student claims from `mes-reclamations.json`. |
| **TranscriptsAndCertificates** | `/etudiant/documents` | **Implemented (Mock-backed)** | Filters `documents.json` by student number; `downloadDocument` throws a controlled error in mock mode (`no binary file`). |
| **AcademicPath** | `/etudiant/parcours` | **Implemented (Mock-backed)** | Combines `etudiant.json`, `filieres.json`, `notes-etudiant.json`, `modules-semestre.json`, `voeux-moi.json`, `prediction.json`. |

---

## 6. Authentication Analysis

- **Provider & Flow (`src/auth/oidc.js`):** `UserManager` configured for `http://localhost:8180/realms/eniad`, `client_id: 'gestion-front'`, `response_type: 'code'` (Authorization Code + PKCE `S256`), `automaticSilentRenew: true`, `redirect_uri` and `post_logout_redirect_uri` set to `window.location.origin + '/'`.
- **Login & Session (`src/app/hooks/useAuthRedirect.js`, `src/app/App.jsx`):** Unauthenticated users are automatically redirected to Keycloak's hosted login page (custom `eniad` theme in `docker/keycloak/themes/eniad/`).
- **Logout (`src/layout/Layout/Layout.jsx`):** Triggers `auth.signoutRedirect()`.
- **Role Extraction (`src/auth/roles.js`):** `getRoles(user)` base64-decodes the JWT payload and reads `realm_access.roles`.
- **Realm Configuration (`docker/keycloak/realm-eniad.json`):** Defines the 5 realm roles and 5 synthetic test usernames (`scolarite`, `direction`, `coordonnateur`, `enseignant`, `etudiant`). Credentials must be supplied via environment variables in `eniad-ai-qa` and never logged or committed.
- **Limitation:** `Guard.jsx` enforces UI-level route protection only; backend authorization must be tested independently against the Gateway when live services are running.

---

## 7. Backend and Data Integration Status

- **API Gateway (`src/api/EniadFlow/constants/index.js`, `gateway.js`):** Single entry point configured at `http://localhost:8080/api`. Attaches `Authorization: Bearer <access_token>`, redirects to Keycloak on `401`, and dispatches `window` `api-error` events normalized as `{ status, title, detail }`.
- **Mock Switch (`src/api/mocks.js`):** `UTILISER_MOCKS = import.meta.env?.VITE_UTILISER_MOCKS !== 'false'`. By default, all 23 `GET` regex rules in `REGLES` resolve locally from `public/mocks/*.json`.
- **Classification of Current Operations:**
  1. **Frontend-only:** File extension/size checks (`PvImport`), client-side filtering/search (`DeliberationPV`, `Reclamations`, `EtudiantsInscriptions`, `Archives`), simple average & progress % (`Statistiques`), closed-year filtering (`Archives`).
  2. **Mock-backed (`GET`):** All reads across all implemented Scolarité and Étudiant modules. Note: `GET /dashboard` (`dashboard.json`) is mock-only (no corresponding microservice contract confirmed).
  3. **In-memory simulated mutations:** `PvImport` confirm, `DeliberationPV` generate/finalize, `Reclamations` decision, `EtudiantsInscriptions` create/update (in mock mode).
  4. **Real API / Backend persistence:** **Unverified / Not active in current environment.** Write endpoints (`POST /imports`, `POST /imports/:id/confirmer`, `POST /pv/generer`, `POST /pv/:id/definitif`, `POST /reclamations/:id/decision`, `POST/PUT /inscriptions/*`) exist as frontend calls via `EniadFlow`, but only `notification-service/` exists in this workspace (`spring.application.name=notification-service` with no business controllers inspected/confirmed).

---

## 8. QA Environment Readiness

| Check | Status | Evidence |
|---|---|---|
| `eniad-ai-qa` repository | **Missing** | Neither `Eniad app/eniad-ai-qa` nor `S7/eniad-ai-qa` existed before this report. |
| Node.js / npm | **Unavailable in current shell** | `node -v` returned `CommandNotFoundException` in sandboxed PowerShell. |
| Playwright / Browsers | **Not installed / Unverified** | No `package.json` or `playwright.config.js` in `eniad-ai-qa`. |
| Frontend (`localhost:4200`) | **Not running** | TCP connect to `127.0.0.1:4200` returned `False`. |
| Keycloak (`localhost:8180`) | **Not running** | TCP connect to `127.0.0.1:8180` returned `False`. |
| API Gateway (`localhost:8080`) | **Not running** | TCP connect to `127.0.0.1:8080` returned `False`. |

**Verdict:** The QA environment is **NOT READY** to execute tests yet.

---

## 9. Initial Testing Opportunities (MVP Priority)

1. **`AUTH-001` — Unauthenticated Redirect to Keycloak** (`ALL` roles, Auth): Verify visiting `http://localhost:4200` redirects to `http://localhost:8180/realms/eniad/...` and renders the Keycloak `Connexion` form. *Prerequisites:* Frontend + Keycloak running.
2. **`AUTH-002` — Role-Based Login & Home Redirect** (`SCOLARITE`, `ETUDIANT`, `ENSEIGNANT`): Authenticate with synthetic accounts and verify landing URLs (`/scolarite`, `/etudiant/notes`, `/enseignant/reclamations`) and sidebar entries. *Prerequisites:* Frontend + Keycloak + `.env` test credentials.
3. **`RBAC-001` — Route Guard Enforcement** (`ETUDIANT`, `ENSEIGNANT`): As `ETUDIANT`, navigate to `/scolarite` and `/statistiques` → assert redirect to `/etudiant/notes`. As `ENSEIGNANT`, navigate to `/scolarite/imports/nouveau` → assert redirect to `/enseignant/reclamations`, while `/scolarite/etudiants` remains accessible. *Prerequisites:* Auth flow working.
4. **`SCO-DASH-001` — Dashboard KPIs & Table (Mock Mode)** (`SCOLARITE`): Verify header (`Semestre S2 · 2025 / 2026`), 4-step workflow bar, 4 KPI cards (`22`, `10`, `8`, `4`), chart rendering, alerts, and `Réussite par élément` table. *Prerequisites:* Frontend running (mock mode).
5. **`SCO-IMP-001` — PV File Validation (Negative & Positive)** (`SCOLARITE`): Upload non-`.txt` file → assert blocking alert; upload synthetic `.txt` file → assert metadata, anomalies, and disabled `Confirmer l'import` button when blocking anomaly exists. *Prerequisites:* Frontend running + synthetic `.txt` fixture.
6. **`SCO-DEL-001` — Deliberation Filtering & Student Modal** (`SCOLARITE`): Filter by `COMPENSE`, verify rows update, click `Consulter`, assert `<dialog>` modal opens centered with student details. *Prerequisites:* Frontend running.
7. **`SCO-ARC-001` — Empty Closed-Year Archives State** (`SCOLARITE`): Navigate to `/scolarite/archives` and assert `EtatVide` (`"Aucune archive disponible"`) renders cleanly in mock mode. *Prerequisites:* Frontend running.
8. **`ETU-GRADES-001` — Student Grades & Claim Form State** (`ETUDIANT`): Open `/etudiant/notes`, verify grades table loads from mock data, and verify `Documents` (`/etudiant/documents`) and `Parcours` (`/etudiant/parcours`) render without console errors. *Prerequisites:* Frontend + Keycloak running.

---

## 10. Technical Risks and Missing Prerequisites

- **Blockers:**
  1. `eniad-ai-qa` project is uninitialized (no `package.json`, Playwright, Zod, or `.env.example`).
  2. Local runtime services (`4200`, `8180`, `8080`) are stopped; Node.js/Playwright must be verified in the host terminal where tests will run.
- **Verified Risks / Unknowns:**
  - **Mock vs. Live Gap:** Successful UI tests in default mode only validate frontend + JSON mocks, not backend persistence or Gateway JWT authorization.
  - **Unfinished Features:** `/scolarite/redoublants` and `/enseignant/notes` render `Login` placeholders; `MyGrades` `handleClaimSubmit` is a no-op; `COORDONNATEUR` home route lands on the placeholder.
  - **Unknowns:** Exact OpenAPI/backend contracts for the 6 external microservices (outside `notification-service`) are not present in this workspace.

---

## 11. Recommended Next Implementation Task

**Recommended Next Task:** **Phase 1 — Playwright Foundation (`eniad-ai-qa` Initialization & Smoke Test)**  
Initialize `eniad-ai-qa/package.json` (`@playwright/test`, `zod`, `dotenv`), `playwright.config.js` (Chromium, `baseURL: http://localhost:4200`, HTML reporter, screenshot/trace on failure), `.env.example`, `.gitignore`, and a first deterministic smoke test verifying `http://localhost:4200` loads and redirects to Keycloak.
