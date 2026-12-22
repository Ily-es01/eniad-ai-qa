import { APPROVED_PATHS } from '../config/appMap.js';
import { isApprovedUrl } from '../config/env.js';
import { testPlanSchema } from './planSchema.js';

const FORBIDDEN_PATTERNS = [
  /javascript:/i,
  /<script/i,
  /\beval\s*\(/i,
  /\bFunction\s*\(/i,
  /\bdocument\.cookie/i,
];

function hasForbiddenContent(value) {
  if (typeof value !== 'string') return false;
  return FORBIDDEN_PATTERNS.some((pattern) => pattern.test(value));
}

function isApprovedRouteTarget(target) {
  if (target.startsWith('/')) {
    const cleanPath = target.split('?')[0];
    return (
      cleanPath === '/' ||
      cleanPath === '/connexion' ||
      APPROVED_PATHS.some((p) => {
        if (p === cleanPath) return true;
        if (p.includes(':id')) {
          const regex = new RegExp(`^${p.replace(':id', '[^/]+')}$`);
          return regex.test(cleanPath);
        }
        return false;
      })
    );
  }
  return isApprovedUrl(target);
}

/**
 * Validates a test plan against the Zod schema, action allowlist,
 * approved routes/origins, and code-injection guards.
 */
export function validatePlan(rawPlan) {
  const parsed = testPlanSchema.safeParse(rawPlan);
  if (!parsed.success) {
    return {
      valid: false,
      plan: null,
      errors: parsed.error.issues.map((i) => `${i.path.join('.') || 'root'}: ${i.message}`),
    };
  }

  const plan = parsed.data;
  const errors = [];

  for (let i = 0; i < plan.steps.length; i += 1) {
    const step = plan.steps[i];
    for (const [key, val] of Object.entries(step)) {
      if (hasForbiddenContent(val)) {
        errors.push(`steps[${i}].${key}: forbidden script/code content detected`);
      }
    }

    if (step.action === 'navigate' && !isApprovedRouteTarget(step.target)) {
      errors.push(`steps[${i}].target: route "${step.target}" is not in the approved application map`);
    }

    if ((step.action === 'wait_for_url' || step.action === 'assert_url') && step.target.startsWith('http') && !isApprovedUrl(step.target)) {
      errors.push(`steps[${i}].target: URL "${step.target}" is outside approved local origins`);
    }
  }

  if (plan.role === 'ANONYMOUS' && plan.authentication) {
    errors.push('authentication cannot be true when role is ANONYMOUS');
  }

  return {
    valid: errors.length === 0,
    plan: errors.length === 0 ? plan : null,
    errors,
  };
}
