import { APP_ROUTES, ROLE_HOMES } from '../config/appMap.js';
import { config } from '../config/env.js';
import { ALLOWED_ACTIONS, ALLOWED_ROLES } from '../validator/planSchema.js';

/**
 * Optional Gemini REST planner. Uses native fetch (zero extra SDK dependencies).
 * Returns null or throws on failure so planner.js can fall back deterministically.
 */
export async function generatePlanWithGemini(objective) {
  if (config.aiProvider !== 'gemini' || !config.geminiApiKey) {
    return null;
  }

  const systemPrompt = [
    'You are the ENIAD AI QA Test Planner.',
    'Convert the user testing objective into a single JSON object matching this exact schema:',
    '{ "name": string, "description": string, "module": string, "role": enum, "authentication": boolean, "dataMode": "mock", "steps": Array<Step> }',
    `Allowed roles: ${ALLOWED_ROLES.join(', ')}.`,
    `Role home routes: ${JSON.stringify(ROLE_HOMES)}.`,
    `Allowed actions: ${ALLOWED_ACTIONS.join(', ')}.`,
    `Approved application routes: ${JSON.stringify(APP_ROUTES.map((r) => ({ path: r.path, module: r.module, roles: r.roles, heading: r.expectedHeading })))}.`,
    'Rules: Output ONLY valid JSON. Never output JavaScript, shell commands, or URLs outside localhost:4200 and localhost:8180.',
    'Use simple Playwright selectors like h1, [role="alert"], input[type="search"], text=..., or button:has-text("...").',
  ].join('\n');

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemPrompt}\n\nObjective: ${objective}` }],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API returned HTTP ${response.status}`);
  }

  const payload = await response.json();
  const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText) {
    throw new Error('Gemini API returned empty content');
  }

  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleaned);
}
