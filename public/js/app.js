// Point d'entrée : shell de l'application, routeur, navigation
import { store } from './data/store.js';
import { can, isSuper, ROLES, me } from './auth.js';
import { esc, ago, debounce, normalize } from './utils.js';
import { toast, dropdown, avatar, modal, confirmDialog } from './ui.js';
import { userPic, displayName } from './avatars.js';

const PAGES = {
  dashboard: () => import('./pages/dashboard.js'),
  inscriptions: () => import('./pages/inscriptions.js'),
  filieres: () => import('./pages/filieres.js'),
  emploi_temps: () => import('./pages/planning.js'),
  cours: () => import('./pages/cours.js'),
  formateurs: () => import('./pages/formateurs.js'),
  emargement: () => import('./pages/emargement.js'),
  pointage: () => import('./pages/pointage.js'),
  evaluations: () => import('./pages/evaluations.js'),
  encaissements: () => import('./pages/encaissements.js'),
  decaissements: () => import('./pages/decaissements.js'),
  solde: () => import('./pages/solde.js'),
  rapports: () => import('./pages/rapports.js'),
  fonds_dg: () => import('./pages/fondsdg.js'),
  audit: () => import('./pages/audit.js'),
  utilisateurs: () => import('./pages/utilisateurs.js'),
  diplomes: () => import('./pages/diplomes.js'),
  parametres: () => import('./pages/parametres.js'),
  tv: () => import('./pages/tv.js'),
  profil: () => import('./pages/profil.js'),
  login: () => import('./pages/login.js'),
};

// Arborescence du menu (ordre demandé)
const NAV = [
  { section: 'Général' },
  { route: 'dashboard', path: '#/tableau-de-bord', icon: 'fa-table-cells-large', label: 'Tableau de bord', perm: 'dashboard' },
  { route: 'inscriptions', path: '#/inscription', icon: 'fa-user-plus', label: 'Inscription', perm: 'inscriptions' },
  { section: 'Scolarité' },
  { route: 'filieres', path: '#/scolarite/filieres', icon: 'fa-layer-group', label: 'Secteurs & filières', perm: 'filieres' },
  { route: 'cours', path: '#/scolarite/cours', icon: 'fa-book-open', label: 'Cours', perm: 'cours' },
  { route: 'formateurs', path: '#/scolarite/formateurs', icon: 'fa-chalkboard-user', label: 'Formateurs', perm: 'formateurs' },
  { route: 'emploi_temps', path: '#/scolarite/emploi-du-temps', icon: 'fa-calendar-week', label: 'Emploi du temps', perm: 'emploi_temps' },
  { route: 'emargement', path: '#/scolarite/suivi-des-cours', icon: 'fa-book-bookmark', label: 'Suivi des cours', perm: 'emargement' },
  { route: 'pointage', path: '#/scolarite/pointage', icon: 'fa-user-clock', label: 'Pointage formateurs', perm: 'pointage' },
  { route: 'evaluations', path: '#/scolarite/evaluations', icon: 'fa-file-pen', label: 'Devoirs, examens & exposés', perm: 'evaluations' },
  { section: 'Finances' },
  { route: 'encaissements', path: '#/finances/encaissements', icon: 'fa-arrow-down-to-line fa-circle-arrow-down', label: 'Encaissements', perm: 'encaissements' },
  { route: 'decaissements', path: '#/finances/decaissements', icon: 'fa-circle-arrow-up', label: 'Décaissements', perm: 'decaissements' },
  { route: 'solde', path: '#/finances/solde', icon: 'fa-scale-balanced', label: 'Solde', perm: 'solde' },
  { route: 'fonds_dg', path: '#/finances/fonds-dg', icon: 'fa-vault', label: 'Fonds spécial DG', perm: 'fonds_dg' },
  { route: 'rapports', path: '#/finances/rapports', icon: 'fa-file-invoice-dollar', label: 'Rapports', perm: 'rapports' },
  { section: 'Administration' },
  { route: 'utilisateurs', path: '#/utilisateurs', icon: 'fa-users-gear', label: 'Utilisateurs', perm: 'utilisateurs' },
  { route: 'diplomes', path: '#/diplomes', icon: 'fa-graduation-cap', label: 'Diplômes', perm: 'diplomes' },
  { route: 'parametres', path: '#/parametres', icon: 'fa-gear', label: 'Paramètres', perm: 'parametres' },
  { route: 'audit', path: '#/audit', icon: 'fa-user-shield', label: 'Audit', perm: 'audit' },
];

