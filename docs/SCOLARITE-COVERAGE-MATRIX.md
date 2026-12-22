# Scolarité QA Coverage Matrix

This matrix tracks functional, edge-case, end-to-end workflow, RBAC, and UI reliability coverage for the **Scolarité** space in `gestion-eniad`.

> **Mock-mode notice:** `gestion-eniad` currently operates in frontend mock mode (`public/mocks/**`) with in-memory state mutations. Passing tests verify frontend UI, validation, state updates, and client-side routing/guards—they do **not** validate backend microservice persistence or live API Gateway contracts.

## 1. Scolarité Functional, E2E & UI Reliability Suite (30 Scenarios)

Latest host run: **30 executed, 30 passed, 0 failed, 0 skipped** (after fixing `SCO-ETU-002` locator and confirming fixes for `SCO-REC-003` in `useReclamations.js` and `SCO-STA-003` in `useStatistiques.js`).

| Test ID | Feature / Area | Category | Baseline Status | Failure Classification | Resolution / Current Status | File |
|---|---|---|---|---|---|---|
| `SCO-DASH-001` | Dashboard | Functional | FAIL (25/30 run) | 1. Incorrect QA locator (`getByText('À traiter')` matched 2 elements) | Fixed (`getByRole('heading', { name: 'À traiter' })`); pending host re-run | `tests/functional/scolarite/dashboard.spec.js` |
| `SCO-DASH-002` | Dashboard | Navigation | FAIL | 1. Incorrect QA selector (`Importer un PV` is a `<button>`, not `link`) | Fixed (`getByRole('button', ...)`); pending host re-run | `tests/functional/scolarite/dashboard.spec.js` |
| `SCO-DASH-003` | Dashboard | Edge / Error | FAIL | 6. Incorrect failure-injection (`failOnce` bypassed by TanStack `retry: 1`) | Fixed (`shouldFail` until `[role="alert"]` visible); pending host re-run | `tests/functional/scolarite/dashboard.spec.js` |
| `SCO-IMP-001` | Import PV | Functional / Edge | PASS | — | Verified passing | `tests/functional/scolarite/pv-import.spec.js` |
| `SCO-IMP-002` | Import PV | Edge Case | PASS | — | Verified passing | `tests/functional/scolarite/pv-import.spec.js` |
| `SCO-IMP-003` | Import PV | Edge Case | PASS | — | Verified passing | `tests/functional/scolarite/pv-import.spec.js` |
| `SCO-IMP-004` | Import PV | Functional | PASS | — | Verified passing | `tests/functional/scolarite/pv-import.spec.js` |
| `SCO-DEL-001` | Délibérations et PV | Functional | FAIL | 1. Incorrect QA selector (`<Dropdown>` is button+listbox, not `<select>`, + 2 `Fermer` buttons) | Fixed (`selectDropdownOption` + `.last()`); pending host re-run | `tests/functional/scolarite/deliberations.spec.js` |
| `SCO-DEL-002` | Délibérations et PV | Functional | FAIL | 1. Incorrect QA selector (`<Dropdown>` for `Statut`) | Fixed (`selectDropdownOption`); pending host re-run | `tests/functional/scolarite/deliberations.spec.js` |
| `SCO-DEL-003` | Délibérations et PV | Functional | FAIL | 2. Incorrect expectation (`usePV.js` invalidates static mock list, updates `selectedPv`) | Fixed (verify `Finaliser le PV` lifecycle); pending host re-run | `tests/functional/scolarite/deliberations.spec.js` |
| `SCO-DEL-004` | Délibérations et PV | Edge / Error | FAIL | 6. Incorrect failure-injection (`failOnce` bypassed by TanStack `retry: 1`) | Fixed (`shouldFail` until `[role="alert"]` visible); pending host re-run | `tests/functional/scolarite/deliberations.spec.js` |
| `SCO-REC-001` | Réclamations | Functional | FAIL | 1. Incorrect QA selector (`Erreur de report confirmée` matched details + timeline) | Fixed (`.first()`); pending host re-run | `tests/functional/scolarite/reclamations.spec.js` |
| `SCO-REC-002` | Réclamations | Edge Case | FAIL | 1. Incorrect QA selector (`<Dropdown>` for `Statut`) | Fixed (`selectDropdownOption`); pending host re-run | `tests/functional/scolarite/reclamations.spec.js` |
| `SCO-REC-003` | Réclamations | Functional / Edge | PASS (30/30 run) | — (fixed in `useReclamations.js` + `.first()` locator) | Verified passing | `tests/functional/scolarite/reclamations.spec.js` |
| `SCO-ETU-001` | Étudiants & Inscriptions | Functional / Edge | PASS | — | Verified passing | `tests/functional/scolarite/etudiants-inscriptions.spec.js` |
| `SCO-ETU-002` | Étudiants & Inscriptions | Functional | PASS (30/30 run) | — (scoped cell + heading locators) | Verified passing | `tests/functional/scolarite/etudiants-inscriptions.spec.js` |
| `SCO-ETU-003` | Étudiants & Inscriptions | Functional | FAIL | 1. Incorrect QA selector (`<Dropdown>` for `Statut` + `Nom`/`Prénom`) | Fixed (`selectDropdownOption` + exact textbox); pending host re-run | `tests/functional/scolarite/etudiants-inscriptions.spec.js` |
| `SCO-ETU-004` | Étudiants & Inscriptions | Functional | PASS | — | Verified passing | `tests/functional/scolarite/etudiants-inscriptions.spec.js` |
| `SCO-STA-001` | Statistiques | Functional | PASS | — | Verified passing | `tests/functional/scolarite/statistiques.spec.js` |
| `SCO-STA-002` | Statistiques | Functional | FAIL | 2. Incorrect expectation (`src/api/mocks.js` maps all elements to `distribution-rech-oper.json` with `AIIR2505`) | Fixed (verify element `<select>` value + PV switch `S1`); pending host re-run | `tests/functional/scolarite/statistiques.spec.js` |
| `SCO-STA-003` | Statistiques | Edge Case | PASS (30/30 run) | — (fixed TanStack Query v5 `isPending` guard in `useStatistiques.js`) | Verified passing | `tests/functional/scolarite/statistiques.spec.js` |
| `SCO-ARC-001` | Archives | Edge Case | PASS | — | Verified passing | `tests/functional/scolarite/archives.spec.js` |
| `SCO-ARC-002` | Archives | Functional | FAIL | 1. Incorrect QA selector (`Alerte` only sets `role="alert"` on `bloquant`, not `verifier`) | Fixed (assert exact feedback text); pending host re-run | `tests/functional/scolarite/archives.spec.js` |
| `E2E-SCO-001` | Dashboard -> Import PV | E2E Workflow | FAIL (25/30 run) | 5. Test-isolation / `<input type="file">` change event skipped on identical `sample-pv.txt` re-upload | Fixed (upload distinct `clean-pv.txt` buffer after non-blocking intercept); pending host re-run | `tests/functional/scolarite/workflows.spec.js` |
| `E2E-SCO-002` | Étudiants -> Délibérations | E2E Workflow | FAIL | 1. Incorrect QA selector (2 `Fermer` buttons in `<dialog>`) | Fixed (`getByRole('button', { name: 'Fermer', exact: true }).last()`); pending host re-run | `tests/functional/scolarite/workflows.spec.js` |
| `E2E-SCO-003` | Délibérations et PV | E2E Workflow | FAIL | 2. Incorrect expectation (`usePV.js` invalidates static mock list, updates `selectedPv`) | Fixed (verify `Finaliser le PV` lifecycle); pending host re-run | `tests/functional/scolarite/workflows.spec.js` |
| `UI-REL-001` | UI Reliability | Session / Reload | PASS | — | Verified passing | `tests/functional/scolarite/ui-reliability.spec.js` |
| `UI-REL-002` | UI Reliability | Navigation | PASS | — | Verified passing | `tests/functional/scolarite/ui-reliability.spec.js` |
| `UI-REL-003` | UI Reliability | Responsive / Errors | PASS | — | Verified passing | `tests/functional/scolarite/ui-reliability.spec.js` |
| `UI-REL-004` | UI Reliability | Accessibility | PASS | — | Verified passing | `tests/functional/scolarite/ui-reliability.spec.js` |

