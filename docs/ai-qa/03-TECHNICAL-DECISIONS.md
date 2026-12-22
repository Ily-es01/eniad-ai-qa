# 03 — Technical Decisions

## 1. General Principles

ENIAD AI QA must be:

- Independent from ENIAD Gestion.
- Lightweight and maintainable.
- Modular and extensible.
- Reliable without AI.
- Compatible with local development.
- Secure by design.
- Easy to execute and demonstrate.

Prefer simple, established technologies over unnecessary frameworks.

Do not introduce a dependency unless it provides a clear benefit.

---

## 2. Runtime and Programming Language

### Decision: Node.js + JavaScript ES Modules

Node.js is selected because:

- ENIAD Gestion already uses JavaScript.
- Playwright provides excellent Node.js support.
- The development environment is already familiar.
- It simplifies sharing knowledge and tooling.

Use JavaScript ES modules.

Requirements:
- Use `import` and `export`.
- Prefer `async/await`.
- Use clear function names.
- Keep modules focused.
- Avoid unnecessary abstractions.

TypeScript is not required for the initial MVP.

---

## 3. Browser Automation

### Decision: Playwright

Playwright is the primary browser automation framework.

Reasons:
- Reliable browser interaction.
- Built-in assertions.
- Screenshot capture.
- Trace recording.
- Browser console and network monitoring.
- HTML reporting.
- API testing support.

Initially support Chromium only.

Additional browsers can be considered later.

Use Playwright Test for deterministic automated scenarios.

---

## 4. Test Plan Validation

### Decision: Zod

Zod validates structured test plans.

Reasons:
- Simple JavaScript integration.
- Clear validation errors.
- Runtime schema validation.
- Strict control over accepted fields.

Every AI-generated plan must pass schema validation before execution.

Unknown actions must be rejected.

The schema must use an explicit allowlist of supported operations.

---

## 5. AI Provider

### Decision: Optional LLM Integration

The AI Planner must not be tightly coupled to one provider.

The initial implementation should support a provider abstraction.

Potential provider:
- Gemini API, if the available free tier is sufficient.

Requirements:
- No mandatory paid API.
- No hardcoded credentials.
- API keys stored in environment variables.
- AI integration must be optional.
- Deterministic mode must remain available.

The system must continue functioning when:
- No API key exists.
- The provider is unavailable.
- The API request fails.
- The generated plan is invalid.

In those situations, the user must still be able to execute predefined test scenarios.

Do not implement a complex multi-provider architecture in the MVP.

---

## 6. API Testing

### Decision: Playwright APIRequestContext

Use Playwright's API testing capabilities.

Reasons:
- Same ecosystem as browser automation.
- Easy authentication and request configuration.
- Response assertions.
- Reduced dependency count.

API testing must use approved endpoints only.

Destructive HTTP operations require explicit approval.

---

## 7. Reporting

### Decision: Playwright HTML Reporter Initially

Use the built-in Playwright HTML reporter for the first version.

Reasons:
- Already integrated with Playwright.
- Provides execution summaries.
- Displays test results.
- Supports screenshots and traces.
- Avoids building a custom reporting framework too early.

A custom ENIAD-branded report can be introduced later if necessary.

---

## 8. Configuration and Secrets

### Decision: Environment Variables

Use environment variables for configuration.

Expected variables may include:

- `BASE_URL`
- `KEYCLOAK_URL`
- `TEST_USERNAME`
- `TEST_PASSWORD`
- `AI_PROVIDER`
- `AI_API_KEY`

Create a `.env.example` file containing placeholders only.

Never commit `.env`.

Never expose credentials in logs or reports.

Validate required configuration before execution.

The application URL and allowed domains must be explicitly configured.

---

## 9. Test Execution

### Decision: Deterministic First

The first implementation must use predefined tests.

Examples:
- Open the application.
- Verify the login page.
- Authenticate with a synthetic account.
- Navigate to an approved page.
- Verify a visible element.
- Capture a screenshot.

Only after this foundation works should AI-generated test plans be introduced.

AI must generate instructions, not executable code.

---

## 10. Project Structure

Keep the QA implementation in a dedicated project.

Suggested structure:

    eniad-ai-qa/
    ├── tests/
    │   ├── smoke/
    │   ├── authentication/
    │   ├── authorization/
    │   └── functional/
    ├── src/
    │   ├── planner/
    │   ├── validator/
    │   ├── orchestrator/
    │   ├── browser/
    │   ├── api/
    │   ├── assertions/
    │   ├── evidence/
    │   └── reporting/
    ├── config/
    ├── reports/
    ├── .env.example
    ├── .gitignore
    ├── package.json
    └── playwright.config.js

This is a proposed structure, not permission to create every directory immediately.

Create folders only when their responsibilities are implemented.

---

## 11. Dependency Policy

Keep dependencies minimal.

Initial dependencies:

| Package | Purpose |
|---|---|
| `@playwright/test` | Browser automation and testing |
| `zod` | Test plan validation |
| `dotenv` | Environment configuration |

Add an AI SDK only when the AI integration phase begins.

Do not install:
- Multiple competing browser automation frameworks.
- Unnecessary agent orchestration frameworks.
- Large AI frameworks without a concrete requirement.
- UI frameworks before a UI is needed.

Before adding a dependency, explain its purpose and why existing tools are insufficient.

---

## 12. Error Handling and Logging

The system must provide understandable errors.

Every execution should record:
- Test identifier.
- Current execution step.
- Error category.
- Error message.
- Timestamp.
- Relevant evidence.

Never log:
- Passwords.
- API keys.
- Access tokens.
- Sensitive academic records.

Errors must be classified as application, automation, environment, authentication or planning failures.

---

## 13. Version Control

Keep the QA project independent from the ENIAD application.

Use Git to track QA implementation and documentation.

Never commit:
- `.env`
- Credentials.
- Browser authentication state containing real secrets.
- Sensitive test data.
- Unnecessary generated artifacts.

Use meaningful commit messages.

---

## 14. Final Technical Rules

1. Prefer Playwright over introducing another browser automation framework.
2. Prefer JavaScript over adding TypeScript complexity to the MVP.
3. Prefer Zod for runtime validation.
4. Keep AI optional.
5. Use deterministic assertions.
6. Keep API and browser testing responsibilities separate.
7. Use Playwright HTML reporting initially.
8. Keep QA code outside the ENIAD application.
9. Minimize dependencies.
10. Do not implement future features before they are needed.