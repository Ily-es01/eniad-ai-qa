/**
 * Structured discovery map of ENIAD Gestion (discovered read-only from gestion-eniad).
 * Used by the AI Planner, Plan Validator, and QA Dashboard.
 */

export const ROLES = ['SCOLARITE', 'DIRECTION', 'COORDONNATEUR', 'ENSEIGNANT', 'ETUDIANT'];

export const ROLE_HOMES = {
  SCOLARITE: '/scolarite',
  DIRECTION: '/scolarite',
  COORDONNATEUR: '/scolarite/redoublants',
  ENSEIGNANT: '/enseignant/reclamations',
  ETUDIANT: '/etudiant/notes',
};

export const PERSONNEL_ROLES = ['SCOLARITE', 'DIRECTION', 'COORDONNATEUR', 'ENSEIGNANT'];

export const APP_ROUTES = [
  {
    path: '/scolarite',
    module: 'DashBoard',
    title: 'Tableau de bord',
    roles: ['SCOLARITE', 'DIRECTION'],
    status: 'implemented',
    dataMode: 'mock',
    expectedHeading: 'Semestre S2',
    interactions: ['View KPIs', 'View workflow steps', 'View distribution chart', 'View element table'],
  },
  {
    path: '/scolarite/imports/nouveau',
    module: 'PvImport',
    title: 'Import des notes',
    roles: ['SCOLARITE'],
    status: 'implemented',
    dataMode: 'mock-simulated',
    expectedHeading: 'Import des notes',
    interactions: ['Upload .txt PV file', 'Validate file extension/size', 'Inspect anomalies', 'Confirm import (disabled on blocking error)'],
  },
  {
    path: '/scolarite/deliberations',
    module: 'DeliberationPV',
    title: 'Délibérations et PV',
    roles: ['SCOLARITE', 'DIRECTION'],
    status: 'implemented',
    dataMode: 'mock-in-memory',
    expectedHeading: 'Délibérations et PV',
    interactions: ['Switch Délibérations / PV tabs', 'Filter by decision', 'Open student result modal', 'Select PV'],
  },
  {
    path: '/scolarite/reclamations',
    module: 'Reclamations',
    title: 'Réclamations',
    roles: ['SCOLARITE', 'DIRECTION'],
    status: 'implemented',
    dataMode: 'mock-in-memory',
    expectedHeading: 'Réclamations',
    interactions: ['Filter by status', 'Select complaint', 'Submit accept/reject decision'],
  },
  {
    path: '/scolarite/etudiants',
    module: 'EtudiantsInscriptions',
    title: 'Étudiants et inscriptions',
    roles: PERSONNEL_ROLES,
    status: 'implemented',
    dataMode: 'mock-in-memory',
    expectedHeading: 'Étudiants et inscriptions',
    interactions: ['Switch Étudiants / Inscriptions / Historique tabs', 'Search students', 'Filter by filière/niveau/statut', 'Open create/edit modal'],
  },
  {
    path: '/statistiques',
    module: 'Statistiques',
    title: 'Statistiques',
    roles: PERSONNEL_ROLES,
    status: 'implemented',
    dataMode: 'mock-local-calc',
    expectedHeading: 'Statistiques',
    interactions: ['Select PV', 'Select element', 'Inspect KPIs, distribution, diagnostic, and tables'],
  },
  {
    path: '/scolarite/archives',
    module: 'Archives',
    title: 'Archives',
    roles: PERSONNEL_ROLES,
    status: 'implemented',
    dataMode: 'mock-empty',
    expectedHeading: 'Archives',
    interactions: ['View read-only closed-year archive empty state in mock mode'],
  },
  {
    path: '/scolarite/redoublants',
    module: 'Redoublants',
    title: 'Redoublants',
    roles: ['COORDONNATEUR'],
    status: 'placeholder',
    dataMode: 'none',
    expectedHeading: 'Connexion',
    interactions: [],
  },
  {
    path: '/enseignant/reclamations',
    module: 'Reclamations',
    title: 'Réclamations',
    roles: ['ENSEIGNANT'],
    status: 'implemented',
    dataMode: 'mock-in-memory',
    expectedHeading: 'Réclamations',
    interactions: ['Filter by status', 'Select complaint', 'Submit decision'],
  },
  {
    path: '/enseignant/notes',
    module: 'EnseignantNotes',
    title: 'Saisie des notes',
    roles: ['ENSEIGNANT'],
    status: 'placeholder',
    dataMode: 'none',
    expectedHeading: 'Connexion',
    interactions: [],
  },
  {
    path: '/etudiant/notes',
    module: 'MyGrades',
    title: 'Mes notes',
    roles: ['ETUDIANT'],
    status: 'partial',
    dataMode: 'mock-stubbed-submit',
    expectedHeading: 'Mes notes',
    interactions: ['View grades table', 'Select element', 'Note: claim submission handler is currently stubbed'],
  },
  {
    path: '/etudiant/voeux',
    module: 'MyComplaints',
    title: 'Mes réclamations',
    roles: ['ETUDIANT'],
    status: 'implemented',
    dataMode: 'mock',
    expectedHeading: 'Mes réclamations',
    interactions: ['View student complaints', 'Filter complaints', 'Inspect complaint details'],
  },
  {
    path: '/etudiant/documents',
    module: 'TranscriptsAndCertificates',
    title: 'Relevés et attestations',
    roles: ['ETUDIANT'],
    status: 'implemented',
    dataMode: 'mock',
    expectedHeading: 'Relevés et attestations',
    interactions: ['View transcripts/certificates', 'Inspect document metadata'],
  },
  {
    path: '/etudiant/parcours',
    module: 'AcademicPath',
    title: 'Mon parcours et filière',
    roles: ['ETUDIANT'],
    status: 'implemented',
    dataMode: 'mock',
    expectedHeading: 'Mon parcours',
    interactions: ['View academic track, modules, and orientation choices'],
  },
];

export const APPROVED_PATHS = APP_ROUTES.map((r) => r.path);

export function isRoleAllowedOnPath(role, routePath) {
  const entry = APP_ROUTES.find((r) => r.path === routePath);
  if (!entry) return false;
  return entry.roles.includes(role);
}
