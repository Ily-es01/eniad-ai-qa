# 02 — ENIAD AI QA Architecture

## 1. Architecture Overview

ENIAD AI QA is an independent testing platform that interacts with ENIAD Gestion without modifying its source code.

Its purpose is to transform natural-language testing objectives into validated test plans, execute them through controlled automation and generate evidence-based reports.

The system follows a modular architecture.

### Main execution flow

User
→ Natural Language Input
→ AI Planner
→ Test Plan Validator
→ Test Orchestrator
→ Browser / API Execution
→ Assertion Engine
→ Evidence Collector
→ Report Generator

The AI planner proposes what should be tested.

The validator controls what can be executed.

The execution engine performs the actual tests.

The assertion engine determines whether expected behavior was observed.

The reporting engine presents the results.

---

## 2. System Components

### 2.1 User Interface / Test Input

The user provides a testing objective in natural language.

Examples:

- Test the login functionality.
- Verify that an Enseignant cannot access an unauthorized administrative page.
- Check whether an Étudiant can consult their grades.
- Verify that invalid PV files are rejected.
- Test the student complaint workflow.

The input must be converted into a structured testing request.

The interface should eventually display:

- User objective.
- Generated test plan.
- Validation status.
- Execution progress.
- Final results.
- Evidence and reports.

The interface is not required for the first MVP. A command-line interface is sufficient initially.

### 2.2 AI Planner

The AI Planner interprets the user's objective and generates a structured JSON test plan.

It must identify:

- Target application module.
- User role.
- Required authentication.
- Target page or route.
- Execution steps.
- Expected outcomes.
- Required assertions.

The planner must not generate executable JavaScript or shell commands.

It only produces structured data.

If the objective is ambiguous or lacks necessary information, it must request clarification instead of inventing behavior.

### 2.3 Test Plan Validator

The validator checks the generated plan before execution.

Responsibilities:

- Validate JSON structure using Zod.
- Check required properties.
- Validate supported actions.
- Reject unknown actions.
- Check approved routes.
- Verify execution constraints.
- Reject malformed or unsafe plans.

Only validated plans can be sent to the orchestrator.

The validator must be independent of the AI provider.

### 2.4 Test Orchestrator

The orchestrator manages the complete execution lifecycle.

Responsibilities:

1. Receive a validated plan.
2. Initialize the test session.
3. Prepare the required user context.
4. Execute the test steps.
5. Invoke the appropriate browser or API tools.
6. Collect assertion results.
7. Handle errors and timeouts.
8. Finalize execution.
9. Send results to the reporting engine.

The orchestrator must not contain application-specific business logic.

### 2.5 Browser Automation Engine

Technology: Playwright.

The browser engine interacts with ENIAD Gestion through its public user interface.

Supported operations should initially include:

- Navigate to an approved URL.
- Locate an element.
- Click an element.
- Fill an input.
- Select an option.
- Read visible text.
- Check visibility.
- Wait for a specific condition.
- Capture a screenshot.

The engine must use a controlled list of supported operations.

It must not execute arbitrary AI-generated browser scripts.

### 2.6 API Testing Engine

Technology: Playwright APIRequestContext.

The API engine tests approved application endpoints independently from browser automation.

Supported operations:

- HTTP GET.
- HTTP POST.
- HTTP PUT.
- HTTP PATCH.
- HTTP DELETE only when explicitly approved.

Responsibilities:

- Validate response status.
- Inspect response bodies.
- Check expected fields.
- Measure response duration.
- Record relevant request and response information.

API testing must respect the same environment and security restrictions as browser testing.

### 2.7 Assertion Engine

The assertion engine determines whether the actual application behavior matches the expected behavior.

Examples:

- Expected page is visible.
- Expected URL is reached.
- Forbidden content is absent.
- Expected data is displayed.
- Invalid input is rejected.
- API response matches the expected status.

Every assertion must produce a structured result.

AI must never decide whether a test passes.

### 2.8 Evidence Collector

The evidence collector records information required to understand and reproduce test results.

Evidence may include:

