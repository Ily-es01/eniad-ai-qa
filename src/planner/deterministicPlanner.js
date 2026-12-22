import { ROLE_HOMES } from '../config/appMap.js';

/**
 * Predefined deterministic scenarios + natural-language rule-based planner.
 * Works 100% offline with zero AI API key required.
 */
export const PREDEFINED_SCENARIOS = [
  {
    id: 'SMOKE-001',
    name: 'Frontend loads and redirects to Keycloak',
    description: 'Verify that opening the frontend redirects an unauthenticated user to the Keycloak login form.',
    module: 'authentication',
    role: 'ANONYMOUS',
    authentication: false,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/', description: 'Open application root' },
      { action: 'wait_for_url', target: 'http://localhost:8180', description: 'Wait for Keycloak redirect' },
      { action: 'assert_visible', selector: '#kc-form-login', description: 'Verify Keycloak login form is visible' },
      { action: 'screenshot', name: 'smoke-keycloak-login.png' },
    ],
  },
  {
    id: 'SCO-DASH-001',
    name: 'Scolarité Dashboard loads KPIs and element table',
    description: 'Verify that SCOLARITE can view the dashboard header, workflow steps, KPI cards, and element results table.',
    module: 'DashBoard',
    role: 'SCOLARITE',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite' },
      { action: 'assert_url', target: '/scolarite' },
      { action: 'assert_visible', selector: 'h1', description: 'Dashboard heading visible' },
      { action: 'assert_text', selector: 'h1', expected: 'Semestre S2' },
      { action: 'assert_visible', selector: 'text=Étudiants au PV' },
      { action: 'assert_visible', selector: 'text=Anomalies à traiter' },
      { action: 'assert_visible', selector: 'text=Réussite par élément' },
      { action: 'screenshot', name: 'scolarite-dashboard.png' },
    ],
  },
  {
    id: 'RBAC-ENS-001',
    name: 'Enseignant access restriction on Scolarité PV import',
    description: 'Verify that ENSEIGNANT cannot access /scolarite/imports/nouveau and is redirected to their home route.',
    module: 'access-control',
    role: 'ENSEIGNANT',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite/imports/nouveau' },
      { action: 'assert_url', target: ROLE_HOMES.ENSEIGNANT },
      { action: 'assert_visible', selector: 'h1' },
      { action: 'screenshot', name: 'rbac-enseignant-redirect.png' },
    ],
  },
  {
    id: 'RBAC-ETU-001',
    name: 'Étudiant cannot access Scolarité dashboard',
    description: 'Verify that ETUDIANT navigating to /scolarite is redirected to /etudiant/notes.',
    module: 'access-control',
    role: 'ETUDIANT',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite' },
      { action: 'assert_url', target: ROLE_HOMES.ETUDIANT },
      { action: 'assert_visible', selector: 'h1' },
      { action: 'screenshot', name: 'rbac-etudiant-redirect.png' },
    ],
  },
  {
    id: 'SCO-IMP-001',
    name: 'PV Import rejects invalid file and blocks confirmation on blocking anomaly',
    description: 'Verify that PvImport rejects non-.txt files and disables confirmation when sample-pv.txt triggers a blocking anomaly.',
    module: 'PvImport',
    role: 'SCOLARITE',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite/imports/nouveau' },
      { action: 'assert_text', selector: 'h1', expected: 'Import des notes' },
      { action: 'upload', selector: 'input[type="file"]', fixture: 'invalid-pv.csv' },
      { action: 'assert_visible', selector: '[role="alert"]' },
      { action: 'upload', selector: 'input[type="file"]', fixture: 'sample-pv.txt' },
      { action: 'assert_visible', selector: 'text=Métadonnées détectées' },
      { action: 'assert_visible', selector: 'text=Rapport de contrôle' },
      { action: 'assert_disabled', selector: "button:has-text(\"Confirmer l'import\")" },
      { action: 'screenshot', name: 'pv-import-anomalies.png' },
    ],
  },
  {
    id: 'SCO-DEL-001',
    name: 'Deliberation filtering and student detail modal',
    description: 'Verify that SCOLARITE can filter deliberation results and open a student detail modal.',
    module: 'DeliberationPV',
    role: 'SCOLARITE',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite/deliberations' },
      { action: 'assert_text', selector: 'h1', expected: 'Délibérations et PV' },
      { action: 'assert_visible', selector: 'text=Résultats des étudiants' },
      { action: 'click', selector: 'button:has-text("Consulter") >> nth=0' },
      { action: 'assert_visible', selector: 'dialog[open]' },
      { action: 'screenshot', name: 'deliberation-modal.png' },
    ],
  },
  {
    id: 'SCO-REC-001',
    name: 'Réclamations listing and status filtering',
    description: 'Verify that SCOLARITE can consult complaints and filter by status.',
    module: 'Reclamations',
    role: 'SCOLARITE',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite/reclamations' },
      { action: 'assert_text', selector: 'h1', expected: 'Réclamations' },
      { action: 'assert_visible', selector: 'text=Liste des réclamations' },
      { action: 'screenshot', name: 'reclamations-list.png' },
    ],
  },
  {
    id: 'SCO-ETU-001',
    name: 'Étudiants et inscriptions search and tabs',
    description: 'Verify that SCOLARITE can search students and switch to the Inscriptions tab.',
    module: 'EtudiantsInscriptions',
    role: 'SCOLARITE',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite/etudiants' },
      { action: 'assert_text', selector: 'h1', expected: 'Étudiants et inscriptions' },
      { action: 'fill', selector: 'input[type="search"]', value: 'Chraibi' },
      { action: 'assert_visible', selector: 'text=260103' },
      { action: 'click', selector: 'button[role="tab"]:has-text("Inscriptions")' },
      { action: 'assert_visible', selector: 'text=Dossiers d\'inscription' },
      { action: 'screenshot', name: 'etudiants-inscriptions.png' },
    ],
  },
  {
    id: 'SCO-STA-001',
    name: 'Statistiques element selection and diagnostic',
    description: 'Verify that SCOLARITE can view element statistics, distribution chart, and statistical diagnostic.',
    module: 'Statistiques',
    role: 'SCOLARITE',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/statistiques' },
      { action: 'assert_text', selector: 'h1', expected: 'Statistiques' },
      { action: 'assert_visible', selector: 'text=Diagnostic statistique' },
      { action: 'assert_visible', selector: 'text=Statistiques par élément' },
      { action: 'screenshot', name: 'statistiques-overview.png' },
    ],
  },
  {
    id: 'SCO-ARC-001',
    name: 'Archives displays empty state when no academic year is closed',
    description: 'Verify that /scolarite/archives renders the read-only empty state when all mock data belongs to the open year.',
    module: 'Archives',
    role: 'SCOLARITE',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/scolarite/archives' },
      { action: 'assert_text', selector: 'h1', expected: 'Archives' },
      { action: 'assert_visible', selector: 'text=Aucune archive disponible' },
      { action: 'screenshot', name: 'archives-empty.png' },
    ],
  },
  {
    id: 'ETU-GRADES-001',
    name: 'Étudiant can consult their grades',
    description: 'Verify that ETUDIANT can authenticate and view Mes notes.',
    module: 'MyGrades',
    role: 'ETUDIANT',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/etudiant/notes' },
      { action: 'assert_url', target: '/etudiant/notes' },
      { action: 'assert_visible', selector: 'h1' },
      { action: 'screenshot', name: 'etudiant-grades.png' },
    ],
  },
  {
    id: 'ETU-DOCS-001',
    name: 'Étudiant can consult transcripts and certificates',
    description: 'Verify that ETUDIANT can access /etudiant/documents.',
    module: 'TranscriptsAndCertificates',
    role: 'ETUDIANT',
    authentication: true,
    dataMode: 'mock',
    steps: [
      { action: 'navigate', target: '/etudiant/documents' },
      { action: 'assert_url', target: '/etudiant/documents' },
      { action: 'assert_visible', selector: 'h1' },
      { action: 'screenshot', name: 'etudiant-documents.png' },
    ],
  },
];

