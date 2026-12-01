// Rôles & permissions
// super_admin : tous les droits sur toute l'application, tous les sites.
// admin       : tous les droits sur SON site (chef de centre / superviseur).
// standard    : uniquement ce que le super admin ou l'admin lui accorde, sur son site.

export const ROLES = {
  super_admin: { label: 'Super Administrateur', desc: 'Directeur Général, administrateur de l\'application', tone: 'danger', icon: 'fa-crown' },
  admin: { label: 'Administrateur', desc: 'Chef de centre, superviseur de site', tone: 'primary', icon: 'fa-user-shield' },
  standard: { label: 'Standard', desc: 'Personnel administratif', tone: 'success', icon: 'fa-user' },
};

export const ACTIONS = { r: 'Voir', c: 'Créer', u: 'Modifier', d: 'Supprimer' };

export const MODULES = [
  { key: 'dashboard', label: 'Tableau de bord', group: 'Général', actions: 'r' },
  { key: 'inscriptions', label: 'Inscriptions & étudiants', group: 'Inscription', actions: 'rcud' },
  { key: 'filieres', label: 'Secteurs & filières', group: 'Scolarité', actions: 'rcud' },
  { key: 'cours', label: 'Cours (catalogue des modules)', group: 'Scolarité', actions: 'rcud' },
  { key: 'formateurs', label: 'Formateurs', group: 'Scolarité', actions: 'rcud' },
  { key: 'emploi_temps', label: 'Emploi du temps', group: 'Scolarité', actions: 'rcud' },
  { key: 'emargement', label: 'Suivi des cours (cahier d\'émargement)', group: 'Scolarité', actions: 'rcud' },
  { key: 'pointage', label: 'Pointage des formateurs', group: 'Scolarité · Finances', actions: 'rcud' },
  { key: 'evaluations', label: 'Devoirs, examens & exposés', group: 'Scolarité', actions: 'rcud' },
  { key: 'encaissements', label: 'Encaissements', group: 'Finances', actions: 'rcud' },
  { key: 'decaissements', label: 'Décaissements', group: 'Finances', actions: 'rcud' },
  { key: 'solde', label: 'Solde & trésorerie', group: 'Finances', actions: 'r' },
  { key: 'rapports', label: 'Rapports financiers (caisse)', group: 'Finances', actions: 'rcud' },
  { key: 'fonds_dg', label: 'Fonds spécial DG (transferts)', group: 'Finances', actions: 'rcud' },
  { key: 'clotures', label: 'Clôture de caisse journalière', group: 'Finances', actions: 'rcu' },
  { key: 'budgets', label: 'Budgets mensuels', group: 'Finances', actions: 'r' },
  { key: 'diplomes', label: 'Diplômes', group: 'Diplômes', actions: 'rcud' },
  { key: 'utilisateurs', label: 'Utilisateurs', group: 'Utilisateurs', actions: 'rcud' },
  { key: 'parametres', label: 'Paramètres', group: 'Paramètres', actions: 'ru' },
];

// Éléments réservés au super administrateur (référentiel commun à tous les sites)
const SUPER_ONLY = {
  filieres: 'cud',     // catalogue & tarifs communs
  parametres: 'u',     // paramètres globaux, sites, sessions
};

let current = null;
export function setCurrentUser(p) { current = p; }
export function me() { return current; }
export const isSuper = (u = current) => u?.role === 'super_admin';
export const isAdmin = (u = current) => u?.role === 'admin';

export function can(module, action = 'r', u = current) {
  if (!u || u.actif === false) return false;
  if (u.role === 'super_admin') return true;
  const mod = MODULES.find(m => m.key === module);
  if (!mod || !mod.actions.includes(action)) return false;
  if (SUPER_ONLY[module]?.includes(action)) return false;
  if (u.role === 'admin') return true;
  const perms = u.permissions || {};
  return (perms[module] || '').includes(action);
}

// Un utilisateur non super-admin est restreint à son site
export const siteScope = (u = current) => (u && u.role !== 'super_admin' ? u.site_id : null);

// Peut-on gérer ce compte utilisateur ?
export function canManageUser(target, u = current) {
  if (!u) return false;
  if (u.role === 'super_admin') return true;
  if (!can('utilisateurs', 'u', u)) return false;
  if (target.role === 'super_admin') return false;
  if (u.role === 'standard' && target.role !== 'standard') return false;
  return target.site_id === u.site_id;
}

// Rôles qu'un utilisateur peut attribuer
export function assignableRoles(u = current) {
  if (u?.role === 'super_admin') return ['super_admin', 'admin', 'standard'];
  if (u?.role === 'admin') return ['standard'];
  return ['standard'];
}

export const DEFAULT_STANDARD_PERMS = { dashboard: 'r', inscriptions: 'rc', filieres: 'r', cours: 'r', formateurs: 'r', emploi_temps: 'r', emargement: 'rc', evaluations: 'r', encaissements: 'rc' };
