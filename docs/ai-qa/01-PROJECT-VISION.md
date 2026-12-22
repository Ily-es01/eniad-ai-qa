# 01 — ENIAD AI QA Project Vision

## 1. Project Overview

ENIAD AI QA is an AI-assisted Quality Assurance platform designed to test the ENIAD Gestion application.

Its purpose is to automate software testing through natural-language instructions, controlled browser interactions, deterministic assertions and evidence-based reporting.

Instead of manually writing every test scenario, a user can describe what they want to verify.

The system translates that objective into a structured test plan, validates it, executes approved actions and generates a report.

The platform must remain independent from the application it tests.

**ENIAD Gestion is the system under test. ENIAD AI QA is the testing platform.**

---

## 2. Problem Statement

Traditional software testing requires developers or QA engineers to manually:

- Understand application requirements.
- Write test scenarios.
- Configure browser automation.
- Execute tests.
- Inspect failures.
- Collect screenshots and logs.
- Prepare test reports.

This process can become time-consuming, especially as the application grows.

ENIAD AI QA aims to simplify test creation and execution through AI assistance while preserving the reliability of traditional automated testing.

The AI must not replace deterministic verification.

---

## 3. Project Objectives

The main objectives are:

1. Simplify test creation using natural language.
2. Automate browser-based testing.
3. Verify authentication and authorization.
4. Test important functional workflows.
5. Validate application behavior using deterministic assertions.
6. Collect screenshots, traces and logs.
7. Generate understandable HTML reports.
8. Reduce repetitive manual testing.
9. Support future application modules.
10. Operate without mandatory paid AI services.

---

## 4. Target Application

### 4.1 ENIAD Gestion

The target application is a university management platform built with React and Vite.

Its frontend uses:
- React.
- JavaScript.
- React Router.
- Keycloak authentication.
- OIDC Authorization Code Flow with PKCE.
- Feature-based architecture.

The application communicates with backend services through an API Gateway.

The QA platform must inspect the real application implementation before defining detailed test scenarios.

### 4.2 User Roles

The application contains five roles:

- SCOLARITE
- DIRECTION
- COORDONNATEUR
- ENSEIGNANT
- ETUDIANT

The testing platform must verify role-based access using the actual application permissions.

It must not assume that all roles have the same access rights.

---

## 5. Functional Scope

### 5.1 Scolarité

Scolarité is the primary administrative testing scope.

It contains seven implemented modules.

#### Dashboard
- Academic indicators.
- Workflow information.
- Alerts.
- Statistics and results visualization.

#### Import des PV
- File selection.
- File validation.
- Import information.
- Anomaly display.
- Import workflow.

#### Délibérations et PV
- Academic filters.
- Student results.
- PV consultation.
- Available generation and finalization actions.

#### Réclamations
- Complaint listing.
- Filtering.
- Complaint details.
- Decision workflow.

#### Étudiants et inscriptions
- Student search.
- Filtering.
- Student details.
- Registration information.
- Available management operations.

#### Statistiques
- Academic indicators.
- Results distribution.
- Performance analysis.
- Statistical filters.

#### Archives
- Academic archives.
- Historical information.
- Archive consultation.
- Available document operations.

**Implementation limitations:**

Many current Scolarité GET operations use mock data. Some mutations are simulated in frontend memory, while real API integrations remain incomplete.

The QA system must distinguish UI behavior, mock behavior, API integration and backend persistence.

The `/scolarite/redoublants` route is not considered an implemented functional module.

### 5.2 Étudiant

The Étudiant space is under active development.

Four modules have already been implemented:

#### Parcours académique
Consultation of academic progression and related student information.

#### Mes réclamations
Student complaint interface and available complaint interactions.

#### Mes notes
Consultation of academic grades and results.

#### Attestations et certificats
Access to academic certificates and attestations.

These modules are included in the testing scope.

Their detailed test scenarios must be based on the actual implementation.

The QA system must not assume that every interaction is complete or connected to a real backend.

Other unfinished student features are outside the initial MVP requirements.

---

## 6. Target Users

The platform is intended for:

- Developers working on ENIAD Gestion.
- QA engineers.
- Project team members.
- Academic project supervisors.
- Technical evaluators.

A user should be able to request a test without manually implementing its browser automation.

---

## 7. Main User Experience

The intended workflow is:

### Step 1 — Describe the test

The user enters a natural-language objective.

Example:

"Verify that an Étudiant can access their grades."

### Step 2 — Generate a test plan

