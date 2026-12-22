import { config } from '../config/env.js';
import { validatePlan } from '../validator/validatePlan.js';
import { buildDeterministicPlan } from './deterministicPlanner.js';
import { generatePlanWithGemini } from './geminiPlanner.js';

export async function planFromObjective(objective) {
  const aiEnabled = config.aiProvider === 'gemini' && Boolean(config.geminiApiKey);

  if (aiEnabled) {
    try {
      const candidate = await generatePlanWithGemini(objective);
      if (candidate) {
        const validation = validatePlan(candidate);
        if (validation.valid) {
          return {
            status: 'READY',
            source: 'gemini',
            validation,
            plan: validation.plan,
          };
        }
      }
    } catch (err) {
      // Fall through cleanly to deterministic planner without failing the user
      const fallback = buildDeterministicPlan(objective);
      return {
        ...fallback,
        aiFallbackReason: err?.message || 'AI planner unavailable, used deterministic fallback',
        validation: fallback.plan ? validatePlan(fallback.plan) : null,
      };
    }
  }

  const deterministic = buildDeterministicPlan(objective);
  return {
    ...deterministic,
    validation: deterministic.plan ? validatePlan(deterministic.plan) : null,
  };
}