const ROUTES = [
  ['#/tableau-de-bord', 'dashboard'], ['#/inscription', 'inscriptions'], ['#/scolarite/filieres', 'filieres'],
  ['#/scolarite/emploi-du-temps', 'emploi_temps'], ['#/scolarite/cours', 'cours'], ['#/scolarite/formateurs', 'formateurs'], ['#/scolarite/suivi-des-cours', 'emargement'], ['#/scolarite/pointage', 'pointage'], ['#/scolarite/evaluations', 'evaluations'],
  ['#/finances/encaissements', 'encaissements'], ['#/finances/decaissements', 'decaissements'], ['#/finances/solde', 'solde'], ['#/finances/rapports', 'rapports'], ['#/finances/fonds-dg', 'fonds_dg'], ['#/audit', 'audit'],
  ['#/utilisateurs', 'utilisateurs'], ['#/diplomes', 'diplomes'], ['#/parametres', 'parametres'], ['#/tv', 'tv'], ['#/profil', 'profil'], ['#/connexion', 'login'],
];

export const app = {
  site: localStorage.getItem('ctech.site') || '',   // filtre de site global (super admin)
  cleanup: null,
  sites: [],
  /** Filtre une liste selon le site sélectionné */
  bySite(rows) { return this.site ? rows.filter(r => r.site_id === this.site) : rows; },
  siteName(id) { return this.sites.find(s => s.id === id)?.nom || '—'; },
  go(hash) { location.hash = hash; },
  refresh() { route(); },
};
window.ctechApp = app;

function parseHash() {
  const raw = location.hash || '#/tableau-de-bord';
  const [path, qs] = raw.split('?');
  const match = ROUTES.find(([p]) => path === p || path.startsWith(p + '/'));
  const rest = match ? path.slice(match[0].length).split('/').filter(Boolean) : [];
  return { key: match?.[1], params: rest, query: Object.fromEntries(new URLSearchParams(qs || '')) };
}

function firstAllowed() {
  return NAV.find(n => n.route && can(n.perm, 'r'))?.path || '#/parametres';
}

async function route() {
  const root = document.getElementById('root');
  const { key, params, query } = parseHash();
  if (app.cleanup) { try { app.cleanup(); } catch { } app.cleanup = null; }

  if (!store.user) {
    if (key !== 'login') { sessionStorage.setItem('ctech.next', location.hash); location.replace('#/connexion'); return; }
    const mod = await PAGES.login();
    root.innerHTML = '<div id="page"></div>';
    app.cleanup = await mod.render({ el: root.firstElementChild, app }) || null;
    return;
  }
  if (!key || key === 'login') { location.replace(firstAllowed()); return; }
  if (key === 'tv') {
    const mod = await PAGES.tv();
    app.cleanup = await mod.render({ el: root, app, params, query }) || null;
    document.querySelector('.app')?.remove();
    return;
  }
  if (!['parametres', 'profil'].includes(key) && !can(key, 'r')) { toast('Accès non autorisé à ce module', 'error'); location.replace(firstAllowed()); return; }

  if (!document.querySelector('.app')) await renderShell(root);
  highlightNav(key);
  // Zone de page neuve à chaque navigation : les écouteurs de la page précédente disparaissent avec elle
  const oldPage = document.getElementById('page');
  const page = oldPage.cloneNode(false);
  oldPage.replaceWith(page);
  page.innerHTML = '<div class="spinner" role="status" aria-label="Chargement"></div>';
  document.querySelector('.app').classList.remove('drawer-open');
  try {
    const mod = await PAGES[key]();
    const ctx = { el: page, app, params, query };
    app.cleanup = await mod.render(ctx) || null;
    page.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  } catch (e) {
    console.error(e);
    page.innerHTML = `<div class="card"><div class="empty"><i class="fa-solid fa-triangle-exclamation"></i><p>Impossible de charger la page.</p><p class="small">${esc(e.message)}</p><button class="btn btn-primary mt-2" onclick="location.reload()">Réessayer</button></div></div>`;
  }
}

