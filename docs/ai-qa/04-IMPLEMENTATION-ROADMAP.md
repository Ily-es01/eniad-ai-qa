# 04 — Implementation Roadmap

## 1. Objective

This roadmap defines the implementation sequence for ENIAD AI QA.

The agent must follow the phases in order.

The goal is to deliver a working QA platform incrementally, starting with deterministic browser automation and progressively introducing AI-assisted test planning.

**Important:** The agent develops the QA platform. It must never fix or modify ENIAD Gestion.

---

## 2. Development Rules

Before starting any phase:

1. Read `AGENTS.md`.
2. Read all relevant documentation in `docs/ai-qa/`.
3. Inspect the existing QA project.
4. Identify completed work.
5. Avoid duplicating existing functionality.

For each phase:

- Implement only the requested scope.
- Keep the architecture simple.
- Test the implementation.
- Document the result.
- List created and modified files.
- Report known limitations.

Do not start the next phase automatically.

Wait for user approval before proceeding to the next phase.

---

## 3. Phase 0 — Repository and Environment Discovery

### Objective

Understand the existing environment before implementation.

### Tasks

- Inspect the ENIAD Gestion repository.
- Inspect the independent `eniad-ai-qa` project.
- Verify the Node.js environment.
- Verify Playwright installation.
- Identify the local frontend URL.
- Identify the Keycloak URL.
- Inspect existing application routes.
- Identify existing authentication behavior.
- Identify available test accounts and their roles without exposing credentials.

### Constraints

- Read-only access to ENIAD Gestion.
- Do not modify application files.
- Do not install dependencies in the ENIAD repository.
- Do not execute destructive operations.

### Completion criteria

- Environment documented.
- QA project structure understood.
- Application entry points identified.
- Known uncertainties documented.

Deliverable: environment discovery report.

---

## 4. Phase 1 — Playwright Foundation

### Objective

Create the first working automated test.

### Tasks

- Configure Playwright.
- Configure Chromium.
- Configure the base URL.
- Configure test timeouts.
- Configure screenshots on failure.
- Configure trace retention.
- Configure HTML reporting.
- Create a first smoke test.
- Open ENIAD Gestion.
- Verify an actual visible application element.

### Example scenario

Open:

`http://localhost:4200`

Verify that the login page loads and that an expected visible element exists.

The assertion must be meaningful. Do not use an assertion that always passes.

### Completion criteria

- Playwright executes successfully.
- Chromium opens the application.
- The smoke test produces a meaningful result.
- Screenshots are captured on failure.
- An HTML report is generated.

Deliverable: working deterministic smoke test.

---

## 5. Phase 2 — Application Discovery

### Objective

Build an accurate understanding of the application under test.

### Tasks

Inspect:

- React Router configuration.
- Role-based route guards.
- Keycloak integration.
- Scolarité routes.
- Étudiant routes.
- Shared components relevant to testing.
- Mock configuration.
- API integration.
- Loading and error states.

Create an application inventory containing:

- User role.
- Module.
- Route.
- Available interactions.
- Expected behavior.
- Mock or real API status.
- Current implementation status.
- Testing opportunities.

### Constraints

Do not assume that a UI interaction is backed by a real API.

Do not invent routes or permissions.

Do not modify the application.

### Completion criteria

- Relevant routes documented.
- Role permissions documented from actual configuration.
- Mock-backed features identified.
- Real API integrations identified where verifiable.
- Unfinished features clearly marked.

Deliverable: application discovery report.

---

## 6. Phase 3 — Test Foundation

### Objective

Create reusable deterministic test scenarios.

### Tasks

Organize tests by responsibility:

- Smoke tests.
- Authentication tests.
- Authorization tests.
- Scolarité functional tests.
- Étudiant functional tests.

Implement reusable helpers for:

- Browser initialization.
- Navigation.
- Element interaction.
- Assertions.
- Evidence capture.

Avoid duplicating the same browser logic across tests.

### Initial test scenarios

1. Login page accessibility.
2. Application navigation.
3. Expected dashboard visibility for an authorized role.
4. Unauthorized route behavior based on verified permissions.
5. Student grades page accessibility.
6. Invalid form input handling where supported.

### Completion criteria

- Test organization established.
- Reusable helpers implemented.
- Initial deterministic scenarios execute.
- Results are reproducible.

