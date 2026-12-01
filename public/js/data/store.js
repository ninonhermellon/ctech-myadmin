// Couche d'accès aux données : Supabase
import { ENV } from '../config.js';
import { setCurrentUser, siteScope } from '../auth.js';
import { uid } from '../utils.js';

export const TABLES = ['settings', 'sites', 'secteurs', 'filieres', 'sessions', 'profiles', 'students', 'payments', 'expenses', 'evaluations', 'grades', 'schedules', 'diplomas', 'activity', 'jours_feries', 'formateurs', 'cours', 'emargements', 'pointages', 'rapports', 'fonds_dg_transferts',
  'notifications', 'alertes', 'alertes_vues', 'clotures', 'demandes_decaissement', 'budgets', 'relances', 'rapprochements', 'presence_sessions', 'presences'];
// Tables cloisonnées par site
const SCOPED = new Set(['students', 'payments', 'expenses', 'evaluations', 'grades', 'schedules', 'diplomas', 'activity', 'emargements', 'pointages', 'rapports', 'fonds_dg_transferts',
  'clotures', 'demandes_decaissement', 'budgets', 'relances', 'rapprochements', 'presence_sessions', 'presences']);
// Saisies possibles hors connexion (synchronisées au retour du réseau)
const OFFLINE_OK = new Set(['students', 'payments', 'expenses', 'emargements', 'pointages', 'relances', 'presences', 'grades']);
const listeners = new Set();
const cache = new Map();

