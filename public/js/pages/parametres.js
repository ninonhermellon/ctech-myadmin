import { store } from '../data/store.js';
import { can, me, isSuper, isAdmin, ROLES } from '../auth.js';
import { esc, formData, fdate, iso, addMonths, num } from '../utils.js';
import { toast, formModal, confirmDialog, badge, empty, avatar, printHTML } from '../ui.js';
import { CAL_FIELDS, calendarHTML } from '../calendar.js';
import { userPic, displayName } from '../avatars.js';
import { rerenderShell, sidebarCollapsed, setSidebarCollapsed } from '../app.js';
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
        <div class="field"><label>Tarif d'une séance de cours — pointage formateur (FCFA)</label><input class="input" type="number" min="0" step="500" name="taux_seance" value="${s.taux_seance ?? 5000}"><span class="hint">Appliqué aux formateurs sans taux personnalisé</span></div>
        <div class="field"><label>Durée d'une séance (minutes)</label><input class="input" type="number" min="15" step="15" name="duree_seance_min" value="${s.duree_seance_min ?? 120}"><span class="hint">120 min = 2 h = 1 séance</span></div>
        <div class="field"><label>Fonds spécial DG — part des encaissements (%)</label><input class="input" type="number" min="0" max="100" step="0.5" name="taux_fonds_dg" value="${s.taux_fonds_dg ?? 10}"><span class="hint">Appliqué aux nouveaux encaissements (les anciens gardent leur taux)</span></div>
        <div class="field"><label>Délai maximal de remboursement (heures)</label><input class="input" type="number" min="1" max="720" name="delai_remboursement_h" value="${s.delai_remboursement_h ?? 72}"></div>
        <div class="field"><label>Frais de polo (FCFA)</label><input class="input" type="number" min="0" step="500" name="frais_polo" value="${s.frais_polo ?? 5000}"><span class="hint">Composition du dossier d'inscription</span></div>
        <div class="field"><label>Heure de clôture de caisse</label><input class="input" type="time" name="heure_cloture" value="${esc(s.heure_cloture || '18:00')}"></div>
        <div class="field"><label>Seuil de validation des décaissements (FCFA)</label><input class="input" type="number" min="0" step="5000" name="seuil_validation" value="${s.seuil_validation ?? 100000}"><span class="hint">Au-delà, la Direction Générale doit approuver (0 = désactivé)</span></div>
        <div class="field"><label>Seuil d'alerte au DG (FCFA)</label><input class="input" type="number" min="0" step="5000" name="seuil_alerte" value="${s.seuil_alerte ?? 50000}"><span class="hint">Notification immédiate à partir de ce montant</span></div>
        <div class="field"><label>Téléphone WhatsApp du DG</label><input class="input" type="tel" name="telephone_dg" value="${esc(s.telephone_dg || '')}" placeholder="+242 06 …"><span class="hint">Résumé du jour, alertes</span></div>
        <div class="field"><label>E-mail du DG</label><input class="input" type="email" name="email_dg" value="${esc(s.email_dg || '')}"></div>
        <div class="field full"><label>Compte personnel du DG (transferts du Fonds spécial)</label><input class="input" name="compte_dg" value="${esc(s.compte_dg || '')}" placeholder="Banque et n° de compte, ou n° Mobile Money"></div>
        <div class="field full"><label>Ministère de tutelle (en-tête des documents)</label><input class="input" name="ministere" value="${esc(s.ministere || '')}"></div>
        <div class="field"><label>Page Facebook</label><input class="input" name="facebook" value="${esc(s.facebook || '')}"></div>
        <div class="field full"><label>Notes « N.B » des emplois du temps (une par ligne)</label><textarea class="textarea" name="note_emploi_temps">${esc(s.note_emploi_temps || '')}</textarea></div>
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
    const [list, students, sites] = await store.many('sessions', 'students', 'sites');
    const st = { planifiee: ['Planifiée', 'info'], en_cours: ['En cours', 'success'], cloturee: ['Clôturée', 'danger'] };
    box.innerHTML = `<div class="flex between mb-2 flex-wrap"><p class="small muted">Les sessions (rentrées) regroupent les étudiants, fixent le calendrier des mensualités et le calendrier de formation (phases, congés, évaluations) repris dans les emplois du temps.</p>
      ${isSuper() ? '<button class="btn btn-primary btn-sm" id="add"><i class="fa-solid fa-plus"></i> Nouvelle session</button>' : ''}</div>
      ${list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Session</th><th>Période</th><th>Calendrier</th><th>Étudiants</th><th>Statut</th><th></th></tr></thead><tbody>
      ${[...list].sort((a, b) => b.date_debut.localeCompare(a.date_debut)).map(s => {
        const c = s.calendrier || {}; const filled = CAL_FIELDS.filter(f => f.kind === 'range' ? c[f.key]?.[0] : c[f.key]).length;
        return `<tr><td class="cell-main"><b>${esc(s.nom)}</b></td><td data-label="Période" class="small">${fdate(s.date_debut)} → ${fdate(s.date_fin)}</td>
        <td data-label="Calendrier">${filled ? `<button class="btn btn-sm btn-soft" data-cal="${s.id}"><i class="fa-solid fa-calendar-days"></i> ${filled}/${CAL_FIELDS.length} étapes</button>` : '<span class="small muted">Non renseigné</span>'}</td>
        <td data-label="Étudiants">${students.filter(x => x.session_id === s.id).length}</td><td data-label="Statut">${badge(...(st[s.statut] || st.planifiee))}</td>
        <td><div class="actions">${isSuper() ? `<button class="icon-btn sm" data-edit="${s.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>${!students.some(x => x.session_id === s.id) ? `<button class="icon-btn sm" data-del="${s.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}` : ''}</div></td></tr>`;
      }).join('')}
      </tbody></table></div>` : empty('Aucune session')}`;

    const calInputs = c => CAL_FIELDS.map(f => f.kind === 'range'
      ? `<div class="field"><label>${esc(f.label)}</label><div class="flex" style="gap:.4rem"><input class="input" type="date" name="cal_${f.key}_0" value="${esc(c[f.key]?.[0] || '')}" aria-label="${esc(f.label)} — début"><span class="muted">→</span><input class="input" type="date" name="cal_${f.key}_1" value="${esc(c[f.key]?.[1] || '')}" aria-label="${esc(f.label)} — fin"></div></div>`
      : `<div class="field"><label for="cal_${f.key}">${esc(f.label)}</label><input class="input" type="date" id="cal_${f.key}" name="cal_${f.key}" value="${esc(c[f.key] || '')}"></div>`).join('');

    const form = s => {
      const isNew = !s; const d = new Date(); s = s || { date_debut: iso(new Date(d.getFullYear(), d.getMonth() + 1, 1)), statut: 'planifiee', calendrier: {} };
      formModal({
        title: isNew ? 'Nouvelle session' : `Modifier — ${esc(s.nom)}`, size: 'lg',
        body: `<div class="stack"><div class="form-grid"><div class="field full"><label>Nom *</label><input class="input" name="nom" required value="${esc(s.nom || '')}" placeholder="Session Octobre 2026"></div>
          <div class="field"><label>Date de début *</label><input class="input" type="date" name="date_debut" id="dd" required value="${esc(s.date_debut)}"></div>
          <div class="field"><label>Date de fin</label><input class="input" type="date" name="date_fin" id="df" value="${esc(s.date_fin || '')}"></div>
          <div class="field"><label>Statut</label><select class="select" name="statut">${Object.entries(st).map(([k, v]) => `<option value="${k}" ${s.statut === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div></div>
          <div class="form-section"><h4>Calendrier de formation professionnelle</h4>
            <div class="flex mb-2"><button type="button" class="btn btn-sm btn-ghost" id="autocal"><i class="fa-solid fa-wand-magic-sparkles"></i> Proposer à partir de la date de début</button><span class="small muted">Modèle : 2 phases, congés et évaluations d'une semaine.</span></div>
            <div class="form-grid">${calInputs(s.calendrier || {})}</div></div></div>`,
        onMount(f) {
          f.querySelector('#dd').onchange = e => {
            if (!f.nom.value) { const x = new Date(e.target.value); f.nom.value = 'Session ' + x.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase()); }
          };
          f.querySelector('#autocal').onclick = () => {
            if (!f.date_debut.value) return toast('Indiquez la date de début', 'info');
            const c = proposeCalendar(f.date_debut.value);
            for (const k of CAL_FIELDS) {
              if (k.kind === 'range') { f[`cal_${k.key}_0`].value = c[k.key]?.[0] || ''; f[`cal_${k.key}_1`].value = c[k.key]?.[1] || ''; }
              else f[`cal_${k.key}`].value = c[k.key] || '';
            }
            if (!f.date_fin.value) f.date_fin.value = c.expose[0];
            toast('Calendrier proposé — ajustez si besoin', 'info');
          };
        },
        async onSubmit(f) {
          const v = { nom: f.nom.value.trim(), date_debut: f.date_debut.value, date_fin: f.date_fin.value || null, statut: f.statut.value, calendrier: {} };
          for (const k of CAL_FIELDS) {
            if (k.kind === 'range') { const a = f[`cal_${k.key}_0`].value, b = f[`cal_${k.key}_1`].value; v.calendrier[k.key] = a ? [a, b || a] : null; if (a && b && b < a) throw new Error(`${k.label} : la fin est avant le début.`); }
            else v.calendrier[k.key] = f[`cal_${k.key}`].value || null;
          }
          if (v.date_fin && v.date_fin < v.date_debut) throw new Error('La date de fin est avant la date de début.');
          if (isNew) await store.insert('sessions', v, v.nom); else await store.update('sessions', s.id, v, v.nom);
          toast('Session enregistrée'); sessions();
        },
      });
    };
    box.querySelector('#add')?.addEventListener('click', () => form());
    box.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(list.find(s => s.id === b.dataset.edit)));
    box.querySelectorAll('[data-cal]').forEach(b => b.onclick = async () => printHTML(calendarHTML(list.find(s => s.id === b.dataset.cal), await store.settings(), sites)));
    box.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (await confirmDialog({ title: 'Supprimer la session ?', confirmLabel: 'Supprimer' })) { await store.remove('sessions', b.dataset.del); toast('Session supprimée'); sessions(); } });
  }

  async function apparence() {
    const cur = localStorage.getItem('ctech.theme') || 'auto';
    const opts = [['light', 'fa-sun', 'Clair'], ['dark', 'fa-moon', 'Sombre'], ['auto', 'fa-circle-half-stroke', 'Automatique']];
    box.innerHTML = `<div class="stack" style="max-width:44rem">
      <div><h4 class="mb-1">Thème</h4><div class="grid grid-3">${opts.map(([k, i, l]) => `<label class="list-item" style="cursor:pointer"><input type="radio" name="theme" value="${k}" ${cur === k ? 'checked' : ''} style="accent-color:var(--primary)"><i class="fa-solid ${i}"></i><b class="small">${l}</b></label>`).join('')}</div></div>
      <div><h4 class="mb-1">Navigation</h4><label class="list-item"><label class="switch"><input type="checkbox" id="collapse" ${sidebarCollapsed() ? 'checked' : ''}><span></span></label><span class="grow"><b>Menu latéral réduit</b><span>N'affiche que les icônes (le bouton ☰ bascule à tout moment)</span></span></label></div>
      <div><h4 class="mb-1">Smart TV & affichage public</h4><a class="list-item" href="#/tv"><span class="kpi-icon tone-accent"><i class="fa-solid fa-tv"></i></span><span class="grow"><b>Lancer le mode affichage</b><span>Plein écran : chiffres clés, photos de cérémonie, annonces. Navigable à la télécommande.</span></span><i class="fa-solid fa-chevron-right muted"></i></a></div>
      <div><h4 class="mb-1">Mon compte</h4><a class="list-item" href="#/profil">${avatar(displayName(me()), userPic(me()))}<span class="grow"><b>${esc(displayName(me()))}</b><span>${esc(me().email)}</span></span>${badge(ROLES[me().role].label, ROLES[me().role].tone)}<span class="btn btn-sm btn-ghost"><i class="fa-solid fa-circle-user"></i> Modifier mon profil</span></a></div></div>`;
    box.querySelectorAll('[name=theme]').forEach(r => r.onchange = () => {
      localStorage.setItem('ctech.theme', r.value);
      const t = r.value === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : r.value;
      document.documentElement.setAttribute('data-theme', t);
    });
    box.querySelector('#collapse').onchange = e => setSidebarCollapsed(e.target.checked);
  }

  async function donnees() {
    let list = []; try { list = await store.rpc('liste_sauvegardes'); } catch { }
    box.innerHTML = `<div class="stack" style="max-width:52rem">
      <div class="list-item"><span class="kpi-icon tone-success"><i class="fa-solid fa-database"></i></span><span class="grow"><b>Base Supabase connectée</b><span>${esc(ENV.SUPABASE_URL || '')}</span></span></div>
      <div class="list-item"><span class="kpi-icon tone-violet"><i class="fa-solid fa-clock-rotate-left"></i></span><span class="grow"><b>Sauvegarde automatique quotidienne</b><span>Chaque matin à 05h47 (heure de Brazzaville), une copie complète de la base est conservée sur le serveur — les 30 dernières sont gardées.</span></span>
        <button class="btn btn-sm btn-primary" id="snap"><i class="fa-solid fa-camera"></i> Sauvegarder maintenant</button></div>
      <div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-download"></i></span><span class="grow"><b>Export complet sur cet appareil (JSON)</b><span>Exporte toutes les tables visibles</span></span><button class="btn btn-sm btn-ghost" id="backup">Télécharger</button></div>
      <h4 class="mt-2">Sauvegardes du serveur</h4>
      ${list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Type</th><th class="text-right">Lignes</th><th class="text-right">Taille</th><th></th></tr></thead><tbody>
        ${list.map(b => `<tr><td class="cell-main"><b>${new Date(b.created_at).toLocaleString('fr-FR')}</b></td><td data-label="Type">${b.auto ? '<span class="badge tone-primary">Automatique</span>' : `<span class="badge tone-success">Manuelle</span> <span class="tiny muted">${esc(b.par || '')}</span>`}</td>
          <td data-label="Lignes" class="text-right">${num(b.lignes)}</td><td data-label="Taille" class="text-right">${(b.taille / 1048576).toFixed(2)} Mo</td>
          <td><button class="icon-btn sm" data-dl="${b.id}" title="Télécharger" aria-label="Télécharger"><i class="fa-solid fa-download"></i></button></td></tr>`).join('')}</tbody></table></div>` : '<p class="small muted">Aucune sauvegarde pour le moment.</p>'}
    </div>`;
    box.querySelector('#snap').onclick = async e => {
      e.currentTarget.disabled = true;
      try { await store.rpc('faire_sauvegarde', { p_auto: false }); toast('Sauvegarde effectuée'); donnees(); } catch (err) { toast(err.message, 'error'); e.currentTarget.disabled = false; }
    };
    box.querySelectorAll('[data-dl]').forEach(b => b.onclick = async () => {
      try {
        const row = store.mode === 'dev' ? null : await store.downloadBackup(b.dataset.dl);
        const data = row || (await store.all('sauvegardes').catch(() => [])).find(x => x.id === b.dataset.dl)?.contenu;
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' })); a.download = `ctech-sauvegarde-serveur-${b.dataset.dl.slice(0, 8)}.json`; a.click();
      } catch (err) { toast(err.message, 'error'); }
    });
    box.querySelector('#backup').onclick = async () => {
      const out = {};
      for (const t of ['settings', 'sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments', 'expenses', 'evaluations', 'grades', 'schedules', 'diplomas', 'jours_feries', 'formateurs', 'cours', 'emargements', 'pointages', 'rapports', 'fonds_dg_transferts', 'clotures', 'demandes_decaissement', 'budgets', 'relances', 'alertes', 'presence_sessions', 'presences', 'rapprochements']) out[t] = await store.all(t, { force: true });
      out.profiles = (await store.all('profiles')).map(({ password, ...p }) => p);
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' })); a.download = `ctech-sauvegarde-${iso()}.json`; a.click();
      toast('Sauvegarde téléchargée');
    };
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

/** Calendrier type (modèle Session Octobre 2026) à partir de la date de lancement */
function proposeCalendar(start) {
  const sh = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return iso(x); };
  const d0 = new Date(start);
  const p1fin = sh(d0, 7 * 14 - 2), reprise = sh(d0, 7 * 14 + 14);
  const fin = sh(reprise, 7 * 11 - 2);
  return {
    lancement: iso(d0), debut_cours: sh(d0, 1), phase1_fin: p1fin,
    conge_mi: [sh(p1fin, 2), sh(p1fin, 7)], eval_mi: [sh(p1fin, 9), sh(p1fin, 14)], reprise,
    fin_cours: fin, conge_fin: [sh(fin, 2), sh(fin, 7)], eval_fin: [sh(fin, 9), sh(fin, 14)], expose: [sh(fin, 16), sh(fin, 21)],
    publication: sh(fin, 52), ceremonie: null,
  };
}
