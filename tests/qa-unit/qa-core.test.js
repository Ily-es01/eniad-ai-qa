import assert from 'node:assert/strict';
import test from 'node:test';
import { APP_ROUTES, isRoleAllowedOnPath } from '../../src/config/appMap.js';
import { buildDeterministicPlan, PREDEFINED_SCENARIOS } from '../../src/planner/deterministicPlanner.js';
import { validatePlan } from '../../src/validator/validatePlan.js';

test('Every predefined scenario passes Zod validation and allowlist checks', () => {
  for (const scenario of PREDEFINED_SCENARIOS) {
    const res = validatePlan(scenario);
    assert.equal(res.valid, true, `Scenario ${scenario.id} failed validation: ${res.errors.join(', ')}`);
  }
});

test('Validator rejects unapproved routes and arbitrary scripts', () => {
  const malicious = {
    name: 'Unsafe plan',
    description: 'Attempt to inject script',
    module: 'security',
    role: 'SCOLARITE',
    authentication: true,
    steps: [
      { action: 'navigate', target: 'https://evil.example.com' },
      { action: 'fill', selector: 'input', value: '<script>alert(1)</script>' },
    ],
  };

  const res = validatePlan(malicious);
  assert.equal(res.valid, false);
  assert.ok(res.errors.length >= 2);
});

test('Deterministic planner generates valid RBAC plan without AI key', () => {
  const res = buildDeterministicPlan('Verify that an Enseignant cannot access /scolarite/imports/nouveau');
  assert.equal(res.status, 'READY');
  assert.equal(res.plan.role, 'ENSEIGNANT');
  assert.equal(validatePlan(res.plan).valid, true);
});

test('Deterministic planner requests clarification on ambiguous input', () => {
  const res = buildDeterministicPlan('ok');
  assert.equal(res.status, 'NEEDS_CLARIFICATION');
  assert.ok(res.questions.length > 0);
});

test('AppMap reflects verified role permissions', () => {
  assert.equal(isRoleAllowedOnPath('SCOLARITE', '/scolarite'), true);
  assert.equal(isRoleAllowedOnPath('ETUDIANT', '/scolarite'), false);
  assert.equal(isRoleAllowedOnPath('ENSEIGNANT', '/scolarite/etudiants'), true);
  assert.ok(APP_ROUTES.length >= 14);
});