/* ------------------------- Backend Supabase ------------------------- */
class SupabaseBackend {
  constructor(client) { this.mode = 'supabase'; this.sb = client; }
  async session() {
    const { data } = await this.sb.auth.getSession();
    if (!data.session) return null;
    if (navigator.onLine) {
      try { const { data: aal } = await this.sb.auth.mfa.getAuthenticatorAssuranceLevel(); if (aal?.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') return null; } catch { /* hors-ligne */ }
    }
    const { data: p, error } = await this.sb.from('profiles').select('*').eq('id', data.session.user.id).maybeSingle();
    if (error && isNetwork(error)) { const c = offline.profile(); return c?.id === data.session.user.id ? c : null; }
    if (error || !p || p.actif === false) return null;
    offline.saveProfile(p);
    return p;
  }
  async rpc(fn, args = {}) {
    const { data, error } = await this.sb.rpc(fn, args);
    if (error) throw new Error(error.message); return data;
  }
  get mfa() { return this.sb.auth.mfa; }
  async signIn(email, password) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Email ou mot de passe incorrect.' : error.message);
    // Double authentification : code à 6 chiffres exigé si l'utilisateur l'a activée
    const { data: aal } = await this.sb.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.nextLevel === 'aal2' && aal.currentLevel !== 'aal2') {
      const { data: f } = await this.sb.auth.mfa.listFactors();
      const e = new Error('Code de vérification requis'); e.code = 'MFA_REQUIRED'; e.factorId = f?.totp?.find(x => x.status === 'verified')?.id; throw e;
    }
    const p = await this.session();
    if (!p) { await this.sb.auth.signOut(); throw new Error('Profil introuvable ou désactivé. Contactez votre administrateur.'); }
    return p;
  }
  async signOut() { await this.sb.auth.signOut(); }
  async list(table) {
    // Pagination (Supabase limite à 1000 lignes par requête) ; copie locale pour le mode hors-ligne
    const out = []; const size = 1000;
    try {
      for (let from = 0; ; from += size) {
        const q = this.sb.from(table).select('*').range(from, from + size - 1);
        const { data, error } = await (table === 'notifications' ? q.order('created_at', { ascending: false }) : q);
        if (error) throw error;
        out.push(...data);
        if (data.length < size || table === 'notifications') break;
      }
    } catch (e) {
      if (isNetwork(e)) { const c = await offline.get(table); if (c) return c; }
      throw new Error(e.message || String(e));
    }
    if (table !== 'notifications') offline.put(table, out);
    return out;
  }
  async insert(table, row) {
    const { data, error } = await this.sb.from(table).insert(row).select().single();
    if (error) throw new Error(error.message); return data;
  }
  async insertMany(table, rows) {
    const { data, error } = await this.sb.from(table).insert(rows).select();
    if (error) throw new Error(error.message); return data;
  }
  async update(table, id, patch) {
    const { data, error } = await this.sb.from(table).update({ ...patch, updated_at: new Date().toISOString() }).eq('id', id).select().single();
    if (error) throw new Error(error.message); return data;
  }
  async remove(table, id) {
    const { error } = await this.sb.from(table).delete().eq('id', id);
    if (error) throw new Error(error.message);
  }
  async removeWhere(table, field, value) {
    const { error } = await this.sb.from(table).delete().eq(field, value);
    if (error) throw new Error(error.message);
  }
  async adminUsers(body) {
    const { data, error } = await this.sb.functions.invoke('admin-users', { body });
    if (error) {
      let msg = error.message;
      try { msg = (await error.context.json()).error || msg; } catch { /* ignore */ }
      throw new Error(msg);
    }
    if (data?.error) throw new Error(data.error);
    return data;
  }
  async createUser(payload) { return (await this.adminUsers({ action: 'create', ...payload })).profile; }
  async setPassword(id, password) { return this.adminUsers({ action: 'password', id, password }); }
  async deleteUser(id) { return this.adminUsers({ action: 'delete', id }); }
  async updateOwnPassword(_id, password) {
    const { error } = await this.sb.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }
  async usernameAvailable(_id, username) {
    const { data, error } = await this.sb.rpc('username_available', { u: username });
    if (error) throw new Error(error.message);
    return data === true;
  }
  async updateOwnEmail(_id, email) {
    // Supabase envoie un lien de confirmation ; le profil est synchronisé après validation
    const { error } = await this.sb.auth.updateUser({ email }, { emailRedirectTo: location.origin + location.pathname });
    if (error) throw new Error(/already/i.test(error.message) ? 'Cet email est déjà utilisé par un autre compte.' : error.message);
    return { pending: true };
  }
  async uploadPhoto(path, dataUrl) {
    const blob = await (await fetch(dataUrl)).blob();
    const { error } = await this.sb.storage.from('photos').upload(path, blob, { upsert: true, contentType: 'image/jpeg' });
    if (error) return dataUrl; // repli : on garde l'image encodée
    return this.sb.storage.from('photos').getPublicUrl(path).data.publicUrl + '?v=' + Date.now();
  }
  async auditRange(from, to) {
    const out = []; const size = 1000;
    for (let off = 0; off < 20000; off += size) {
      const { data, error } = await this.sb.from('audit_log').select('*').gte('created_at', from).lt('created_at', to).order('created_at', { ascending: false }).range(off, off + size - 1);
      if (error) throw new Error(error.message);
      out.push(...data); if (data.length < size) break;
    }
    return out;
  }
  async auditLogin() { try { await this.sb.rpc('audit_login'); } catch { /* non bloquant */ } }
  async downloadBackup(id) {
    const { data, error } = await this.sb.from('sauvegardes').select('contenu').eq('id', id).single();
    if (error) throw new Error(error.message); return data.contenu;
  }
  subscribe(onChange) {
    this.sb.channel('ctech-db').on('postgres_changes', { event: '*', schema: 'public' }, payload => onChange(payload.table, payload)).subscribe();
  }
}

