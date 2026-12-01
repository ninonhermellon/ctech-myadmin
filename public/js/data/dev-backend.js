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
  if (!['payments', 'expenses', 'pointages'].includes(table)) return;
  if (Date.now() - new Date(row.created_at).getTime() <= 6 * 3600000) return;
  if (table === 'pointages' && patch && Object.keys(patch).every(k => ['statut', 'expense_id', 'date_paiement', 'updated_at'].includes(k))) return;
  throw new Error(`Opération verrouillée : enregistrée il y a plus de 6 heures, elle ne peut plus être ${verb}.`);
}

function initialData() {
  const now = new Date().toISOString();
  return {
    settings: [{ id: 'institut', ...INSTITUT, taux_seance: 5000, duree_seance_min: 120, created_at: now }],
    sites: SITES.map(s => ({ ...s, created_at: now })),
    secteurs: SECTEURS.map(s => ({ ...s, created_at: now })),
    filieres: FILIERES.map(f => ({ ...f, created_at: now })),
    profiles: [{ id: 'dev-admin', email: ENV.DEV_EMAIL || 'dev@local', password: ENV.DEV_PASSWORD || 'dev', nom_complet: 'Développeur', prenom: 'Développeur', role: 'super_admin', site_id: null, actif: true, created_at: now }],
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
    return id ? this.db.profiles.find(p => p.id === id && p.actif !== false) || null : null;
  }
  async signIn(email, password) {
    const p = this.db.profiles.find(x => x.email.toLowerCase() === String(email).trim().toLowerCase());
    if (!p || p.password !== password) throw new Error('Email ou mot de passe incorrect.');
    if (p.actif === false) throw new Error('Ce compte est désactivé. Contactez votre administrateur.');
    localStorage.setItem(LS_SESSION, p.id);
    return p;
  }
  async signOut() { localStorage.removeItem(LS_SESSION); }
  async list(table) { return structuredClone(this.db[table] || []); }
  async insert(table, row) {
    const r = { id: row.id || uid(), created_at: new Date().toISOString(), ...row };
    this.db[table].push(r); this.persist(); return structuredClone(r);
  }
  async insertMany(table, rows) {
    const out = rows.map(row => ({ id: row.id || uid(), created_at: new Date().toISOString(), ...row }));
    this.db[table].push(...out); this.persist(); return structuredClone(out);
  }
  async update(table, id, patch) {
    const r = this.db[table].find(x => x.id === id);
    if (!r) throw new Error('Enregistrement introuvable');
    lockCheck(table, r, 'modifié', patch);
    Object.assign(r, patch, { updated_at: new Date().toISOString() }); this.persist(); return structuredClone(r);
  }
  async remove(table, id) {
    const r0 = this.db[table].find(x => x.id === id); if (r0) lockCheck(table, r0, 'supprimé');
    this.db[table] = this.db[table].filter(x => x.id !== id); this.persist();
  }
  async removeWhere(table, field, value) {
    this.db[table].filter(x => x[field] === value).forEach(r => lockCheck(table, r, 'supprimé'));
    this.db[table] = this.db[table].filter(x => x[field] !== value); this.persist();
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
}