function highlightNav(key) {
  document.querySelectorAll('[data-route]').forEach(a => a.classList.toggle('active', a.dataset.route === key));
  const item = NAV.find(n => n.route === key);
  if (item) document.title = `${item.label} · C-Tech MyAdmin`;
  if (key === 'profil') document.title = 'Profil · C-Tech MyAdmin';
}

async function renderShell(root) {
  const u = store.user;
  app.sites = (await store.all('sites')).sort((a, b) => a.ville.localeCompare(b.ville) || a.nom.localeCompare(b.nom));
  if (!isSuper()) app.site = '';
  if (app.site && !app.sites.some(s => s.id === app.site)) app.site = '';
  const role = ROLES[u.role];
  const mySite = app.sites.find(s => s.id === u.site_id);
  const navHtml = NAV.filter((n, i, arr) => {
    if (n.section) { // n'afficher la section que si au moins un item est visible
      const next = arr.slice(i + 1); const end = next.findIndex(x => x.section);
      return (end === -1 ? next : next.slice(0, end)).some(x => can(x.perm, 'r'));
    }
    return can(n.perm, 'r');
  }).map(n => n.section ? `<div class="nav-section">${n.section}</div>` :
    `<a href="${n.path}" data-route="${n.route}" title="${esc(n.label)}"><i class="fa-solid ${n.icon.split(' ').pop()}"></i><span>${esc(n.label)}</span></a>`).join('');

  const siteSelector = isSuper()
    ? `<select class="select hide-sm" id="site-filter" aria-label="Filtrer par site" style="width:auto;border-radius:999px;min-height:2.5rem;padding-top:.45rem;padding-bottom:.45rem">
        <option value="">Tous les sites (${app.sites.length})</option>
        ${['Brazzaville', 'Pointe-Noire', ...new Set(app.sites.map(s => s.ville))].filter((v, i, a) => a.indexOf(v) === i).map(v => {
          const list = app.sites.filter(s => s.ville === v); if (!list.length) return '';
          return `<optgroup label="${esc(v)}">${list.map(s => `<option value="${s.id}" ${app.site === s.id ? 'selected' : ''}>${esc(s.nom)}</option>`).join('')}</optgroup>`;
        }).join('')}
      </select>`
    : `<span class="badge tone-primary hide-sm"><i class="fa-solid fa-location-dot"></i> ${esc(mySite?.nom || '')} · ${esc(mySite?.ville || '')}</span>`;

  root.innerHTML = `
  <div class="app ${sidebarCollapsed() ? 'collapsed' : ''}">
    <aside class="sidebar" aria-label="Navigation principale">
      <a class="brand" href="#/tableau-de-bord">
        <img src="assets/img/logo.png" alt="Logo C-Tech MyAdmin" width="44" height="44">
        <div class="brand-text"><b>C-Tech <span style="display:inline;font-size:inherit;letter-spacing:0;text-transform:none;color:var(--accent)">MyAdmin</span></b><span>Institut C-Tech</span></div>
      </a>
      <nav class="nav">${navHtml}
        <div class="nav-section">Session</div>
        <a href="#/profil" data-route="profil" title="Profil"><i class="fa-solid fa-circle-user"></i><span>Profil</span></a>
        <a href="#" data-action="logout" title="Déconnexion"><i class="fa-solid fa-right-from-bracket"></i><span>Déconnexion</span></a>
      </nav>
      <div class="sidebar-foot">
        <div class="sidebar-card"><b><i class="fa-solid fa-tv"></i> Mode affichage</b><p>Diffusez les chiffres clés et les photos sur la Smart TV de l'accueil.</p>
          <a class="btn btn-sm" style="background:#fff;color:var(--primary)" href="#/tv">Lancer</a></div>
        ${store.mode === 'dev' ? '<span class="badge tone-warning">Développement local</span>' : ''}
      </div>
    </aside>
    <div class="scrim" data-action="close-drawer"></div>
    <div class="main">
      <header class="topbar">
        <button class="icon-btn" data-action="toggle-sidebar" aria-label="Afficher ou réduire le menu" title="Afficher / réduire le menu" aria-expanded="${!sidebarCollapsed()}"><i class="fa-solid fa-bars"></i></button>
        <div class="search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input class="input" id="global-search" type="search" placeholder="Rechercher un étudiant, un matricule…" autocomplete="off" aria-label="Recherche globale">
        </div>
        <div class="topbar-actions">
          ${siteSelector}
          <button class="icon-btn hide-sm" data-action="tv" title="Mode Smart TV" aria-label="Mode Smart TV"><i class="fa-solid fa-tv"></i></button>
          <button class="icon-btn" data-action="theme" title="Thème clair / sombre" aria-label="Changer de thème"><i class="fa-solid fa-circle-half-stroke"></i></button>
          <button class="icon-btn" data-action="notifs" aria-label="Activité récente"><i class="fa-regular fa-bell"></i><span class="dot hidden" id="notif-dot"></span></button>
          <button class="user-chip" data-action="user" aria-label="Mon compte">
            <span id="chip-avatar">${avatar(displayName(u), userPic(u))}</span>
            <span class="meta"><b id="chip-name">${esc(displayName(u))}</b><span>${esc(u.fonction || role.label)}</span></span>
            <i class="fa-solid fa-chevron-down small muted hide-sm"></i>
          </button>
        </div>
      </header>
      <main class="content" id="page" tabindex="-1"></main>
    </div>
    <nav class="bottom-nav" aria-label="Navigation mobile">
      <a href="#/tableau-de-bord" data-route="dashboard"><i class="fa-solid fa-house"></i>Accueil</a>
      <a href="#/inscription" data-route="inscriptions"><i class="fa-solid fa-users"></i>Étudiants</a>
      <a href="#" class="fab" data-action="quick"><i class="fa-solid fa-plus"></i>Nouveau</a>
      <a href="#/finances/encaissements" data-route="encaissements"><i class="fa-solid fa-wallet"></i>Finances</a>
      <a href="#" data-action="toggle-sidebar"><i class="fa-solid fa-grip"></i>Menu</a>
    </nav>
  </div>`;

  const appEl = root.querySelector('.app');
  root.querySelector('#site-filter')?.addEventListener('change', e => {
    app.site = e.target.value; localStorage.setItem('ctech.site', app.site); route();
  });
  root.addEventListener('click', async e => {
    const a = e.target.closest('[data-action]'); if (!a) return;
    const act = a.dataset.action;
    if (['logout', 'quick', 'toggle-sidebar'].includes(act)) e.preventDefault();
    if (act === 'toggle-sidebar') {
      if (innerWidth < 768) appEl.classList.toggle('drawer-open');
      else setSidebarCollapsed(!appEl.classList.contains('collapsed'));
    }
    if (act === 'close-drawer') appEl.classList.remove('drawer-open');
    if (act === 'theme') toggleTheme();
    if (act === 'tv') location.hash = '#/tv';
    if (act === 'logout') logout();
    if (act === 'user') userMenu(a);
    if (act === 'notifs') notifications(a);
    if (act === 'quick') quickMenu(a);
  });
  // Fermer le tiroir quand on clique sur un lien
  root.querySelector('.sidebar').addEventListener('click', e => { if (e.target.closest('a[href^="#/"]')) appEl.classList.remove('drawer-open'); });
  setupGlobalSearch(root.querySelector('#global-search'));
  checkNotifDot();
}