- Screenshots.
- Playwright traces.
- Browser console errors.
- Failed network requests.
- Assertion details.
- Execution duration.
- Timestamps.
- Relevant API responses.

Evidence must not expose passwords, access tokens or sensitive academic information.

### 2.9 Report Generator

The report generator creates a readable HTML report.

The report should include:

- Execution summary.
- Total tests.
- Passed tests.
- Failed tests.
- Blocked tests.
- Skipped tests.
- Test scenario descriptions.
- Expected results.
- Actual results.
- Evidence references.
- Failure explanations.

The report must clearly identify whether a test used mock data or real backend integration.

---

## 3. Test Plan Structure

The AI Planner must produce structured JSON.

Initial example:

{
  "name": "Enseignant access restriction",
  "description": "Verify that an Enseignant cannot access an unauthorized administrative route.",
  "module": "access-control",
  "role": "ENSEIGNANT",
  "authentication": true,
  "steps": [
    {
      "action": "navigate",
      "target": "/scolarite",
      "expected": "The user must not access the unauthorized page."
    },
    {
      "action": "assert_url",
      "target": "/enseignant/reclamations"
    }
  ]
}

This is an illustrative example. The actual schema must be defined and validated before implementation.

The system must not assume that `/scolarite` is unauthorized for every ENSEIGNANT account. Actual permissions must be discovered from the application configuration.

---

## 4. Execution Model

The execution engine must follow this lifecycle:

### Step 1 — Receive objective

Receive the user's natural-language instruction.

### Step 2 — Generate plan

Use the AI Planner or a predefined deterministic scenario.

### Step 3 — Validate plan

Reject unsupported or unsafe operations.

### Step 4 — Initialize environment

Verify:

- ENIAD application availability.
- Approved target URL.
- Browser readiness.
- Required test account availability.
- Required environment configuration.

### Step 5 — Execute

Run each approved step in sequence.

### Step 6 — Assert

Compare actual behavior with expected behavior.

### Step 7 — Collect evidence

Capture relevant screenshots, traces and logs.

### Step 8 — Classify result

Assign PASS, FAIL, BLOCKED or SKIPPED.

### Step 9 — Generate report

Produce the final execution report.

---

## 5. Failure Handling

The system must distinguish between different failure types.

### Application Failure

The application behaves differently from the expected result.

Example:
A student cannot access the grades page despite having the correct permissions.

### Automation Failure

The test engine cannot perform an operation.

Example:
A required element cannot be located because the selector is incorrect.

### Environment Failure

A required service is unavailable.

Example:
The frontend or Keycloak server is not running.

### Authentication Failure

The required test account cannot authenticate.

### Planning Failure

The generated test plan is incomplete, invalid or ambiguous.

Failures must be classified correctly.

An automation failure must not automatically be reported as an application defect.

---

## 6. Application Isolation

ENIAD Gestion is strictly treated as a read-only system under test.

The QA platform must remain separate from the application.

The QA system may inspect and interact with ENIAD through approved interfaces.

It must never modify:

- Application source code.
- Application dependencies.
- Application routes.
- Authentication configuration.
- Business logic.
- Backend services.

All new QA implementation files must belong to the independent QA project.

Discovered defects must be documented, not repaired.

---

## 7. Initial MVP Scope

The first version should remain deliberately small.

Required capabilities:

1. Start a browser using Playwright.
2. Open ENIAD Gestion.
3. Execute predefined deterministic scenarios.
4. Validate observable application behavior.
5. Capture screenshots.
6. Produce an HTML report.

After this foundation works, implement:

7. Natural-language test input.
8. AI-generated JSON plans.
9. Plan validation.
10. Controlled plan execution.

This order ensures that AI is added to a working testing engine rather than becoming a dependency for basic testing.

---

## 8. Future Architecture Extensions

The architecture should allow future additions:

- More user roles.
- Additional ENIAD modules.
- Advanced API testing.
- Test history.
- Comparison between executions.
- Regression testing.
- Multiple browser support.
- Scheduled test execution.
- Advanced reporting.
- AI-assisted failure analysis.

These features are not required for the initial MVP.