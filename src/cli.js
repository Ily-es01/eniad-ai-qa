import { planFromObjective } from './planner/planner.js';
import { executePlan } from './runner/orchestrator.js';

const [, , command, ...args] = process.argv;
const objective = args.join(' ').trim();

if (!command || !objective) {
  console.log('Usage:');
  console.log('  npm run qa:plan -- "Verify that an Etudiant can consult their grades"');
  console.log('  npm run qa:run  -- "Verify that an Enseignant cannot access the Scolarite dashboard"');
  process.exit(1);
}

if (command === 'plan') {
  const result = await planFromObjective(objective);
  console.log(JSON.stringify(result, null, 2));
} else if (command === 'run') {
  const planned = await planFromObjective(objective);
  if (planned.status !== 'READY' || !planned.plan) {
    console.error('Plan requires clarification:', planned.questions || planned.validation?.errors);
    process.exit(2);
  }
  const runResult = await executePlan(planned.plan);
  console.log(JSON.stringify({
    runId: runResult.runId,
    status: runResult.status,
    failureCategory: runResult.failureCategory,
    failureReason: runResult.failureReason,
    reportUrl: runResult.reportUrl,
  }, null, 2));
} else {
  console.error(`Unknown command: ${command}`);
  process.exit(1);
}