// Menu latéral : déplié par défaut, réductible sur tous les appareils (préférence mémorisée)
export function sidebarCollapsed() {
  try { return localStorage.getItem('ctech.sidebar') === 'collapsed'; } catch { return false; }
}
export function setSidebarCollapsed(v) {
  try { localStorage.setItem('ctech.sidebar', v ? 'collapsed' : 'expanded'); } catch { }
  document.querySelector('.app')?.classList.toggle('collapsed', v);
  const b = document.querySelector('[data-action=toggle-sidebar]');
  if (b) b.setAttribute('aria-expanded', String(!v));
}

function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  try { localStorage.setItem('ctech.theme', next); } catch { }
}

export async function logout() {
  const ok = await confirmDialog({ title: 'Se déconnecter ?', message: 'Vous devrez saisir à nouveau vos identifiants.', confirmLabel: 'Déconnexion', tone: 'primary', icon: 'fa-right-from-bracket' });
  if (!ok) return;
  await store.signOut();
  document.getElementById('root').innerHTML = '';
  location.hash = '#/connexion';
  toast('Vous êtes déconnecté', 'info');
}

function userMenu(anchor) {
  const u = me(); const role = ROLES[u.role];
  dropdown(anchor, `
    <a href="#/profil" class="flex" style="padding:.6rem .75rem;gap:.7rem">${avatar(displayName(u), userPic(u))}<span><b>${esc(displayName(u))}</b>${u.username ? `<span class="small muted" style="display:block">@${esc(u.username)}</span>` : ''}<span class="small muted" style="display:block">${esc(u.email)}</span></span></a>
    <div style="padding:0 .75rem .5rem"><span class="badge tone-${role.tone}"><i class="fa-solid ${role.icon}"></i> ${role.label}</span></div><hr>
    <a href="#/profil"><i class="fa-solid fa-circle-user"></i> Mon profil</a>
    <a href="#/profil?tab=apparence"><i class="fa-solid fa-image"></i> Photo & avatar</a>
    <a href="#/profil?tab=securite"><i class="fa-solid fa-key"></i> Email & mot de passe</a>
    <a href="#/parametres"><i class="fa-solid fa-gear"></i> Paramètres</a>
    <a href="#/tv"><i class="fa-solid fa-tv"></i> Mode Smart TV</a>
    <button data-m="install" class="${window.__deferredInstall ? '' : 'hidden'}"><i class="fa-solid fa-download"></i> Installer l'application</button>
    <hr><button data-m="logout" style="color:var(--danger)"><i class="fa-solid fa-right-from-bracket"></i> Déconnexion</button>`)
    .addEventListener('click', e => {
      const m = e.target.closest('[data-m]')?.dataset.m;
      if (m === 'logout') logout();
      if (m === 'install') promptInstall();
    });
}

