# Development Progress — ENIAD AI QA

## Milestone: Complete MVP Platform Implementation (Phases 0–10)

### 1. Completed Work
- **Phase 0 & 2 (Discovery):** Created `docs/discovery/00-DISCOVERY-REPORT.md` and `src/config/appMap.js` mapping all 14 routes, 5 roles, placeholder routes, and mock-backed vs. in-memory behaviors of `gestion-eniad`.
- **Phase 3 (Browser Automation & Auth):** Implemented `src/config/env.js` (origin allowlist + `.env` credential loading), `src/runner/auth.js` (Keycloak OIDC browser login/logout), and `src/runner/browserTools.js` (allowlisted Playwright actions).
- **Phase 4 (Deterministic Test Suites):** Implemented Playwright specs across `tests/smoke/`, `tests/authentication/`, `tests/authorization/`, `tests/functional/scolarite.spec.js`, `tests/functional/etudiant.spec.js`, plus synthetic fixtures in `tests/fixtures/` and offline unit tests in `tests/qa-unit/qa-core.test.js`.
- **Phase 5 (Evidence & Reporting):** Implemented `src/evidence/evidenceCollector.js` (screenshots, traces, console/network errors with secret redaction), `src/reporter/historyStore.js`, and `src/reporter/htmlReporter.js`.
- **Phase 6 (Plan Validation):** Implemented `src/validator/planSchema.js` (Zod schema + 14 allowlisted actions) and `src/validator/validatePlan.js` (route/origin allowlist + script injection checks).
- **Phase 7 (AI & Deterministic Planning):** Implemented `src/planner/deterministicPlanner.js` (12 predefined scenarios + offline French/English NL parser), `src/planner/geminiPlanner.js` (optional Gemini REST API), and `src/planner/planner.js`.
- **Phase 8 & 9 (Orchestrator, CLI & QA Dashboard UI):** Implemented `src/runner/orchestrator.js`, `src/cli.js`, `src/ui/server.js`, and `src/ui/public/` (`index.html`, `styles.css`, `app.js`).

### 2. Files Created
- `src/config/env.js`, `src/config/appMap.js`
- `src/validator/planSchema.js`, `src/validator/validatePlan.js`
- `src/planner/deterministicPlanner.js`, `src/planner/geminiPlanner.js`, `src/planner/planner.js`
- `src/assertions/assertionEngine.js`
- `src/evidence/evidenceCollector.js`
- `src/reporter/historyStore.js`, `src/reporter/htmlReporter.js`
- `src/runner/auth.js`, `src/runner/browserTools.js`, `src/runner/orchestrator.js`
- `src/cli.js`
- `src/ui/server.js`, `src/ui/public/index.html`, `src/ui/public/styles.css`, `src/ui/public/app.js`
- `tests/helpers/auth.js`, `tests/fixtures/sample-pv.txt`, `tests/fixtures/invalid-pv.csv`
- `tests/authentication/auth.spec.js`, `tests/authorization/rbac.spec.js`, `tests/functional/scolarite.spec.js`, `tests/functional/etudiant.spec.js`, `tests/qa-unit/qa-core.test.js`
- `docs/PROGRESS.md`

### 3. Files Modified
- `package.json`, `.env.example`, `.gitignore`, `README.md`

### 4. Dependencies Added or Removed
- None added or removed (built cleanly on existing `@playwright/test`, `zod`, `dotenv`, and Node.js built-in modules).

### 5. Tests Executed & Results
- **Initial `npm test` run (user host):** 15 passed, 3 failed (`RBAC-ETU-001`, `ETU-GRADES-001`, `SCO-DASH-001`), 1 skipped.
- **Root cause identified:** Race condition in `src/runner/auth.js`:
  1. `waitForURL` resolved immediately on `http://localhost:4200/` before React's `useAuthRedirect` triggered the Keycloak redirect, causing `loginWithKeycloak` to return without logging in.
  2. After Keycloak login, `loginWithKeycloak` did not wait for the `oidc-client-ts` PKCE code-to-token exchange and `onSigninCallback` redirect to finish before the test navigated.
- **Fix applied:** Updated `src/runner/auth.js` to wait for either the Keycloak redirect or the authenticated sidebar (`aside[aria-label="Menu principal"]`), and after login to wait until the `?code=` callback completes and the authenticated shell is visible.
- **Verified `etudiant` role:** Confirmed in `gestion-eniad/docker/keycloak/realm-eniad.json` that `etudiant` has `realmRoles: ["ETUDIANT"]`.
- **Repository boundary check:** `gestion-eniad` remained completely unmodified.

### 6. Known Limitations
- Local ENIAD frontend (`4200`) and Keycloak (`8180`) must be running for browser execution; otherwise the orchestrator reports `BLOCKED (Environment)`.
- Synthetic test credentials must be populated in `.env` for authenticated scenarios; otherwise tests report `BLOCKED (Authentication)` or skip cleanly.
- `gestion-eniad` is mock-backed for GET operations and in-memory for mutations, so tests verify frontend + mock behavior, not backend database persistence.

### 7. Next Planned Milestone
- Execute `npm run test:unit` and `npm test` on the host machine with `gestion-eniad` + Keycloak running and review the generated HTML reports.

