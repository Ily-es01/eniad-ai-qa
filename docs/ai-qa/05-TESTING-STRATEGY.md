# 05 — Testing Strategy

## 1. Objective

Define a consistent testing strategy for ENIAD AI QA.

The system must verify the actual behavior of ENIAD Gestion through controlled, reproducible and evidence-based tests.

The testing strategy must prioritize:

- Functional correctness.
- Authentication.
- Authorization.
- User workflows.
- Input validation.
- Error handling.
- Regression detection.

The objective is not to test everything immediately.

Start with the most important user workflows and expand coverage progressively.

---

## 2. Testing Principles

### 2.1 Test Actual Behavior

Tests must reflect the application's real implementation.

Do not invent:
- Routes.
- Buttons.
- Forms.
- Permissions.
- Expected results.
- Backend capabilities.

Inspect the application before creating detailed scenarios.

### 2.2 Independent Testing

The QA system must not modify ENIAD Gestion.

When a test fails:
- Record the failure.
- Collect evidence.
- Identify the affected functionality.
- Report the problem.

Never repair the application.

### 2.3 Deterministic Results

Test outcomes must be based on observable and verifiable assertions.

The LLM may suggest scenarios but must never determine the final result.

### 2.4 Reproducibility

A test should produce consistent results under the same environment and conditions.

Use:
- Dedicated test accounts.
- Controlled test data.
- Explicit timeouts.
- Stable selectors.
- Predictable execution sequences.

Avoid arbitrary fixed delays when waiting for a specific application condition is possible.

---

## 3. Testing Levels

### 3.1 Smoke Testing

Purpose: verify that the application is accessible and its essential entry points work.

Examples:
- Frontend loads.
- Login page is visible.
- Expected navigation is available after authentication.
- Essential pages can be opened.

Smoke tests should be fast and suitable for initial execution.

### 3.2 Authentication Testing

Purpose: verify authentication behavior.

Scenarios:
- Login page loads.
- Valid synthetic credentials authenticate.
- Invalid credentials are rejected.
- Logout works.
- Protected routes require authentication.
- Session behavior matches expectations.

Use the actual Keycloak authentication flow.

### 3.3 Authorization Testing

Purpose: verify that users can access only the routes and operations allowed by their actual permissions.

Test all five application roles:

- SCOLARITE
- DIRECTION
- COORDONNATEUR
- ENSEIGNANT
- ETUDIANT

Build the permission matrix from actual route configuration and backend authorization behavior.

Do not infer permissions from role names.

Frontend access restrictions and backend authorization must be evaluated separately.

### 3.4 Functional Testing

Purpose: verify individual features and complete user workflows.

Examples:
- Searching for a student.
- Filtering complaints.
- Consulting grades.
- Displaying academic statistics.
- Importing a PV file.
- Consulting an academic certificate.

Only test functionality that exists in the actual application.

### 3.5 API Testing

Purpose: verify backend behavior independently from the frontend.

Examples:
- HTTP status validation.
- Response structure validation.
- Authentication requirements.
- Authorization requirements.
- Error response validation.
- Data persistence where safe and verifiable.

### 3.6 Regression Testing

Purpose: detect whether previously working behavior has broken after changes.

Initially, use the deterministic test suite as the regression baseline.

Regression testing must not automatically modify the application.

---

## 4. Application Coverage

### 4.1 Scolarité

Organize scenarios around these modules:

| Module | Testing focus |
|---|---|
| Dashboard | Loading, KPIs, displayed information |
| Import PV | File validation, errors, import workflow |
| Délibérations et PV | Filters, consultation, available actions |
| Réclamations | Filtering, details, decision workflow |
| Étudiants et inscriptions | Search, filtering, details, forms |
| Statistiques | Filters, indicators, distributions |
| Archives | Archive listing, filtering, read-only behavior |

Some functionality uses mocks.

Each test must record whether it validates:
- UI behavior.
- Mock behavior.
- Real API behavior.
- Backend persistence.

Do not confuse these testing levels.

### 4.2 Étudiant

Organize scenarios around:

| Module | Testing focus |
|---|---|
| Parcours académique | Academic information and progression |
| Mes réclamations | Complaint consultation and available interactions |
| Mes notes | Grades and academic results |
| Attestations et certificats | Certificate and attestation interfaces |

These modules are under active development.

The QA inventory must be updated as implementation evolves.

Do not classify unfinished functionality as a defect without confirming that it is part of the agreed requirements.

---

## 5. Test Scenario Structure

Every scenario should contain:

- Unique identifier.
- Name.
- Description.
- Target module.
- Required role.
- Preconditions.
- Test data.
- Execution steps.
- Expected results.
- Assertions.
- Execution status.
- Evidence references.