/** Met à jour l'avatar et le nom de l'en-tête après une modification du profil */
export function refreshUserChip() {
  const u = store.user; if (!u) return;
  const a = document.getElementById('chip-avatar'); if (a) a.innerHTML = avatar(displayName(u), userPic(u));
  const n = document.getElementById('chip-name'); if (n) n.textContent = displayName(u);
}

function quickMenu(anchor) {
  const items = [
    can('inscriptions', 'c') && `<a href="#/inscription?nouveau=1"><i class="fa-solid fa-user-plus c-primary"></i> Nouvelle inscription</a>`,
    can('encaissements', 'c') && `<a href="#/finances/encaissements?nouveau=1"><i class="fa-solid fa-circle-arrow-down c-success"></i> Nouvel encaissement</a>`,
    can('decaissements', 'c') && `<a href="#/finances/decaissements?nouveau=1"><i class="fa-solid fa-circle-arrow-up c-danger"></i> Nouveau décaissement</a>`,
    can('evaluations', 'c') && `<a href="#/scolarite/evaluations?nouveau=1"><i class="fa-solid fa-file-pen c-accent"></i> Nouvelle évaluation</a>`,
  ].filter(Boolean).join('');
  dropdown(anchor, items || '<div class="small muted" style="padding:.75rem">Aucune action disponible</div>', { align: 'left' });
}

async function checkNotifDot() {
  try {
    const acts = await store.all('activity');
    const last = Number(localStorage.getItem('ctech.notifSeen') || 0);
    const fresh = acts.some(a => new Date(a.created_at).getTime() > last && a.user_id !== store.user.id);
    document.getElementById('notif-dot')?.classList.toggle('hidden', !fresh);
  } catch { }
}

async function notifications(anchor) {
  let acts = [];
  try { acts = app.bySite(await store.all('activity')).sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 12); } catch { }
  localStorage.setItem('ctech.notifSeen', Date.now()); checkNotifDot();
  const icon = { création: 'fa-circle-plus c-success', modification: 'fa-pen c-primary', suppression: 'fa-trash c-danger', connexion: 'fa-right-to-bracket c-accent' };
  dropdown(anchor, `<div style="padding:.5rem .75rem" class="flex between"><b>Activité récente</b><span class="tiny muted">${acts.length}</span></div><hr>
    ${acts.length ? acts.map(a => `<button class="notif-item"><i class="fa-solid ${icon[a.action] || 'fa-circle-info'}"></i>
      <span><b class="small">${esc(a.user_name || 'Système')}</b> <span class="small">${esc(a.action)} · ${esc(a.label)}</span><small>${ago(a.created_at)}</small></span></button>`).join('')
      : '<div class="small muted" style="padding:.75rem">Aucune activité pour le moment.</div>'}`, { width: '22rem' });
}

