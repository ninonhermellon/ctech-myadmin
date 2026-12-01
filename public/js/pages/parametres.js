import { store } from '../data/store.js';
import { can, me, isSuper, isAdmin, ROLES } from '../auth.js';
import { esc, formData, fdate, iso, addMonths } from '../utils.js';
import { toast, formModal, confirmDialog, badge, empty } from '../ui.js';
import { rerenderShell } from '../app.js';
import { ENV } from '../config.js';

export async function render({ el, app, query }) {
  const tabs = [
    ['institut', 'fa-building-columns', 'Institut', isSuper() || can('parametres', 'r')],
    ['sites', 'fa-location-dot', 'Sites', isSuper() || isAdmin() || can('parametres', 'r')],
    ['sessions', 'fa-calendar-days', 'Sessions', isSuper() || can('parametres', 'r')],
    ['apparence', 'fa-palette', 'Apparence', true],
    ['donnees', 'fa-database', 'Données & sauvegarde', isSuper()],
    ['apropos', 'fa-circle-info', 'À propos', true],
  ].filter(t => t[3]);
  let tab = tabs.find(t => t[0] === query.tab)?.[0] || tabs[0][0];

  el.innerHTML = `<div class="page-head"><div><p class="eyebrow">Configuration de l'application</p><h1>Paramètres</h1></div></div>
    <div class="card solid"><div class="tabs">${tabs.map(([k, i, l]) => `<button data-tab="${k}"><i class="fa-solid ${i}"></i> ${l}</button>`).join('')}</div><div id="tab"></div></div>`;
  const box = el.querySelector('#tab');

  async function draw() {
    el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
    box.innerHTML = '<div class="spinner"></div>';
    await ({ institut, sites, sessions, apparence, donnees, apropos })[tab]();
  }
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; draw(); });

  async function institut() {
    const s = await store.settings(); const editable = isSuper();
    box.innerHTML = `<form id="f" class="stack" style="max-width:52rem"><fieldset ${editable ? '' : 'disabled'} style="border:0;padding:0;margin:0" class="stack">
      <div class="flex"><img src="assets/img/logo.png" alt="" style="width:4.5rem;height:4.5rem;border-radius:50%"><div><b>${esc(s.nom || 'Institut C-Tech')}</b><p class="small muted">${esc(s.nom_long || '')}</p></div></div>
      <div class="form-grid">
        <div class="field"><label>Nom court</label><input class="input" name="nom" value="${esc(s.nom || '')}"></div>
        <div class="field"><label>Raison sociale</label><input class="input" name="nom_long" value="${esc(s.nom_long || '')}"></div>
        <div class="field"><label>N° d'agrément</label><input class="input" name="agrement" value="${esc(s.agrement || '')}"></div>
        <div class="field"><label>Email de contact</label><input class="input" type="email" name="email" value="${esc(s.email || '')}"></div>
        <div class="field full"><label>Téléphones</label><input class="input" name="telephones" value="${esc(s.telephones || '')}"></div>
        <div class="field full"><label>Slogan</label><input class="input" name="slogan" value="${esc(s.slogan || '')}"></div>
        <div class="field full"><label>Message défilant (mode Smart TV)</label><textarea class="textarea" name="annonce_tv">${esc(s.annonce_tv || '')}</textarea></div>
      </div></fieldset>
      ${editable ? '<div><button class="btn btn-primary"><i class="fa-solid fa-check"></i> Enregistrer</button></div>' : '<p class="small muted"><i class="fa-solid fa-lock"></i> Seul le Super Administrateur peut modifier ces informations.</p>'}</form>`;
    box.querySelector('#f').onsubmit = async e => { e.preventDefault(); await store.saveSettings(formData(e.target)); toast('Paramètres enregistrés'); };
  }

  async function sites() {
    const [list, students, profiles] = await store.many('sites', 'students', 'profiles');
    const canEditSite = s => isSuper() || (isAdmin() && s.id === me().site_id);
    const visible = isSuper() ? list : list.filter(s => s.id === me().site_id);
    const cities = [...new Set(list.map(s => s.ville))];
    box.innerHTML = `<div class="flex between mb-2 flex-wrap"><p class="small muted">${list.length} site(s) dans ${cities.length} ville(s) : ${cities.map(esc).join(', ')}</p>
      ${isSuper() ? '<button class="btn btn-primary btn-sm" id="add"><i class="fa-solid fa-plus"></i> Ouvrir un nouveau site</button>' : ''}</div>
      <div class="grid grid-auto">${visible.sort((a, b) => a.ville.localeCompare(b.ville) || a.nom.localeCompare(b.nom)).map(s => {
        const st = students.filter(x => x.site_id === s.id);
        return `<div class="card site-card" style="${s.actif === false ? 'opacity:.6' : ''}"><span class="site-city"><i class="fa-solid fa-location-dot"></i> ${esc(s.ville)}</span>
          <h3>${esc(s.nom)} <span class="tag">${esc(s.code)}</span></h3><p class="small muted">${esc(s.adresse || '')}</p><p class="small"><i class="fa-solid fa-phone muted"></i> ${esc(s.telephone || '—')}</p>
          <div class="site-stats"><div><b>${st.filter(x => x.statut === 'actif').length}</b><span>Actifs</span></div><div><b>${st.length}</b><span>Inscrits</span></div><div><b>${profiles.filter(p => p.site_id === s.id).length}</b><span>Personnel</span></div></div>
          <div class="flex between">${s.actif === false ? badge('Fermé', 'danger') : badge('Ouvert', 'success')}
          <div class="flex" style="gap:.3rem">${canEditSite(s) ? `<button class="btn btn-sm btn-ghost" data-edit="${s.id}"><i class="fa-solid fa-pen"></i> Modifier</button>` : ''}
          ${isSuper() && !st.length ? `<button class="icon-btn sm" data-del="${s.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></div></div>`;
      }).join('')}</div>`;
    const form = s => {
      const isNew = !s; s = s || { ville: 'Brazzaville', actif: true };
      formModal({
        title: isNew ? 'Nouveau site' : `Modifier — ${esc(s.nom)}`,
        body: `<div class="form-grid">
          <div class="field"><label>Nom du site *</label><input class="input" name="nom" required value="${esc(s.nom || '')}"></div>
          <div class="field"><label>Code (matricules) *</label><input class="input" name="code" required pattern="[A-Z0-9\\-]{2,12}" value="${esc(s.code || '')}" ${isNew ? '' : 'readonly'} placeholder="ex. PNR-4" style="text-transform:uppercase"><span class="hint">Lettres majuscules, chiffres et tirets</span></div>
          <div class="field"><label>Ville *</label><input class="input" name="ville" required value="${esc(s.ville)}" list="villes" ${isSuper() ? '' : 'readonly'}><datalist id="villes">${[...new Set(['Brazzaville', 'Pointe-Noire', 'Dolisie', 'Nkayi', 'Ouesso', 'Owando', ...cities])].map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
          <div class="field"><label>Téléphone</label><input class="input" name="telephone" value="${esc(s.telephone || '')}"></div>
          <div class="field full"><label>Adresse</label><textarea class="textarea" name="adresse">${esc(s.adresse || '')}</textarea></div>
          ${isSuper() ? `<div class="field full flex"><label class="switch"><input type="checkbox" name="actif" ${s.actif !== false ? 'checked' : ''}><span></span></label><span class="small bold">Site ouvert</span></div>` : ''}
        </div>`,
        async onSubmit(f) {
          const v = formData(f); if (v.code) v.code = v.code.toUpperCase();
          if (isNew) { if (list.some(x => x.code === v.code)) throw new Error('Ce code existe déjà'); await store.insert('sites', v, `Site ${v.nom}`); }
          else await store.update('sites', s.id, v, `Site ${v.nom}`);
          toast('Site enregistré'); sites(); rerenderShell();
        },
      });
    };
    box.querySelector('#add')?.addEventListener('click', () => form());
    box.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(list.find(s => s.id === b.dataset.edit)));
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const s = list.find(x => x.id === b.dataset.del);
      if (await confirmDialog({ title: 'Supprimer ce site ?', message: `<b>${esc(s.nom)}</b> — aucun étudiant n'y est inscrit.`, confirmLabel: 'Supprimer' })) { await store.remove('sites', s.id, `Site ${s.nom}`); toast('Site supprimé'); sites(); rerenderShell(); }
    });
  }

  async function sessions() {
    const [list, students] = await store.many('sessions', 'students');
    const st = { planifiee: ['Planifiée', 'info'], en_cours: ['En cours', 'success'], cloturee: ['Clôturée', 'danger'] };
    box.innerHTML = `<div class="flex between mb-2"><p class="small muted">Les sessions (rentrées) regroupent les étudiants et déterminent le calendrier des mensualités.</p>
      ${isSuper() ? '<button class="btn btn-primary btn-sm" id="add"><i class="fa-solid fa-plus"></i> Nouvelle session</button>' : ''}</div>
      ${list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Session</th><th>Début</th><th>Fin prévue</th><th>Étudiants</th><th>Statut</th><th></th></tr></thead><tbody>
      ${[...list].sort((a, b) => b.date_debut.localeCompare(a.date_debut)).map(s => `<tr><td class="cell-main"><b>${esc(s.nom)}</b></td><td data-label="Début">${fdate(s.date_debut)}</td><td data-label="Fin">${fdate(s.date_fin)}</td>
        <td data-label="Étudiants">${students.filter(x => x.session_id === s.id).length}</td><td data-label="Statut">${badge(...(st[s.statut] || st.planifiee))}</td>
        <td><div class="actions">${isSuper() ? `<button class="icon-btn sm" data-edit="${s.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>${!students.some(x => x.session_id === s.id) ? `<button class="icon-btn sm" data-del="${s.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}` : ''}</div></td></tr>`).join('')}
      </tbody></table></div>` : empty('Aucune session')}`;
    const form = s => {
      const isNew = !s; const d = new Date(); s = s || { date_debut: iso(new Date(d.getFullYear(), d.getMonth() + 1, 1)), statut: 'planifiee' };
      formModal({
        title: isNew ? 'Nouvelle session' : 'Modifier la session',
        body: `<div class="form-grid"><div class="field full"><label>Nom *</label><input class="input" name="nom" required value="${esc(s.nom || '')}" placeholder="Session Avril 2027"></div>
          <div class="field"><label>Date de début *</label><input class="input" type="date" name="date_debut" id="dd" required value="${esc(s.date_debut)}"></div>
          <div class="field"><label>Date de fin prévue</label><input class="input" type="date" name="date_fin" id="df" value="${esc(s.date_fin || '')}"></div>
          <div class="field"><label>Statut</label><select class="select" name="statut">${Object.entries(st).map(([k, v]) => `<option value="${k}" ${s.statut === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div></div>`,
        onMount(f) { f.querySelector('#dd').onchange = e => { if (!f.querySelector('#df').value) f.querySelector('#df').value = iso(addMonths(e.target.value, 10)); if (!f.nom.value) { const x = new Date(e.target.value); f.nom.value = 'Session ' + x.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase()); } }; },
        async onSubmit(f) { const v = formData(f); if (isNew) await store.insert('sessions', v, v.nom); else await store.update('sessions', s.id, v, v.nom); toast('Session enregistrée'); sessions(); },
      });
    };
    box.querySelector('#add')?.addEventListener('click', () => form());
    box.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(list.find(s => s.id === b.dataset.edit)));
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (await confirmDialog({ title: 'Supprimer la session ?', confirmLabel: 'Supprimer' })) { await store.remove('sessions', b.dataset.del); toast('Session supprimée'); sessions(); } });
  }

  async function apparence() {
    const cur = localStorage.getItem('ctech.theme') || 'auto';
    const opts = [['light', 'fa-sun', 'Clair'], ['dark', 'fa-moon', 'Sombre'], ['auto', 'fa-circle-half-stroke', 'Automatique']];
    box.innerHTML = `<div class="stack" style="max-width:44rem">
      <div><h4 class="mb-1">Thème</h4><div class="grid grid-3">${opts.map(([k, i, l]) => `<label class="list-item" style="cursor:pointer"><input type="radio" name="theme" value="${k}" ${cur === k ? 'checked' : ''} style="accent-color:var(--primary)"><i class="fa-solid ${i}"></i><b class="small">${l}</b></label>`).join('')}</div></div>
      <div><h4 class="mb-1">Navigation</h4><label class="list-item"><label class="switch"><input type="checkbox" id="collapse" ${localStorage.getItem('ctech.collapsed') === '1' ? 'checked' : ''}><span></span></label><span class="grow"><b>Menu latéral réduit</b><span>Affiche uniquement les icônes sur grand écran</span></span></label></div>
      <div><h4 class="mb-1">Smart TV & affichage public</h4><a class="list-item" href="#/tv"><span class="kpi-icon tone-accent"><i class="fa-solid fa-tv"></i></span><span class="grow"><b>Lancer le mode affichage</b><span>Plein écran : chiffres clés, photos de cérémonie, annonces. Navigable à la télécommande.</span></span><i class="fa-solid fa-chevron-right muted"></i></a></div>
      <div><h4 class="mb-1">Mon compte</h4><div class="list-item">${badge(ROLES[me().role].label, ROLES[me().role].tone)}<span class="grow"><b>${esc(me().nom_complet)}</b><span>${esc(me().email)}</span></span><button class="btn btn-sm btn-ghost" id="pw"><i class="fa-solid fa-key"></i> Mot de passe</button></div></div></div>`;
    box.querySelectorAll('[name=theme]').forEach(r => r.onchange = () => {
      localStorage.setItem('ctech.theme', r.value);
      const t = r.value === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : r.value;
      document.documentElement.setAttribute('data-theme', t);
    });
    box.querySelector('#collapse').onchange = e => { localStorage.setItem('ctech.collapsed', e.target.checked ? '1' : '0'); document.querySelector('.app')?.classList.toggle('collapsed', e.target.checked); };
    box.querySelector('#pw').onclick = () => import('./utilisateurs.js').then(m => m.changeOwnPassword());
  }

  async function donnees() {
    box.innerHTML = `<div class="stack" style="max-width:48rem">
      <div class="list-item"><span class="kpi-icon tone-${store.mode === 'demo' ? 'warning' : 'success'}"><i class="fa-solid fa-database"></i></span><span class="grow"><b>${store.mode === 'demo' ? 'Mode démonstration' : 'Base Supabase connectée'}</b><span>${store.mode === 'demo' ? 'Les données sont enregistrées uniquement dans ce navigateur.' : esc(ENV.SUPABASE_URL)}</span></span></div>
      <div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-download"></i></span><span class="grow"><b>Sauvegarde complète (JSON)</b><span>Exporte toutes les tables visibles</span></span><button class="btn btn-sm btn-primary" id="backup">Télécharger</button></div>
      ${store.mode === 'demo' ? `<div class="list-item"><span class="kpi-icon tone-danger"><i class="fa-solid fa-rotate-left"></i></span><span class="grow"><b>Réinitialiser les données de démonstration</b><span>Efface toutes les modifications locales</span></span><button class="btn btn-sm btn-danger" id="reset">Réinitialiser</button></div>` : ''}
      ${ENV.SUPABASE_URL ? `<div class="list-item"><span class="kpi-icon tone-info"><i class="fa-solid fa-flask"></i></span><span class="grow"><b>${localStorage.getItem('ctech.forceDemo') === '1' ? 'Revenir à Supabase' : 'Basculer en mode démo sur cet appareil'}</b><span>Utile pour former le personnel sans toucher aux vraies données</span></span><button class="btn btn-sm btn-ghost" id="toggle-demo">Basculer</button></div>` : ''}
    </div>`;
    box.querySelector('#backup').onclick = async () => {
      const out = {};
      for (const t of ['settings', 'sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments', 'expenses', 'evaluations', 'grades', 'schedules', 'diplomas']) out[t] = await store.all(t, { force: true });
      out.profiles = (await store.all('profiles')).map(({ password, ...p }) => p);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' })); a.download = `ctech-sauvegarde-${iso()}.json`; a.click();
      toast('Sauvegarde téléchargée');
    };
    box.querySelector('#reset')?.addEventListener('click', async () => {
      if (await confirmDialog({ title: 'Réinitialiser la démo ?', message: 'Toutes les données locales seront remplacées par le jeu de démonstration. Vous serez déconnecté.', confirmLabel: 'Réinitialiser' })) { store.resetDemo(); location.hash = '#/connexion'; location.reload(); }
    });
    box.querySelector('#toggle-demo')?.addEventListener('click', () => { localStorage.getItem('ctech.forceDemo') === '1' ? localStorage.removeItem('ctech.forceDemo') : localStorage.setItem('ctech.forceDemo', '1'); location.reload(); });
  }

  async function apropos() {
    box.innerHTML = `<div class="grid grid-2">
      <div class="stack"><div class="flex"><img src="assets/img/logo.png" style="width:5rem;height:5rem;border-radius:50%" alt=""><div><h3>C-Tech MyAdmin</h3><p class="small muted">Version 1.2.0 · PWA · ctech-myadmin.vercel.app</p></div></div>
        <p class="small">Application de gestion de l'Institut Congo Technologie : inscriptions, scolarité, finances, diplômes et utilisateurs pour l'ensemble des sites de Brazzaville et Pointe-Noire.</p>
        <div class="list">
          <div class="list-item"><i class="fa-solid fa-mobile-screen c-primary"></i><span class="grow small">Installable sur smartphone, tablette, PC et Smart TV (PWA)</span></div>
          <div class="list-item"><i class="fa-solid fa-wifi c-primary"></i><span class="grow small">Consultation hors-ligne de l'interface</span></div>
          <div class="list-item"><i class="fa-solid fa-shield-halved c-primary"></i><span class="grow small">Rôles Super Admin / Administrateur / Standard, cloisonnement par site (RLS Supabase)</span></div>
        </div></div>
      <div class="card" style="box-shadow:none"><h4 class="mb-1">Contact</h4><p class="small">Site 1 : 233 rue de la Libération OCH, Brazzaville<br>Site 2 : 22 rue Likouala, Immeuble Dabo, Rond-Point Poto-Poto, Brazzaville</p>
        <p class="small mt-1">+242 06 497 03 01 · 05 079 57 58<br>+242 05 557 58 32 · 05 020 74 94</p>
        <img src="assets/img/affiche.jpg" alt="Affiche Nouvelle Session" style="border-radius:1rem;margin-top:1rem" loading="lazy"></div></div>`;
  }

  draw();
}