The AI Planner converts the request into structured JSON.

### Step 3 — Validate the plan

The system verifies that the plan follows the approved schema and supported actions.

### Step 4 — Execute the test

Playwright executes the approved steps against ENIAD Gestion.

### Step 5 — Verify the behavior

The assertion engine compares actual behavior with expected outcomes.

### Step 6 — Collect evidence

The system records screenshots, traces and relevant logs.

### Step 7 — Generate a report

The user receives a report containing test results and evidence.

---

## 8. Role of Artificial Intelligence

AI is used to:

- Interpret natural-language objectives.
- Identify relevant testing scenarios.
- Generate structured test plans.
- Suggest expected behavior based on documented application functionality.
- Explain test results.
- Help interpret failures.

AI is not responsible for:

- Executing arbitrary code.
- Bypassing security controls.
- Modifying ENIAD Gestion.
- Determining final PASS or FAIL status.
- Inventing application requirements.
- Declaring tests successful without assertions.

All generated plans must be validated before execution.

Final test results must be determined by deterministic assertions.

---

## 9. Expected Test Results

Every executed scenario must produce one of four statuses:

- `PASS`: All required assertions succeeded.
- `FAIL`: The observed behavior contradicts the expected result.
- `BLOCKED`: Execution could not continue because of an external dependency or missing prerequisite.
- `SKIPPED`: The scenario was intentionally not executed.

A report should include:

- Test name.
- Description.
- Target module.
- User role.
- Execution steps.
- Expected behavior.
- Actual behavior.
- Status.
- Execution duration.
- Screenshots.
- Relevant logs.
- Failure explanation.

The report must distinguish between frontend, mock-backed and real backend testing.

---

## 10. Project Scope

### Included in the MVP

- Playwright browser automation.
- Deterministic predefined tests.
- Application navigation.
- Authentication and authorization testing.
- Functional testing of selected Scolarité modules.
- Functional testing of selected Étudiant modules.
- JSON test-plan validation.
- Optional AI-assisted planning.
- Evidence collection.
- HTML reporting.

### Outside the initial MVP

- Automatic application bug fixing.
- Autonomous source-code modification.
- Production testing.
- Destructive academic data operations.
- Performance and load testing.
- Full penetration testing.
- Automatic deployment.
- Advanced multi-agent orchestration.
- Mandatory paid AI integration.

---

## 11. Independence and Non-Modification Policy

The QA platform is a separate software project.

The agent developing the QA platform is authorized to modify the QA repository only.

ENIAD Gestion must remain read-only.

The agent may inspect its source code and interact with its running application.

When a defect is discovered, the system must:

1. Record the scenario.
2. Capture evidence.
3. Describe expected behavior.
4. Describe actual behavior.
5. Explain the suspected issue when supported by evidence.
6. Suggest a possible correction.

It must never implement the correction.

The application team remains responsible for fixing defects.

---

## 12. Technical Direction

The preferred initial stack is:

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Language | JavaScript ES modules |
| Browser automation | Playwright |
| Test framework | Playwright Test |
| Plan validation | Zod |
| API testing | Playwright APIRequestContext |
| AI integration | Optional LLM provider |
| Reporting | Playwright HTML Reporter |

The system must remain functional without an AI API key.

---

## 13. MVP Success Criteria

The MVP is considered successful when a user can:

1. Start the QA platform locally.
2. Open ENIAD Gestion through Playwright.
3. Execute predefined tests.
4. Provide a natural-language testing objective.
5. Obtain a structured test plan when AI is configured.
6. Validate the generated plan.
7. Execute approved actions.
8. Obtain deterministic test results.
9. Access screenshots and execution evidence.
10. View an HTML report.

The QA platform must accomplish this without modifying ENIAD Gestion.

---

## 14. Long-Term Vision

ENIAD AI QA should evolve into an extensible testing platform capable of supporting additional modules, roles and workflows.

Future possibilities include:

- Automated regression testing.
- Expanded API coverage.
- Test execution history.
- Scheduled test runs.
- Multiple browser support.
- Advanced failure analysis.
- More sophisticated natural-language test generation.
- Test coverage visualization.

These improvements should only be introduced after the initial deterministic testing foundation is reliable.

---

## 15. Final Vision

Build a reliable AI-assisted QA platform that makes testing ENIAD Gestion easier, faster and more accessible.

The system must combine AI flexibility with deterministic verification.

**AI plans the tests. Playwright executes them. Assertions verify them. Evidence proves the results. The QA agent reports defects without fixing the application.**