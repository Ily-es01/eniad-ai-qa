# Scolarité Delivery Roadmap

This roadmap outlines the remaining work required to promote the `gestion-eniad` Scolarité frontend from mock-validated (`30/30` passing Playwright checks) to production-ready with live API Gateway integration.

---

## 1. Priority Matrix

| Priority | Owner | Work Item | Dependency | Verification Criteria |
|---|---|---|---|---|
| **P0 (Critical)** | Backend / Gateway | Expose and verify live Gateway endpoints (`http://localhost:8080/api`) for `notes-service`, `inscription-service`, `reclamation-service`, `document-service`, `analytics-service`, and `referentiel-service` | Microservices + API Gateway + Keycloak JWT validation | Frontend runs with `VITE_UTILISER_MOCKS=false` without 404/401/500 errors |
| **P0 (Critical)** | Backend / Frontend | Verify `POST /imports` (`FormData` field `fichier`) & `POST /imports/{id}/confirmer` contract with `notes-service` | `notes-service` import API | Uploading valid `.txt` returns real report + blocking/non-blocking confirmation persists |
| **P1 (High)** | Frontend | Align `useInscriptions.js` and `usePV.js` `onSuccess` handlers with `UTILISER_MOCKS` (`setQueryData` in mock mode vs. `invalidateQueries` in live mode) | None (frontend-only) | Creating a dossier or generating/finalizing a PV updates table rows in mock mode too |
| **P1 (High)** | Frontend / Backend | Implement `/scolarite/redoublants` feature page (currently mapped to `Login` placeholder in `ROUTES_SCOLARITE.js`) or remove from `COORDONNATEUR` home | Backend redoublants endpoint / specs | `RBAC-COORD-001` lands on a real Redoublants view |
| **P1 (High)** | Frontend | Fix `pvService.getPdfUrl(pvId)` to use `API_GATEWAY_URL` consistently (matching `archivesService.getDocumentUrl`) | `document-service` / `notes-service` PDF endpoint | PDF preview and download open valid Gateway URLs in live mode |
| **P2 (Medium)** | Frontend | Replace hardcoded `('AIIR2505', 1)` in `useDashboard.js` with dynamic active PV / element selection | `/dashboard` payload or `rechercherPv` | Dashboard chart dynamically reflects current PV data |
| **P2 (Medium)** | QA (`eniad-ai-qa`) | Add live-mode smoke & persistence verification tests (`VITE_UTILISER_MOCKS=false`) once Gateway is available | Live backend + Gateway | Create/update mutations persist across `page.reload()` |

---

## 2. Backend / Gateway Endpoint Checklist

| Microservice | Endpoints Expected by Scolarité Frontend |
|---|---|
| `referentiel-service` | `GET /referentiel/annees/courante`, `GET /referentiel/filieres` |
| `notes-service` | `GET /dashboard`, `POST /imports`, `GET /imports/{id}`, `POST /imports/{id}/confirmer`, `GET /pv`, `POST /pv/generer`, `POST /pv/{id}/definitif`, `GET /pv/{id}/deliberation`, `GET /pv/avancement`, `GET /pv/{id}/pdf` |
| `inscription-service` | `GET /inscriptions/etudiants`, `POST /inscriptions/etudiants`, `PUT /inscriptions/etudiants/{numero}`, `GET /inscriptions/dossiers`, `POST /inscriptions/dossiers`, `PUT /inscriptions/dossiers/{id}` |
| `reclamation-service` | `GET /reclamations`, `GET /reclamations/fenetres/{pvId}`, `POST /reclamations/{id}/decision` |
| `document-service` | `GET /documents`, `GET /documents/{id}/telecharger` |
| `analytics-service` | `GET /stats/elements`, `GET /stats/elements/{code}/distribution` |