## 2. RBAC & Security Suite (`tests/authorization/rbac.spec.js`)

| Test ID | Feature / Area | Category | Scope / Status | Scenario Description | File |
|---|---|---|---|---|---|
| `RBAC-ETU-001` | RBAC | Authorization | **In Scope (PASS)** | `ETUDIANT` redirected away from `/scolarite` and `/statistiques` to `/etudiant/notes` | `tests/authorization/rbac.spec.js` |
| `RBAC-ETU-002` | RBAC | Authorization | **In Scope (Active)** | `SCOLARITE` redirected away from `/etudiant/notes` and `/etudiant/parcours` to `/scolarite` | `tests/authorization/rbac.spec.js` |
| `RBAC-SCO-001` | RBAC | Authorization | **In Scope (PASS)** | `SCOLARITE` accesses all 7 implemented Scolarité routes | `tests/authorization/rbac.spec.js` |
| `RBAC-ANON-001` | RBAC | Security | **In Scope (PASS)** | Unauthenticated access to all 7 Scolarité routes redirects to Keycloak login | `tests/authorization/rbac.spec.js` |
| `RBAC-ANON-002` | RBAC | Security | **In Scope (PASS)** | Unauthenticated access to all 4 Student routes redirects to Keycloak login | `tests/authorization/rbac.spec.js` |
| `RBAC-ENS-001` | RBAC | Authorization | **OUT OF SCOPE / NOT IMPLEMENTED** (Planned) | `ENSEIGNANT` role/space not implemented in current application scope | `tests/authorization/rbac.spec.js` |
| `RBAC-DIR-001` | RBAC | Authorization | **OUT OF SCOPE / NOT IMPLEMENTED** (Planned) | `DIRECTION` role/space not implemented in current application scope | `tests/authorization/rbac.spec.js` |
| `RBAC-COORD-001` | RBAC | Authorization | **OUT OF SCOPE / NOT IMPLEMENTED** (Planned) | `COORDONNATEUR` role/space not implemented in current application scope | `tests/authorization/rbac.spec.js` |

## 3. Resolved Application Defects & Remaining Gaps
- **Resolved (`SCO-REC-003`):** Fixed `useReclamations.js` (`UTILISER_MOCKS` `setQueryData` + default `selected` resolution).
- **Resolved (`SCO-STA-003`):** Fixed `useStatistiques.js` (guarded dependent `isPending` checks with `Boolean(selectedPv)`).
- **Remaining gaps:** See `docs/SCOLARITE-FRONTEND-AUDIT.md` and `docs/SCOLARITE-DELIVERY-ROADMAP.md` (`useInscriptions.js` / `usePV.js` mock cache invalidation, `/scolarite/redoublants` placeholder, and live Gateway integration).
