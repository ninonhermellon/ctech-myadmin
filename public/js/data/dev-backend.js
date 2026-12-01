// Base locale de DÉVELOPPEMENT uniquement (tests hors-ligne).
// Activée seulement si window.CTECH_ENV.DEV_LOCAL = true — jamais en production.
// Elle ne contient aucune donnée fictive : uniquement le référentiel de l'institut
// et un compte administrateur de test défini dans la configuration.
import { uid } from '../utils.js';
import { ENV } from '../config.js';
import { INSTITUT, SITES, SECTEURS, FILIERES } from './catalog.js';

const LS_DB = 'ctech.dev.db';
const LS_SESSION = 'ctech.dev.session';

// Même règle que la base Supabase : opération financière figée 6 h après sa création
function lockCheck(table, row, verb, patch) {
  if (!['payments', 'expenses', 'pointages', 'fonds_dg_transferts'].includes(table)) return;
  if (currentRole === 'super_admin') return;
  if (Date.now() - new Date(row.created_at).getTime() <= 6 * 3600000) return;
  if (table === 'pointages' && patch && Object.keys(patch).every(k => ['statut', 'expense_id', 'date_paiement', 'updated_at'].includes(k))) return;
  throw new Error(`Opération verrouillée : enregistrée il y a plus de 6 heures, elle ne peut plus être ${verb}.`);
}

let currentRole = null, currentUser = null;
const AUDITED = ['payments', 'expenses', 'fonds_dg_transferts', 'students', 'profiles', 'sessions', 'sites', 'settings', 'secteurs', 'filieres', 'schedules', 'evaluations', 'grades', 'diplomas', 'formateurs', 'cours', 'emargements', 'pointages', 'rapports', 'jours_feries'];
export const setDevRole = r => { currentRole = r; };

// Mêmes règles que la base : taux du Fonds DG figé, remboursements (72 h, reste, motif)
function applyInsertRules(db, table, r) {
  if (table === 'payments') { r.taux_dg = Number(db.settings?.[0]?.taux_fonds_dg ?? 10); r.montant_rembourse = 0; }
  if (table === 'expenses' && r.payment_id) {
    const p = db.payments.find(x => x.id === r.payment_id);
    if (!p) throw new Error('Encaissement introuvable.');
    const delai = Number(db.settings?.[0]?.delai_remboursement_h) || 72;
    if (currentRole !== 'super_admin' && Date.now() - new Date(p.created_at).getTime() > delai * 3600000) throw new Error(`Remboursement impossible : l'encaissement ${p.recu_no} a été enregistré il y a plus de ${delai} heures.`);
    const reste = p.montant - (p.montant_rembourse || 0);
    if (r.montant > reste) throw new Error(`Remboursement impossible : le montant dépasse le reste remboursable (${reste} FCFA).`);
    if (!String(r.motif || '').trim()) throw new Error('Le motif du remboursement est obligatoire.');
    r.categorie = 'remboursement'; r.site_id = p.site_id;
    p.montant_rembourse = (p.montant_rembourse || 0) + r.montant;
  }
}

function initialData() {
  const now = new Date().toISOString();
  return {
    settings: [{ id: 'institut', ...INSTITUT, taux_seance: 5000, duree_seance_min: 120, taux_fonds_dg: 10, delai_remboursement_h: 72, created_at: now }],
    sites: SITES.map(s => ({ ...s, created_at: now })),
    secteurs: SECTEURS.map(s => ({ ...s, created_at: now })),
    filieres: FILIERES.map(f => ({ ...f, created_at: now })),
    profiles: [{ id: 'dev-caisse', email: 'caisse@local', password: ENV.DEV_PASSWORD || 'dev', nom_complet: 'Perside CAISSE', prenom: 'Perside', nom: 'CAISSE', fonction: 'Caissière', role: 'admin', site_id: 'site-bzv-och', actif: true, created_at: now },
      { id: 'dev-admin', email: ENV.DEV_EMAIL || 'dev@local', password: ENV.DEV_PASSWORD || 'dev', nom_complet: 'Développeur', prenom: 'Développeur', role: 'super_admin', site_id: null, actif: true, created_at: now }],
  };
}