### 8. Expanded Scolarité QA Coverage & Failure Triage
- **Baseline host run (`npm run test:scolarite`):** 30 executed — 12 passed, 18 failed, 0 skipped.
- **Root-cause classification of all 18 failures:**
  - 11 × incorrect QA locators (custom `<Dropdown>` vs `<select>`, `<Button>` vs `<Link>`, strict-mode text/button collisions, `Alerte` `role="alert"` only on `statut="bloquant"`). Fixed via `tests/helpers/ui.js` (`selectDropdownOption`) and exact accessible locators.
  - 3 × incorrect test expectations (`usePV.js` `generateMutation` updates `selectedPv` rather than mutating the static mock PV table list; `src/api/mocks.js` maps all element distributions to `distribution-rech-oper.json`). Fixed to assert actual supported state changes.
  - 2 × incorrect failure-injection strategy (`failOnce` in `SCO-DASH-003` and `SCO-DEL-004` was absorbed by TanStack Query `retry: 1` before the error alert rendered). Fixed to keep failing until `[role="alert"]` is visible, then clear before clicking `Réessayer`.
  - **2 × genuine application defects** in `gestion-eniad` (assertions preserved, not weakened):
    1. `SCO-REC-003` (`useReclamations.js`): deciding on the default-selected complaint does not update `selected` when `selected` state is `null` and refetches static mock JSON.
    2. `SCO-STA-003` (`useStatistiques.js`): `isPending` on disabled queries (`enabled: Boolean(selectedPv)`) traps the page in `Chargement des statistiques…` when `pvs` is `[]`, preventing `Aucun procès-verbal disponible` from rendering.
### 9. Triage of Remaining 5 Failures (25 Passed / 5 Failed / 0 Skipped)
- **QA fixes applied (3):**
  - `SCO-DASH-001`: Replaced `getByText('À traiter')` with `getByRole('heading', { name: 'À traiter' })`.
  - `SCO-ETU-002`: Scoped `269999` assertion to `page.getByRole('table').getByText('269999')`.
  - `E2E-SCO-001`: Uploaded a distinct `clean-pv.txt` buffer after intercepting `rapport-import.json` so `<input type="file">` fires `onChange`.
- **Confirmed application defects preserved (2):**
  - `SCO-REC-003` (`useReclamations.js`): `selected` is `null` initially, so `setSelected` is a no-op on `reclamations[0]` and `invalidateQueries` refetches static `DEPOSEE` mock JSON.
  - `SCO-STA-003` (`useStatistiques.js`): `elementsQuery.isPending || avancementQuery.isPending` stays `true` in TanStack Query v5 when `pvs` is `[]` (disabled queries), blocking `Aucun procès-verbal disponible`.

### 10. Triage of Remaining 3 Failures (27 Passed / 3 Failed / 0 Skipped)
- **QA fix applied (1):**
  - `SCO-ETU-002`: Scoped `Testeur Modifié` assertion to both `getByRole('cell', { name: 'Testeur Modifié' })` and `getByRole('heading', { name: 'Testeur Modifié' })`.
- **Confirmed application defects fixed in `gestion-eniad` & verified (2):**
  - `SCO-REC-003`: Fixed in `gestion-eniad/src/features/Reclamations/hooks/useReclamations.js` (`UTILISER_MOCKS` cache update + default selection resolution); `reclamations.spec.js` updated with `.first()` while preserving `await expect(acceptBtn).toBeHidden()`.
  - `SCO-STA-003`: Fixed in `gestion-eniad/src/features/Statistiques/hooks/useStatistiques.js` (guarded dependent `isPending` checks with `Boolean(selectedPv)`).

### 12. RBAC Scope Alignment (Two-Role Application Scope)
- **Active in-scope roles:** `SCOLARITE`, `ETUDIANT`, and `ANONYMOUS` (`RBAC-ETU-001`, `RBAC-ETU-002`, `RBAC-SCO-001`, `RBAC-ANON-001`, `RBAC-ANON-002`).
- **Updated `RBAC-ETU-002`:** Scoped to `SCOLARITE` (cannot access `/etudiant/notes` or `/etudiant/parcours`).
- **Classified OUT OF SCOPE / NOT IMPLEMENTED (Planned):** `ENSEIGNANT` (`RBAC-ENS-001`), `DIRECTION` (`RBAC-DIR-001`), and `COORDONNATEUR` (`RBAC-COORD-001`) — removed from `tests/authorization/rbac.spec.js` and retained in `docs/SCOLARITE-COVERAGE-MATRIX.md` as planned future-role coverage.
- **Status:** Completed (`30/30` Scolarité Playwright tests passing in mock mode).
- **Deliverables created/updated:**
  - `docs/SCOLARITE-FRONTEND-AUDIT.md`: Module-by-module audit, `HYBRID`/`INCOMPLETE` classifications, evidence, and QA platform assessment.
  - `docs/SCOLARITE-DELIVERY-ROADMAP.md`: Prioritized frontend, backend/Gateway, and QA tasks for production readiness.
  - `docs/SCOLARITE-COVERAGE-MATRIX.md`: Updated to reflect `30/30` passing baseline and resolved defects.