function detectRole(text) {
  if (/etudiant|étudiant|student/i.test(text)) return 'ETUDIANT';
  if (/enseignant|teacher|prof/i.test(text)) return 'ENSEIGNANT';
  if (/direction/i.test(text)) return 'DIRECTION';
  if (/coordonnateur|coordinator/i.test(text)) return 'COORDONNATEUR';
  if (/anonyme|anonymous|unauthenticated|login|connexion|redirect/i.test(text)) return 'ANONYMOUS';
  return 'SCOLARITE';
}

/**
 * Deterministic fallback planner translating natural-language objectives into
 * validated JSON test plans without requiring an external LLM.
 */
export function buildDeterministicPlan(objective) {
  const clean = String(objective || '').trim();
  if (clean.length < 5) {
    return {
      status: 'NEEDS_CLARIFICATION',
      source: 'deterministic',
      questions: ['Veuillez préciser le module ou l’action à tester (ex: "Vérifier que l’étudiant peut consulter ses notes").'],
      plan: null,
    };
  }

  const lower = clean.toLowerCase();

  if (/(cannot|ne peut pas|bloqué|blocked|unauthorized|interdit|accès refusé|access)/.test(lower)) {
    const role = detectRole(lower);
    if (role === 'ENSEIGNANT') {
      return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'RBAC-ENS-001'), description: clean } };
    }
    if (role === 'ETUDIANT') {
      return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'RBAC-ETU-001'), description: clean } };
    }
  }

  if (/(login|connexion|keycloak|smoke|démarrage|redirect)/.test(lower) && !/(notes|dashboard|pv|archive|stat|reclam|etudiant)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SMOKE-001'), description: clean } };
  }
  if (/(import|fichier|pv\.txt|anomalie)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SCO-IMP-001'), description: clean } };
  }
  if (/(délibération|deliberation|jury|modal)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SCO-DEL-001'), description: clean } };
  }
  if (/(réclamation|reclamation|complaint|plainte)/.test(lower) && !/(étudiant|etudiant|student)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SCO-REC-001'), description: clean } };
  }
  if (/(inscription|dossier|recherche.*étudiant|search.*student|chraibi)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SCO-ETU-001'), description: clean } };
  }
  if (/(statistique|stats|distribution|diagnostic)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SCO-STA-001'), description: clean } };
  }
  if (/(archive)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SCO-ARC-001'), description: clean } };
  }
  if (/(note|grade)/.test(lower) && /(étudiant|etudiant|student)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'ETU-GRADES-001'), description: clean } };
  }
  if (/(document|attestation|relevé|releve|certificate)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'ETU-DOCS-001'), description: clean } };
  }
  if (/(dashboard|tableau de bord|kpi)/.test(lower)) {
    return { status: 'READY', source: 'deterministic', plan: { ...PREDEFINED_SCENARIOS.find((s) => s.id === 'SCO-DASH-001'), description: clean } };
  }

  return {
    status: 'NEEDS_CLARIFICATION',
    source: 'deterministic',
    questions: [
      'Quel rôle doit exécuter le test ? (SCOLARITE, DIRECTION, COORDONNATEUR, ENSEIGNANT, ETUDIANT)',
      'Quelle page cible souhaitez-vous vérifier ? (Tableau de bord, Import PV, Délibérations, Réclamations, Étudiants, Statistiques, Archives, Mes notes, Documents)',
    ],
    plan: null,
  };
}
