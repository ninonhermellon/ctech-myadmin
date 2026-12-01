// Couche d'accès aux données : Supabase (production) ou localStorage (démo / hors-ligne)
import { ENV } from '../config.js';
import { buildSeed } from './seed.js';
import { uid } from '../utils.js';
import { setCurrentUser, siteScope } from '../auth.js';

export const TABLES = ['settings', 'sites', 'secteurs', 'filieres', 'sessions', 'profiles', 'students', 'payments', 'expenses', 'evaluations', 'grades', 'schedules', 'diplomas', 'activity', 'jours_feries'];
// Tables cloisonnées par site
const SCOPED = new Set(['students', 'payments', 'expenses', 'evaluations', 'grades', 'schedules', 'diplomas', 'activity']);

const LS_DB = 'ctech.db.v4';
const LS_SESSION = 'ctech.session.v1';
const listeners = new Set();
const cache = new Map();

/* ------------------------- Backend local ------------------------- */
class LocalBackend {
  constructor() {
    this.mode = 'demo';
    try { this.db = JSON.parse(localStorage.getItem(LS_DB)); } catch { this.db = null; }
    if (!this.db || !this.db.sites) { this.db = buildSeed(); this.persist(); }
    for (const t of TABLES) this.db[t] ||= [];
  }
  persist() {
    try { localStorage.setItem(LS_DB, JSON.stringify(this.db)); }
    catch (e) { console.warn('Stockage local plein', e); throw new Error('Stockage local saturé : supprimez des photos ou connectez Supabase.'); }
  }
  reset() { this.db = buildSeed(); this.persist(); }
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
    Object.assign(r, patch, { updated_at: new Date().toISOString() }); this.persist(); return structuredClone(r);
  }
  async remove(table, id) {
    this.db[table] = this.db[table].filter(x => x.id !== id); this.persist();
  }
  async removeWhere(table, field, value) {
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

/* ------------------------- Backend Supabase ------------------------- */
class SupabaseBackend {
  constructor(client) { this.mode = 'supabase'; this.sb = client; }
  async session() {
    const { data } = await this.sb.auth.getSession();
    if (!data.session) return null;
    const { data: p, error } = await this.sb.from('profiles').select('*').eq('id', data.session.user.id).maybeSingle();
    if (error || !p || p.actif === false) return null;
    return p;
  }
  async signIn(email, password) {
    const { error } = await this.sb.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message === 'Invalid login credentials' ? 'Email ou mot de passe incorrect.' : error.message);
    const p = await this.session();
    if (!p) { await this.sb.auth.signOut(); throw new Error('Profil introuvable ou désactivé. Contactez votre administrateur.'); }
    return p;
  }
  async signOut() { await this.sb.auth.signOut(); }
  async list(table) {
    // Pagination (Supabase limite à 1000 lignes par requête)
    const out = []; const size = 1000;
    for (let from = 0; ; from += size) {
      const { data, error } = await this.sb.from(table).select('*').range(from, from + size - 1);
      if (error) throw new Error(error.message);
      out.push(...data);
      if (data.length < size) break;
    }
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
  subscribe(onChange) {
    this.sb.channel('ctech-db').on('postgres_changes', { event: '*', schema: 'public' }, payload => onChange(payload.table)).subscribe();
  }
}

/* ------------------------- Store public ------------------------- */
let backend = null;
export const store = {
  user: null,
  get mode() { return backend?.mode; },

  async init() {
    if (ENV.SUPABASE_URL && ENV.SUPABASE_ANON_KEY && localStorage.getItem('ctech.forceDemo') !== '1') {
      try {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.117.3/+esm');
        const client = createClient(ENV.SUPABASE_URL, ENV.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
        backend = new SupabaseBackend(client);
        backend.subscribe(table => { cache.delete(table); emit(table); });
      } catch (e) {
        console.error('Supabase indisponible', e);
        const err = new Error('Impossible de joindre le serveur Supabase. Vérifiez votre connexion Internet.');
        err.code = 'SUPABASE_UNREACHABLE';
        throw err;
      }
    } else {
      backend = new LocalBackend();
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
    return this.user;
  },
  async signOut() { await backend.signOut(); this.user = null; setCurrentUser(null); cache.clear(); },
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
    return rows;
  },
  async many(...tables) { return Promise.all(tables.map(t => this.all(t))); },

  async insert(table, row, logLabel) {
    const r = await backend.insert(table, row); cache.delete(table); emit(table);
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

  resetDemo() { if (backend instanceof LocalBackend) { backend.reset(); cache.clear(); localStorage.removeItem(LS_SESSION); } },
  exportDemo() { return backend instanceof LocalBackend ? backend.db : null; },
  invalidate(table) { table ? cache.delete(table) : cache.clear(); },
  on(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};

function emit(table) { listeners.forEach(fn => { try { fn(table); } catch (e) { console.error(e); } }); }