Example:

### Scenario: Student grades consultation

ID: `ETU-GRADES-001`

Role: `ETUDIANT`

Preconditions:
- Application is available.
- A synthetic Étudiant account exists.
- The account can authenticate.
- The grades route has been verified.

Steps:
1. Authenticate as Étudiant.
2. Navigate to the grades page.
3. Wait for the page to load.
4. Verify that the expected page content is visible.

Expected result:
The student can access the grades interface.

Assertions:
- The expected route is reached.
- The page heading is visible.
- The expected interface is rendered.

The actual route and selectors must be discovered from the application.

---

## 6. Test Data Strategy

Use synthetic test data exclusively.

Test data should be:
- Predictable.
- Reproducible.
- Clearly identified.
- Isolated from real academic records.

Prefer read-only scenarios for the initial MVP.

For scenarios involving mutations:
- Use dedicated test records.
- Verify that the environment is safe.
- Avoid destructive operations.
- Clean up test data only when explicitly permitted.

Never use real student information.

---

## 7. Mock vs Real API Testing

This distinction is essential.

### UI Testing

Verifies what the user sees and how the interface behaves.

### Mock Testing

Verifies the frontend behavior when data comes from mock sources.

### API Integration Testing

Verifies communication with actual backend endpoints.

### Persistence Testing

Verifies that a change is actually stored and can be retrieved.

A successful mock-backed test does not prove that backend integration works.

Reports must identify the testing mode for every relevant scenario.

---

## 8. Assertion Strategy

Assertions must be explicit and deterministic.

Supported assertion categories should include:

- URL assertion.
- Visibility assertion.
- Text assertion.
- Element count assertion.
- Input value assertion.
- Enabled/disabled state assertion.
- API status assertion.
- API response field assertion.

Every assertion must produce:
- Expected value.
- Actual value.
- Result.
- Failure explanation when applicable.

Avoid assertions that only confirm that a page exists without verifying meaningful behavior.

---

## 9. Failure Classification

Every test execution must produce one of four statuses.

### PASS

All required assertions succeeded.

### FAIL

The application behavior contradicts the expected result.

### BLOCKED

The test could not be completed because of an unavailable dependency, missing prerequisite or environmental problem.

### SKIPPED

The scenario was intentionally excluded from the current execution.

Also classify failure causes:

| Category | Example |
|---|---|
| Application | Incorrect displayed behavior |
| Automation | Broken selector or automation logic |
| Environment | Frontend unavailable |
| Authentication | Synthetic account cannot authenticate |
| Planning | Invalid or ambiguous test plan |
| Data | Required test data unavailable |

A broken selector must not be reported as an application defect.

---

## 10. Evidence Requirements

For failed tests, collect relevant evidence whenever possible.

Evidence includes:
- Screenshot.
- Playwright trace.
- Browser console errors.
- Failed network requests.
- Assertion details.
- Execution logs.

For successful tests, collect enough information to establish what was verified.

Never include passwords, tokens or sensitive academic information in evidence.

---

## 11. Prioritization

Prioritize scenarios according to business importance and risk.

### Priority 1 — Critical

- Application availability.
- Authentication.
- Role-based access.
- Essential student access.
- Essential administrative workflows.

### Priority 2 — High

- Grades consultation.
- Complaint workflows.
- Student search.
- PV import validation.
- Deliberation consultation.

### Priority 3 — Normal

- Statistics.
- Archives.
- Secondary filters.
- Empty states.
- Less critical interface behavior.

The initial MVP should focus on a small set of high-value scenarios rather than attempting exhaustive coverage.

---

## 12. Test Execution Rules

- Execute only validated scenarios.
- Use approved local environments.
- Respect test timeouts.
- Avoid unnecessary concurrent tests when they share accounts or mutable data.
- Preserve evidence.
- Stop unsafe operations.
- Do not silently retry failures in a way that hides defects.
- Record environment information with each execution.

The system must never change application code or configuration to make a test pass.

---

## 13. Continuous Improvement

As ENIAD evolves:

- Update the route inventory.
- Update role permissions.
- Add scenarios for new modules.
- Retire obsolete scenarios.
- Review flaky tests.
- Improve selectors.
- Expand API coverage.
- Maintain regression coverage.

All updates must remain within the independent QA project.

The ENIAD application remains read-only from the QA agent's perspective.

---

## 14. Success Criteria

The testing strategy is successful when:

1. Important workflows have documented scenarios.
2. Tests reflect actual application behavior.
3. Results are reproducible.
4. Mock and real API tests are distinguishable.
5. Failures include useful evidence.
6. Automation failures are not confused with application defects.
7. The QA system never modifies the application under test.