export class DevBackend {
  constructor(TABLES) {
    this.mode = 'dev';
    try { this.db = JSON.parse(localStorage.getItem(LS_DB)); } catch { this.db = null; }
    if (!this.db || !this.db.sites) { this.db = initialData(); this.persist(); }
    for (const t of TABLES) this.db[t] ||= [];
  }
  persist() {
    try { localStorage.setItem(LS_DB, JSON.stringify(this.db)); }
    catch (e) { console.warn('Stockage local plein', e); throw new Error('Stockage local saturé : supprimez des photos ou connectez Supabase.'); }
  }
  async session() {
    const id = localStorage.getItem(LS_SESSION);
    const p = id ? this.db.profiles.find(x => x.id === id && x.actif !== false) || null : null;
    currentRole = p?.role || null; currentUser = p;
    return p;
  }
  async signIn(email, password) {
    const p = this.db.profiles.find(x => x.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!p || p.password !== password) throw new Error('Email ou mot de passe incorrect.');
    if (p.actif === false) throw new Error('Ce compte est désactivé. Contactez votre administrateur.');
    localStorage.setItem(LS_SESSION, p.id);
    currentRole = p.role; currentUser = p;
    this.audit('auth', 'LOGIN', null, null, p.id, p.site_id);
    return p;
  }
  /** Journal d'audit (équivalent des déclencheurs de la base) */
  audit(table, op, oldRow, newRow, rowId, siteId) {
    if (table !== 'auth' && !AUDITED.includes(table)) return;
    const strip = r => (r ? Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'password')) : null);
    (this.db.audit_log ||= []).push({
      id: (this.db.audit_log.length || 0) + 1, created_at: new Date().toISOString(), table_name: table, operation: op,
      row_id: rowId || newRow?.id || oldRow?.id, site_id: siteId ?? newRow?.site_id ?? oldRow?.site_id ?? null,
      actor_id: currentUser?.id || null, actor_name: currentUser?.nom_complet || 'Système', actor_role: currentUser?.role || null, actor_fonction: currentUser?.fonction || null,
      old_data: strip(oldRow), new_data: strip(newRow), user_agent: navigator.userAgent, ip: '127.0.0.1',
    });
  }
  async signOut() { localStorage.removeItem(LS_SESSION); }
  async list(table) { return structuredClone(this.db[table] || []); }
  async insert(table, row) {
    const r = { id: row.id || uid(), ...row, created_at: new Date().toISOString() };
    applyInsertRules(this.db, table, r);
    this.db[table].push(r); this.audit(table, 'INSERT', null, r); this.persist(); return structuredClone(r);
  }
  async insertMany(table, rows) {
    const out = rows.map(row => ({ id: row.id || uid(), created_at: new Date().toISOString(), ...row }));
    out.forEach(r => applyInsertRules(this.db, table, r));
    this.db[table].push(...out); out.forEach(r => this.audit(table, 'INSERT', null, r)); this.persist(); return structuredClone(out);
  }
  async update(table, id, patch) {
    const r = this.db[table].find(x => x.id === id);
    if (!r) throw new Error('Enregistrement introuvable');
    lockCheck(table, r, 'modifié', patch);
    const before = structuredClone(r);
    Object.assign(r, patch, { updated_at: new Date().toISOString() }); this.audit(table, 'UPDATE', before, r); this.persist(); return structuredClone(r);
  }
  async remove(table, id) {
    const r0 = this.db[table].find(x => x.id === id); if (r0) lockCheck(table, r0, 'supprimé');
    if (r0 && table === 'expenses' && r0.payment_id) { const p = this.db.payments.find(x => x.id === r0.payment_id); if (p) p.montant_rembourse = Math.max(0, (p.montant_rembourse || 0) - r0.montant); }
    this.db[table] = this.db[table].filter(x => x.id !== id); if (r0) this.audit(table, 'DELETE', r0, null); this.persist();
  }
  async removeWhere(table, field, value) {
    const gone = this.db[table].filter(x => x[field] === value);
    gone.forEach(r => lockCheck(table, r, 'supprimé'));
    this.db[table] = this.db[table].filter(x => x[field] !== value); gone.forEach(r => this.audit(table, 'DELETE', r, null)); this.persist();
  }
  async createUser({ password, ...profile }) {
    if (this.db.profiles.some(p => p.email.toLowerCase() === profile.email.toLowerCase())) throw new Error('Un compte existe déjà avec cet email.');
    return this.insert('profiles', { ...profile, password });
  }
  async setPassword(id, password) { return this.update('profiles', id, { password }); }
  async deleteUser(id) { return this.remove('profiles', id); }
  async updateOwnPassword(id, password) { return this.update('profiles', id, { password }); }
  async usernameAvailable(id, username) {
    return !this.db.profiles.some(p => p.id !== id && (p.username || '').toLowerCase() === username.toLowerCase());
  }
  async updateOwnEmail(id, email) {
    if (this.db.profiles.some(p => p.id !== id && p.email.toLowerCase() === email.toLowerCase())) throw new Error('Cet email est déjà utilisé par un autre compte.');
    await this.update('profiles', id, { email });
    return { pending: false };
  }
  async uploadPhoto(_path, dataUrl) { return dataUrl; }
  async auditRange(from, to) {
    return structuredClone((this.db.audit_log || []).filter(a => a.created_at >= new Date(from).toISOString() && a.created_at < new Date(to).toISOString()).reverse());
  }
}

