import fs from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config/env.js';

const HISTORY_FILE = path.join(config.reportsDir, 'history.json');

export async function readHistory() {
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function appendHistory(runRecord) {
  await fs.mkdir(config.reportsDir, { recursive: true });
  const history = await readHistory();
  const updated = [runRecord, ...history].slice(0, 100);
  await fs.writeFile(HISTORY_FILE, JSON.stringify(updated, null, 2), 'utf8');
  return runRecord;
}

export async function getRunById(runId) {
  const history = await readHistory();
  return history.find((item) => item.runId === runId) || null;
}