/* ------------------------- Store public ------------------------- */
let backend = null;
export const store = {
  user: null,
  get mode() { return backend?.mode; },

  async init() {
    if (ENV.DEV_LOCAL) {
      // Base locale réservée aux tests de développement (jamais activée en production)
      const { DevBackend } = await import('./dev-backend.js');
      backend = new DevBackend(TABLES);
    } else if (ENV.SUPABASE_URL && ENV.SUPABASE_ANON_KEY) {
      try {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.3/+esm');
        const client = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
        backend = new SupabaseBackend(client);
        backend.subscribe((table, payload) => { cache.delete(table); emit(table, payload); });
      } catch (e) {
        console.error('Supabase indisponible', e);
        const err = new Error('Impossible de joindre le serveur Supabase. Vérifiez votre connexion Internet.');
        err.code = 'SUPABASE_UNREACHABLE';
        throw err;
      }
    } else {
      throw new Error('Configuration Supabase manquante (js/env.js).');
    }
    try { this.user = await backend.session(); }
    catch (e) { console.error(e); this.user = null; }
    setCurrentUser(this.user);
    return this.user;
  },

  async signIn(email, password) {
    this.user = await backend.signIn(email, password);
    setCurrentUser(this.user); cache.clear();
    this.log('connexion', 'profiles', this.user.nom_complet).catch(() => {});
    backend.auditLogin?.();
    return this.user;
  },
  async verifyMfa(factorId, code) {
    const { error } = await backend.mfa.challengeAndVerify({ factorId, code: String(code).trim() });
    if (error) throw new Error(/invalid|expired/i.test(error.message) ? 'Code incorrect ou expiré.' : error.message);
    this.user = await backend.session();
    if (!this.user) throw new Error('Profil introuvable ou désactivé.');
    setCurrentUser(this.user); cache.clear();
    backend.auditLogin?.();
    return this.user;
  },
  async signOut() { await backend.signOut(); this.user = null; setCurrentUser(null); cache.clear(); offline.clear(); try { localStorage.removeItem('ctech.profile'); } catch { } },
  async refreshUser() {
    this.user = await backend.session(); setCurrentUser(this.user); return this.user;
  },

  /** Liste d'une table, mise en cache et cloisonnée au site de l'utilisateur */
  async all(table, { force = false } = {}) {
    if (force || !cache.has(table)) cache.set(table, backend.list(table).catch(e => { cache.delete(table); throw e; }));
    let rows = await cache.get(table);
    const scope = siteScope(this.user);
    if (scope && SCOPED.has(table)) rows = rows.filter(r => r.site_id === scope);
    if (scope && table === 'profiles') rows = rows.filter(r => r.site_id === scope || r.id === this.user.id);
    if (scope && table === 'formateurs') rows = rows.filter(r => (r.site_ids || []).includes(scope));
    return rows;
  },
  async many(...tables) { return Promise.all(tables.map(t => this.all(t))); },

  async insert(table, row, logLabel) {
    if (backend.mode === 'supabase' && !navigator.onLine && OFFLINE_OK.has(table)) return this.queueInsert(table, row);
    let r;
    try { r = await backend.insert(table, row); }
    catch (e) { if (backend.mode === 'supabase' && OFFLINE_OK.has(table) && /fetch|network|Failed/i.test(e.message)) return this.queueInsert(table, row); throw e; }
    cache.delete(table); emit(table);
    if (logLabel) this.log('création', table, logLabel, r.site_id).catch(() => {});
    return r;
  },
  async insertMany(table, rows) { const r = await backend.insertMany(table, rows); cache.delete(table); emit(table); return r; },
  async update(table, id, patch, logLabel) {
    const r = await backend.update(table, id, patch); cache.delete(table); emit(table);
    if (logLabel) this.log('modification', table, logLabel, r.site_id).catch(() => {});
    return r;
  },
  async remove(table, id, logLabel, site_id) {
    await backend.remove(table, id); cache.delete(table); emit(table);
    if (logLabel) this.log('suppression', table, logLabel, site_id).catch(() => {});
  },
  async removeWhere(table, field, value) { await backend.removeWhere(table, field, value); cache.delete(table); emit(table); },

  async settings() { return (await this.all('settings')).find(s => s.id === 'institut') || {}; },
  async saveSettings(patch) {
    const cur = (await this.all('settings')).find(s => s.id === 'institut');
    return cur ? this.update('settings', 'institut', patch) : this.insert('settings', { id: 'institut', ...patch });
  },

  async createUser(p) { const r = await backend.createUser(p); cache.delete('profiles'); emit('profiles'); this.log('création', 'profiles', p.nom_complet, p.site_id).catch(() => {}); return r; },
  async setPassword(id, pw) { return backend.setPassword(id, pw); },
  async updateOwnPassword(pw) { return backend.updateOwnPassword(this.user.id, pw); },
  async usernameAvailable(username) { return backend.usernameAvailable(this.user.id, username); },
  async updateOwnEmail(email) { const r = await backend.updateOwnEmail(this.user.id, email); cache.delete('profiles'); await this.refreshUser(); return r; },
  /** Mise à jour de sa propre fiche (champs personnels uniquement) */
  async updateOwnProfile(patch) {
    const allowed = ['prenom', 'nom', 'nom_complet', 'username', 'telephone', 'adresse', 'photo', 'avatar'];
    const clean = Object.fromEntries(Object.entries(patch).filter(([k]) => allowed.includes(k)));
    await backend.update('profiles', this.user.id, clean);
    cache.delete('profiles'); emit('profiles');
    await this.refreshUser();
    return this.user;
  },
  async deleteUser(id) { await backend.deleteUser(id); cache.delete('profiles'); emit('profiles'); },
  async uploadPhoto(path, dataUrl) { return backend.uploadPhoto(path, dataUrl); },

  async log(action, table, label, site_id = null) {
    if (!this.user) return;
    await backend.insert('activity', { action, table_name: table, label: String(label).slice(0, 200), user_id: this.user.id, user_name: this.user.nom_complet, site_id: site_id ?? this.user.site_id ?? null });
    cache.delete('activity');
  },

  /** Journal d'audit (Super Administrateur) sur une période [from, to[ (dates ISO) */
  async auditRange(from, to) { return backend.auditRange(from, to); },
  invalidate(table) { table ? cache.delete(table) : cache.clear(); },
  async rpc(fn, args) { return backend.rpc(fn, args); },
  async downloadBackup(id) { return backend.downloadBackup(id); },
  get mfa() { return backend.mfa; },

  /* ---------- Hors-ligne : file d'attente des saisies ---------- */
  async queueInsert(table, row) {
    const r = { id: row.id || uid(), ...row, created_at: new Date().toISOString(), _pending: true };
    offline.enqueue({ table, row: { ...r, _pending: undefined } });
    const rows = await (cache.get(table) || offline.get(table) || []);
    cache.set(table, Promise.resolve([...(rows || []), r]));
    emit(table); emit('_queue');
    return r;
  },
  pending() { return offline.queue(); },
  /** Envoie les saisies faites hors connexion ; renvoie { ok, errors } */
  async sync() {
    const q = offline.queue(); if (!q.length || !navigator.onLine || backend.mode !== 'supabase') return { ok: 0, errors: [] };
    let ok = 0; const errors = []; const rest = [];
    for (const item of q) {
      try { const { _pending, ...clean } = item.row; delete clean.created_at; await backend.insert(item.table, clean); ok++; cache.delete(item.table); emit(item.table); }
      catch (e) { if (isNetwork(e)) { rest.push(item); } else errors.push({ ...item, error: e.message }); }
    }
    offline.setQueue([...rest, ...offline.queue().slice(q.length)]);
    if (errors.length) offline.addFailed(errors);
    emit('_queue');
    return { ok, errors };
  },
  failed() { return offline.failed(); },
  clearFailed() { offline.setFailed([]); emit('_queue'); },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

function emit(table, payload) { listeners.forEach(fn => { try { fn(table, payload); } catch (e) { console.error(e); } }); }

/* ------------------------- Stockage hors-ligne ------------------------- */
function isNetwork(e) { return !navigator.onLine || /fetch|network|Failed to fetch|NetworkError|Load failed/i.test(e?.message || String(e)); }
const offline = (() => {
  let dbp = null;
  const db = () => (dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open('ctech-offline', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('tables');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  }));
  const tx = async (mode, fn) => { try { const d = await db(); return await new Promise((res, rej) => { const t = d.transaction('tables', mode); const req = fn(t.objectStore('tables')); t.oncomplete = () => res(req?.result); t.onerror = () => rej(t.error); }); } catch { return null; } };
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
  return {
    get: table => tx('readonly', s => s.get(table)),
    put: (table, rows) => tx('readwrite', s => s.put(rows, table)),
    clear: () => tx('readwrite', s => s.clear()),
    profile: () => ls('ctech.profile'), saveProfile: p => ls('ctech.profile', p),
    queue: () => ls('ctech.queue') || [], setQueue: q => ls('ctech.queue', q), enqueue: item => ls('ctech.queue', [...(ls('ctech.queue') || []), item]),
    failed: () => ls('ctech.queue.failed') || [], setFailed: f => ls('ctech.queue.failed', f), addFailed: f => ls('ctech.queue.failed', [...(ls('ctech.queue.failed') || []), ...f]),
  };
})();