function setupGlobalSearch(input) {
  if (!input) return;
  let box;
  const run = debounce(async () => {
    const q = normalize(input.value);
    box?.remove();
    if (q.length < 2 || !can('inscriptions', 'r')) return;
    const students = app.bySite(await store.all('students'));
    const hits = students.filter(s => normalize(`${s.nom} ${s.prenom} ${s.matricule} ${s.telephone}`).includes(q)).slice(0, 8);
    box = dropdown(input, hits.length ? hits.map(s => `<a href="#/inscription/${s.id}">${avatar(s.nom + ' ' + s.prenom, s.photo)}<span><b class="small">${esc(s.nom)} ${esc(s.prenom)}</b><small class="muted" style="display:block">${esc(s.matricule)} · ${esc(app.siteName(s.site_id))}</small></span></a>`).join('')
      : '<div class="small muted" style="padding:.75rem">Aucun résultat</div>', { align: 'left', width: input.offsetWidth + 'px' });
  }, 200);
  input.addEventListener('input', run);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') { const first = box?.querySelector('a'); if (first) { location.hash = first.getAttribute('href'); input.value = ''; box.remove(); } } });
}

/* ---------------- PWA ---------------- */
function promptInstall() {
  const ev = window.__deferredInstall; if (!ev) return;
  ev.prompt(); ev.userChoice.finally(() => { window.__deferredInstall = null; });
}
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); window.__deferredInstall = e;
  if (localStorage.getItem('ctech.installDismissed')) return;
  setTimeout(() => {
    if (!store.user || document.querySelector('.install-card')) return;
    const card = document.createElement('div');
    card.className = 'install-card';
    card.innerHTML = `<button class="icon-btn sm" style="position:absolute;top:.75rem;right:.75rem" data-x aria-label="Fermer"><i class="fa-solid fa-xmark"></i></button>
      <div class="emoji">🎓 📱 🔥</div><h3>Installez C-Tech MyAdmin sur votre appareil</h3>
      <p>Accès rapide depuis l'écran d'accueil, fonctionnement hors-ligne et affichage plein écran — PC, tablette, smartphone ou Smart TV.</p>
      <div class="flex"><button class="btn btn-dark" data-i>Installer</button><button class="btn btn-ghost" data-x>Plus tard</button></div>`;
    document.body.appendChild(card);
    card.addEventListener('click', ev2 => {
      if (ev2.target.closest('[data-i]')) promptInstall();
      if (ev2.target.closest('[data-i],[data-x]')) { card.remove(); localStorage.setItem('ctech.installDismissed', '1'); }
    });
  }, 4000);
});

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW', e)));
}
function onlineStatus() {
  let pill = document.querySelector('.offline-pill');
  if (navigator.onLine) { pill?.remove(); return; }
  if (!pill) { pill = document.createElement('div'); pill.className = 'offline-pill'; pill.innerHTML = '<i class="fa-solid fa-wifi"></i> Hors-ligne'; document.body.appendChild(pill); }
}
addEventListener('online', onlineStatus); addEventListener('offline', onlineStatus);

/* ---------------- Démarrage ---------------- */
store.on(table => { if (table === 'activity') checkNotifDot(); });
window.addEventListener('hashchange', route);
(async () => {
  try { await store.init(); }
  catch (e) {
    console.error(e);
    document.getElementById('root').innerHTML = `<div style="min-height:100dvh;display:grid;place-items:center;padding:1.5rem">
      <div class="card solid" style="max-width:30rem;text-align:center">
        <img src="assets/img/logo.png" alt="" style="width:5rem;height:5rem;border-radius:50%;margin:0 auto 1rem">
        <h2 style="margin-bottom:.5rem">Connexion impossible</h2><p class="muted">${esc(e.message)}</p>
        <div class="flex mt-3" style="justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" onclick="location.reload()"><i class="fa-solid fa-rotate"></i> Réessayer</button>
        </div></div></div>`;
    return;
  }
  onlineStatus();
  route();
})();

export function rerenderShell() { document.querySelector('.app')?.remove(); route(); }
export { modal };
