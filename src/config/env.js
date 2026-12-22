import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const QA_ROOT = path.resolve(__dirname, '..', '..');

function parseOrigin(rawUrl, fallback) {
  const value = (rawUrl || fallback).trim();
  return new URL(value).origin;
}

export const config = {
  baseUrl: (process.env.BASE_URL || 'http://localhost:4200').replace(/\/+$/, ''),
  keycloakUrl: (process.env.KEYCLOAK_URL || 'http://localhost:8180').replace(/\/+$/, ''),
  qaPort: Number(process.env.QA_PORT || 4300),
  aiProvider: (process.env.AI_PROVIDER || 'none').toLowerCase(),
  geminiApiKey: (process.env.GEMINI_API_KEY || process.env.AI_API_KEY || '').trim(),
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  fixturesDir: path.join(QA_ROOT, 'tests', 'fixtures'),
  reportsDir: path.join(QA_ROOT, 'reports'),
};

export const APPROVED_ORIGINS = [
  parseOrigin(config.baseUrl, 'http://localhost:4200'),
  parseOrigin(config.keycloakUrl, 'http://localhost:8180'),
];

export function isApprovedUrl(targetUrl) {
  try {
    const parsed = new URL(targetUrl, config.baseUrl);
    return APPROVED_ORIGINS.includes(parsed.origin);
  } catch {
    return false;
  }
}

export function getCredentialsForRole(role) {
  const key = String(role || '').toUpperCase();
  const map = {
    SCOLARITE: {
      username: process.env.TEST_SCOLARITE_USERNAME || '',
      password: process.env.TEST_SCOLARITE_PASSWORD || '',
    },
    DIRECTION: {
      username: process.env.TEST_DIRECTION_USERNAME || '',
      password: process.env.TEST_DIRECTION_PASSWORD || '',
    },
    COORDONNATEUR: {
      username: process.env.TEST_COORDONNATEUR_USERNAME || '',
      password: process.env.TEST_COORDONNATEUR_PASSWORD || '',
    },
    ENSEIGNANT: {
      username: process.env.TEST_ENSEIGNANT_USERNAME || '',
      password: process.env.TEST_ENSEIGNANT_PASSWORD || '',
    },
    ETUDIANT: {
      username: process.env.TEST_ETUDIANT_USERNAME || '',
      password: process.env.TEST_ETUDIANT_PASSWORD || '',
    },
  };

  const creds = map[key];
  if (!creds || !creds.username || !creds.password) {
    return null;
  }
  return creds;
}
