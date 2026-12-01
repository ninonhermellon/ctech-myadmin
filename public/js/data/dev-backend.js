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
function devNotify(db, cible, site, type, niveau, titre, message, lien = null, data = null) {
  for (const p of db.profiles.filter(x => x.actif !== false && (cible === 'all' || (cible === 'supers' && x.role === 'super_admin')
    || (cible === 'site_admins' && (x.role === 'super_admin' || (x.role === 'admin' && x.site_id === site)))
    || (cible === 'site' && (x.role === 'super_admin' || x.site_id === site)) || x.id === cible))) {
    db.notifications.push({ id: uid(), user_id: p.id, type, niveau, titre, message, lien, site_id: site, data, lu_at: null, created_at: new Date().toISOString() });
  }
}

function applyInsertRules(db, table, r) {
  const st = db.settings?.[0] || {};
  if (table === 'expenses' && !r.payment_id && currentRole !== 'super_admin' && st.seuil_validation > 0 && r.montant > st.seuil_validation && r.categorie !== 'salaires')
    throw new Error(`Décaissement de ${r.montant} FCFA supérieur au seuil de ${st.seuil_validation} FCFA : soumettez une demande de validation à la Direction Générale.`);
  if (['payments', 'expenses'].includes(table) && currentRole !== 'super_admin' && (db.clotures || []).some(c => c.site_id === r.site_id && c.date === (r.date_paiement || r.date_depense) && c.statut === 'validee'))
    throw new Error('La caisse de ce jour est clôturée et validée : aucune opération ne peut plus y être enregistrée.');
  if (table === 'students' && !r.code_acces) r.code_acces = String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
  if (table === 'alertes') { r.created_by = currentUser?.id; r.created_by_nom = currentUser?.nom_complet; r.annulee = r.annulee || false;
    for (const p of db.profiles.filter(x => x.actif !== false && (!r.site_ids || x.role === 'super_admin' || r.site_ids.includes(x.site_id))))
      devNotify(db, p.id, null, 'reunion', 'attention', `${r.type === 'reunion' ? 'Réunion' : 'Alerte'} : ${r.titre}`, `${r.message || ''} — ${new Date(r.date_reunion).toLocaleString('fr-FR')}${r.lieu ? ' · ' + r.lieu : ''}`, '#/alertes', { alerte_id: r.id }); }
  if (table === 'demandes_decaissement') { r.statut = 'en_attente'; r.demande_par = currentUser?.id; r.demande_par_nom = `${currentUser?.fonction ? currentUser.fonction + ' ' : ''}${currentUser?.nom_complet}`;
    devNotify(db, 'supers', r.site_id, 'validation', 'urgent', `Décaissement à valider : ${r.montant} FCFA`, `${r.demande_par_nom} demande ${r.montant} FCFA pour « ${r.libelle} ».`, '#/finances/decaissements?onglet=validation'); }
  if (table === 'clotures') { r.statut = 'soumise'; r.ecart = r.especes_comptees - r.especes_attendues;
    devNotify(db, 'site_admins', r.site_id, 'cloture', r.ecart ? 'urgent' : 'info', `Clôture de caisse du ${r.date} à valider`, `${currentUser?.nom_complet} a clôturé la caisse : ${r.especes_comptees} FCFA comptés${r.ecart ? ', écart de ' + r.ecart + ' FCFA' : ', sans écart'}.`, '#/finances/clotures'); }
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
    settings: [{ id: 'institut', ...INSTITUT, taux_seance: 5000, duree_seance_min: 120, taux_fonds_dg: 10, delai_remboursement_h: 72, frais_polo: 5000, seuil_validation: 100000, seuil_alerte: 50000, created_at: now }],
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
  async list(table) {
    let rows = this.db[table] || [];
    if (table === 'notifications') rows = rows.filter(n => n.user_id === currentUser?.id).sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (table === 'alertes' && currentRole !== 'super_admin') rows = rows.filter(a => !a.site_ids || a.site_ids.includes(currentUser?.site_id));
    if (table === 'alertes_vues' && currentRole !== 'super_admin') rows = rows.filter(a => a.user_id === currentUser?.id);
    return structuredClone(rows);
  }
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
    if (table === 'clotures' && patch.statut && patch.statut !== r.statut && ['validee', 'rejetee'].includes(patch.statut)) {
      if (!['super_admin', 'admin'].includes(currentRole)) throw new Error('Seul le chef de centre ou la Direction Générale peut valider une clôture.');
      patch = { ...patch, valide_par: currentUser?.nom_complet, valide_at: new Date().toISOString() };
      devNotify(this.db, 'site', r.site_id, 'cloture', patch.statut === 'validee' ? 'succes' : 'attention', `Clôture du ${r.date} ${patch.statut === 'validee' ? 'validée' : 'rejetée'}`, `${currentUser?.nom_complet} a ${patch.statut === 'validee' ? 'validé' : 'rejeté'} la clôture.`, '#/finances/clotures');
    }
    if (table === 'clotures' && r.statut === 'validee' && currentRole !== 'super_admin') throw new Error('Cette clôture est validée : seule la Direction Générale peut la modifier.');
    if (table === 'clotures' && ('especes_comptees' in patch || 'especes_attendues' in patch)) patch = { ...patch, ecart: (patch.especes_comptees ?? r.especes_comptees) - (patch.especes_attendues ?? r.especes_attendues) };
    if (table === 'demandes_decaissement' && patch.statut && patch.statut !== r.statut && ['approuvee', 'rejetee'].includes(patch.statut)) {
      if (currentRole !== 'super_admin') throw new Error('Seule la Direction Générale peut statuer sur une demande.');
      patch = { ...patch, decide_par_nom: currentUser?.nom_complet, decide_at: new Date().toISOString() };
      if (r.demande_par) devNotify(this.db, r.demande_par, r.site_id, 'validation', patch.statut === 'approuvee' ? 'succes' : 'attention', `Demande ${r.numero || ''} ${patch.statut === 'approuvee' ? 'approuvée' : 'rejetée'}`, `« ${r.libelle} » — ${r.montant} FCFA.`, '#/finances/decaissements?onglet=validation');
    }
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
  get mfa() { return null; }
  /** Fonctions serveur émulées (mêmes réponses que la base Supabase) */
  async rpc(fn, a = {}) {
    const db = this.db; const save = () => this.persist();
    const st = m => db.students.find(x => x.matricule === String(m || '').trim().toUpperCase());
    switch (fn) {
      case 'audit_login': return null;
      case 'alerte_vue': { db.alertes_vues ||= []; const v = db.alertes_vues.find(x => x.alerte_id === a.p_id && x.user_id === currentUser?.id);
        if (v) { v.vues++; v.derniere_vue = new Date().toISOString(); v.confirme ||= !!a.p_confirme; } else db.alertes_vues.push({ alerte_id: a.p_id, user_id: currentUser?.id, vues: 1, premiere_vue: new Date().toISOString(), derniere_vue: new Date().toISOString(), confirme: !!a.p_confirme });
        save(); return null; }
      case 'envoyer_notification': devNotify(db, a.p_cible, a.p_site, 'info', a.p_niveau || 'info', a.p_titre, a.p_message, null, { par: currentUser?.nom_complet }); save(); return 1;
      case 'verifier_recu': { const p = db.payments.find(x => x.recu_no === String(a.p_recu).toUpperCase() && x.id.replace(/-/g, '').slice(0, 8).toUpperCase() === String(a.p_code).toUpperCase());
        if (!p) return { valide: false }; const s2 = db.students.find(x => x.id === p.student_id); const si = db.sites.find(x => x.id === p.site_id);
        return { valide: true, recu_no: p.recu_no, date: p.date_paiement, montant: p.montant, montant_rembourse: p.montant_rembourse || 0, type: p.type, mois_index: p.mois_index, mode: p.mode, site: si?.nom, ville: si?.ville, etudiant: s2 ? `${s2.prenom} ${s2.nom[0]}.` : p.payeur, matricule: s2?.matricule }; }
      case 'portail_etudiant': { const s2 = st(a.p_matricule); if (!s2 || s2.code_acces !== String(a.p_code).trim()) throw new Error('Matricule ou code d\'accès incorrect.');
        const fil = db.filieres.find(f => f.id === s2.filiere_id); const { code_acces, dossier, ...pub } = s2;
        const ps = db.presence_sessions || [];
        return { student: pub, filiere: fil, secteur: db.secteurs.find(x => x.id === fil?.secteur_id), session: db.sessions.find(x => x.id === s2.session_id), site: db.sites.find(x => x.id === s2.site_id), sites: db.sites, settings: db.settings[0],
          payments: db.payments.filter(p => p.student_id === s2.id), grades: db.grades.filter(g => g.student_id === s2.id).map(g => ({ note: g.note, appreciation: g.appreciation, evaluation: db.evaluations.find(e => e.id === g.evaluation_id) })).filter(g => g.evaluation),
          evaluations: db.evaluations.filter(e => e.filiere_id === s2.filiere_id && e.site_id === s2.site_id && e.date >= new Date().toISOString().slice(0, 10)),
          schedules: db.schedules.filter(x => x.site_id === s2.site_id && (x.filiere_id === s2.filiere_id || (x.filiere_ids || []).includes(s2.filiere_id))),
          presences: (db.presences || []).filter(x => x.student_id === s2.id).map(x => ({ date: x.date, module: ps.find(y => y.id === x.presence_session_id)?.module })), diplome: db.diplomas.find(d => d.student_id === s2.id) || null }; }
      case 'presence_info': { const ps = (db.presence_sessions || []).find(x => x.id === a.p_token); if (!ps) return null;
        return { module: ps.module, date: ps.date, site: db.sites.find(x => x.id === ps.site_id)?.nom, ouverte: new Date(ps.expire_at) > new Date(), expire_at: ps.expire_at, filieres: ps.filiere_ids.map(f => db.filieres.find(x => x.id === f)?.nom) }; }
      case 'marquer_presence': { const ps = (db.presence_sessions || []).find(x => x.id === a.p_token); if (!ps) throw new Error('QR code inconnu.');
        if (new Date(ps.expire_at) < new Date()) throw new Error('La prise de présence de cette séance est fermée.');
        const s2 = st(a.p_matricule); if (!s2 || s2.code_acces !== String(a.p_code).trim()) throw new Error('Matricule ou code d\'accès incorrect.');
        if (s2.site_id !== ps.site_id || !ps.filiere_ids.includes(s2.filiere_id)) throw new Error('Vous n\'êtes pas inscrit(e) à cette séance.');
        db.presences ||= []; if (!db.presences.some(x => x.presence_session_id === ps.id && x.student_id === s2.id)) db.presences.push({ id: uid(), presence_session_id: ps.id, student_id: s2.id, site_id: ps.site_id, date: ps.date, mode: 'qr', created_at: new Date().toISOString() });
        save(); return { ok: true, nom: `${s2.prenom} ${s2.nom}`, module: ps.module, heure: new Date().toTimeString().slice(0, 5) }; }
      case 'faire_sauvegarde': { db.sauvegardes ||= []; const { sauvegardes, audit_log, ...rest } = db; const contenu = { app: 'C-Tech MyAdmin', date: new Date().toISOString(), tables: rest };
        const r = { id: uid(), auto: !!a.p_auto, contenu, lignes: Object.values(rest).reduce((n, t) => n + (t?.length || 0), 0), taille: JSON.stringify(rest).length, par: currentUser?.nom_complet, created_at: new Date().toISOString() };
        db.sauvegardes.unshift(r); db.sauvegardes = db.sauvegardes.slice(0, 5); save(); return r.id; }
      case 'liste_sauvegardes': return (db.sauvegardes || []).map(({ contenu, ...x }) => x);
      default: throw new Error('Fonction indisponible en mode développement : ' + fn);
    }
  }
  async auditRange(from, to) {
    return structuredClone((this.db.audit_log || []).filter(a => a.created_at >= new Date(from).toISOString() && a.created_at < new Date(to).toISOString()).reverse());
  }
}