Deliverable: initial test suite.

---

## 7. Phase 4 — Authentication and Authorization

### Objective

Test the real authentication and role-based access behavior.

### Tasks

- Implement normal Keycloak login through the browser.
- Use dedicated synthetic test accounts.
- Test logout.
- Test session behavior.
- Test role-specific navigation.
- Test protected frontend routes.
- Test backend authorization separately when the environment allows it.

### Important

Never bypass Keycloak to make authentication tests easier.

Never inject fake roles into application state.

Never modify Keycloak or application configuration to make a test pass.

### Completion criteria

- Authentication scenarios execute.
- Authorization scenarios use verified role permissions.
- Failed authentication is classified correctly.
- No credentials are exposed in logs or reports.

Deliverable: authentication and authorization test suite.

---

## 8. Phase 5 — Evidence and Reporting

### Objective

Make every test result understandable and reproducible.

### Tasks

- Configure Playwright HTML reports.
- Capture screenshots for failures.
- Retain traces for failures.
- Collect relevant browser console errors.
- Record failed network requests when useful.
- Record expected and actual outcomes.
- Add execution summaries.

### Result statuses

- PASS
- FAIL
- BLOCKED
- SKIPPED

### Completion criteria

- Reports are generated.
- Failures include useful evidence.
- Automation failures are distinguished from application failures.
- Sensitive information is excluded.

Deliverable: evidence-based QA reports.

---

## 9. Phase 6 — AI-Assisted Test Planning

### Objective

Transform natural-language objectives into structured test plans.

### Tasks

- Define the test-plan JSON schema.
- Implement Zod validation.
- Define the supported action allowlist.
- Implement the AI provider interface.
- Integrate a suitable LLM provider if available.
- Generate test plans from natural-language input.
- Handle ambiguous objectives.
- Provide deterministic fallback.

### Example input

"Verify that an Étudiant can consult their grades."

Expected output:

A structured plan identifying:

- The Étudiant role.
- Authentication requirement.
- The relevant verified route.
- Navigation steps.
- Expected visible behavior.
- Assertions.

The actual plan must be validated before execution.

### Constraints

- No arbitrary JavaScript.
- No arbitrary shell commands.
- No unvalidated plans.
- No AI-generated PASS or FAIL decisions.
- No mandatory paid API dependency.

### Completion criteria

- Natural-language input produces structured plans.
- Invalid plans are rejected.
- Deterministic fallback works.
- AI provider failure does not disable predefined tests.

Deliverable: AI-assisted planning module.

---

## 10. Phase 7 — Controlled Orchestration

### Objective

Connect validated plans to the deterministic testing engine.

### Tasks

- Implement execution lifecycle.
- Execute approved actions.
- Maintain execution state.
- Handle timeouts.
- Handle failed steps.
- Collect assertion results.
- Collect evidence.
- Generate final reports.

### Completion criteria

A validated plan can be executed from beginning to end.

Every action is controlled.

Every assertion is deterministic.

Every result is traceable.

Deliverable: complete test orchestration workflow.

---

## 11. Phase 8 — Demonstration and Stabilization

### Objective

Prepare a reliable demonstration.

### Tasks

- Select representative Scolarité scenarios.
- Select representative Étudiant scenarios.
- Demonstrate authentication and role testing.
- Demonstrate natural-language planning.
- Demonstrate validation.
- Execute approved scenarios.
- Show screenshots and traces.
- Present the final HTML report.
- Document known limitations.

### Completion criteria

The demonstration works from a clean startup.

The system can execute predefined tests without an AI API key.

The AI-assisted workflow works when a provider is configured.

The ENIAD application remains unchanged.

Deliverable: MVP demonstration.

---

## 12. Future Improvements

These are outside the initial MVP:

- Additional browsers.
- Advanced regression testing.
- Test execution history.
- Scheduled testing.
- Advanced API coverage.
- Performance testing.
- More sophisticated AI failure analysis.
- Multiple LLM providers.
- Advanced reporting interface.

Do not implement these features unless explicitly requested.

---

## 13. Approval Rule

The agent must stop after each phase.

It must present:

1. What was implemented.
2. Files created.
3. Files modified.
4. Tests executed.
5. Test results.
6. Remaining limitations.
7. Recommended next phase.

Wait for explicit user approval before continuing.

Never silently advance through multiple phases.