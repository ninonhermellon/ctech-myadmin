// Suivi des cours — cahier d'émargement : déroulé de chaque séance (horaires, filière(s), chapitre,
// points abordés, observation) ; peut créer automatiquement le pointage du formateur.
import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, iso, fdate, fcfa, num, normalize, byId, options, DAYS, parseDate, MONTHS } from '../utils.js';
import { toast, formModal, confirmDialog, empty, printHTML, modal, dropdown } from '../ui.js';
import { officialPage, classListDocument } from '../docs.js';
import { lockInfo } from '../domain.js';
import { formateurName, formateurShort, filieresChips, filieresSigles, filierePicker, bindPicker, pickedIds, hhmm, dureeMin, fmtDuree, nbSeances, tauxFor } from '../teaching.js';
import { nbS } from '../teaching.js';

export async function render({ el, app, query }) {
  const [sites, secteurs, filieres, sessions, settings] = await Promise.all([store.all('sites'), store.all('secteurs'), store.all('filieres'), store.all('sessions'), store.settings()]);
  const F = byId(filieres);
  const visibleSites = app.site ? sites.filter(s => s.id === app.site) : isSuper() ? sites : sites.filter(s => s.id === me().site_id);
  const state = { site: visibleSites[0]?.id || '', date: query.date || iso(), month: (query.date || iso()).slice(0, 7), fil: '', formateur: '', q: '' };
  let D = {};
  const load = async () => {
    const [emargements, schedules, cours, formateurs, pointages] = await store.many('emargements', 'schedules', 'cours', 'formateurs', 'pointages');
    D = { emargements, schedules, cours, formateurs, pointages, C: byId(cours), FM: byId(formateurs) };
  };
  await load();

  function draw() {
    const dayCourses = D.schedules.filter(s => s.site_id === state.site && s.date === state.date).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
    const done = new Set(D.emargements.map(e => e.schedule_id).filter(Boolean));
    let rows = D.emargements.filter(e => e.site_id === state.site && e.date.startsWith(state.month));
    if (state.fil) rows = rows.filter(e => (e.filiere_ids || []).includes(state.fil));
    if (state.formateur) rows = rows.filter(e => e.formateur_id === state.formateur);
    if (state.q) { const n = normalize(state.q); rows = rows.filter(e => normalize(`${e.module} ${e.chapitre} ${e.points_abordes} ${e.observation} ${e.formateur}`).includes(n)); }
    rows.sort((a, b) => (b.date + b.heure_debut).localeCompare(a.date + a.heure_debut));
    const pointed = new Set(D.pointages.map(p => p.emargement_id).filter(Boolean));
    const [y, m] = state.month.split('-').map(Number);
    const totalMin = rows.reduce((a, e) => a + dureeMin(e.heure_debut, e.heure_fin), 0);
    const canC = can('emargement', 'c');

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · cahier d'émargement</p><h1>Suivi des cours</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button>
          ${canC ? '<button class="btn btn-soft" id="qrp"><i class="fa-solid fa-qrcode"></i> Présence QR</button>' : ''}
          ${canC ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouvelle séance</button>' : ''}</div></div>

      <div class="card solid" style="margin-bottom:1.25rem">
        <div class="card-head"><div><h3>Cours prévus le ${esc(DAYS[parseDate(state.date).getDay()].toLowerCase())} ${fdate(state.date, { day: 'numeric', month: 'long', year: 'numeric' })}</h3><p class="sub">D'après l'emploi du temps — émargez chaque séance effectuée</p></div>
          <div class="flex flex-wrap" style="gap:.4rem;max-width:100%">${visibleSites.length > 1 ? `<select class="select" id="f-site" style="width:auto;max-width:100%">${options(visibleSites, state.site)}</select>` : ''}
            <button class="icon-btn sm" data-day="-1" aria-label="Jour précédent"><i class="fa-solid fa-chevron-left"></i></button>
            <input class="input" type="date" id="f-date" value="${state.date}" style="width:auto;min-width:0;flex:1 1 9rem;min-height:2.4rem" aria-label="Date">
            <button class="icon-btn sm" data-day="1" aria-label="Jour suivant"><i class="fa-solid fa-chevron-right"></i></button></div></div>
        ${dayCourses.length ? `<div class="grid grid-auto">${dayCourses.map(s => {
          const ok = done.has(s.id);
          return `<div class="list-item" style="${ok ? 'border-color:var(--success)' : ''}"><span class="kpi-icon ${ok ? 'tone-success' : 'tone-primary'}"><i class="fa-solid ${ok ? 'fa-check' : 'fa-book-open'}"></i></span>
            <span class="grow"><b>${esc(s.module)}</b><span>${hhmm(s.heure_debut)}-${hhmm(s.heure_fin)} · ${esc(filieresSigles(s.filiere_ids || [s.filiere_id], F))} · ${esc(formateurShort(D.FM[s.formateur_id]) || s.formateur || '')}</span></span>
            ${ok ? '<span class="badge tone-success">Émargé</span>' : canC ? `<button class="btn btn-sm btn-primary" data-from="${s.id}">Émarger</button>` : '<span class="badge tone-warning">À émarger</span>'}</div>`;
        }).join('')}</div>` : '<p class="small muted">Aucun cours programmé ce jour sur ce site.</p>'}
      </div>

      <div class="card solid">
        <div class="tt-monthbar" style="margin-bottom:1rem">
          <button class="icon-btn" data-month="-1" aria-label="Mois précédent"><i class="fa-solid fa-chevron-left"></i></button>
          <div class="grow text-center"><b style="font-size:1.1rem;text-transform:capitalize">${MONTHS[m - 1]} ${y}</b><div class="small muted">${rows.length} séance(s) · ${fmtDuree(totalMin)} de cours</div></div>
          <button class="icon-btn" data-month="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button></div>
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Module, chapitre, points abordés…" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-fil" aria-label="Filière"><option value="">Toutes les filières</option>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), state.fil, { label: f => `${f.nom}${f.sigle ? ` (${f.sigle})` : ''}` })}</select>
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Tous les formateurs</option>${options([...D.formateurs].sort((a, b) => a.nom.localeCompare(b.nom)), state.formateur, { label: formateurName })}</select>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Horaire</th><th>Cours</th><th>Filière(s)</th><th>Formateur</th><th>Chapitre & points abordés</th><th>Pointage</th><th></th></tr></thead><tbody>
          ${rows.map(e => `<tr>
            <td data-label="Date" class="nowrap"><b>${fdate(e.date, { day: '2-digit', month: 'short' })}</b><div class="tiny muted">${DAYS[parseDate(e.date).getDay()]}</div></td>
            <td data-label="Horaire" class="nowrap">${hhmm(e.heure_debut)} – ${hhmm(e.heure_fin)}<div class="tiny muted">${fmtDuree(dureeMin(e.heure_debut, e.heure_fin))}</div></td>
            <td class="cell-main"><b>${esc(e.module)}</b>${e.nb_presents != null ? `<div class="tiny muted">${e.nb_presents} présent(s)</div>` : ''}</td>
            <td data-label="Filières">${filieresChips(e.filiere_ids, F)}</td>
            <td data-label="Formateur" class="small">${esc(formateurName(D.FM[e.formateur_id]) || e.formateur || '—')}</td>
            <td data-label="Contenu" class="small" style="max-width:24rem">${e.chapitre ? `<b>${esc(e.chapitre)}</b><br>` : ''}<span class="muted">${esc((e.points_abordes || '').slice(0, 140))}${(e.points_abordes || '').length > 140 ? '…' : ''}</span>${e.observation ? `<div class="tiny" style="color:var(--accent)"><i class="fa-regular fa-comment"></i> ${esc(e.observation.slice(0, 90))}</div>` : ''}</td>
            <td data-label="Pointage">${pointed.has(e.id) ? '<span class="badge tone-success">Pointé</span>' : e.formateur_id && can('pointage', 'c') ? `<button class="btn btn-sm btn-soft" data-point="${e.id}">Pointer</button>` : '<span class="badge tone-warning plain">Non pointé</span>'}</td>
            <td><div class="actions"><button class="icon-btn sm" data-view="${e.id}" title="Fiche de séance" aria-label="Voir"><i class="fa-regular fa-eye"></i></button>
              ${can('emargement', 'u') ? `<button class="icon-btn sm" data-edit="${e.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
              ${can('emargement', 'd') ? `<button class="icon-btn sm" data-del="${e.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></td></tr>`).join('')}
          </tbody></table></div>` : empty('Aucune séance émargée ce mois-ci', 'fa-book-bookmark')}
      </div>`;
    bind(rows);
  }

  function bind(rows) {
    el.querySelector('#f-site')?.addEventListener('change', e => { state.site = e.target.value; draw(); });
    el.querySelector('#f-date').onchange = e => { if (e.target.value) { state.date = e.target.value; state.month = state.date.slice(0, 7); draw(); } };
    el.querySelectorAll('[data-day]').forEach(b => b.onclick = () => { const d = parseDate(state.date); d.setDate(d.getDate() + Number(b.dataset.day)); state.date = iso(d); state.month = state.date.slice(0, 7); draw(); });
    el.querySelectorAll('[data-month]').forEach(b => b.onclick = () => { const [y, m] = state.month.split('-').map(Number); const d = new Date(y, m - 1 + Number(b.dataset.month), 1); state.month = iso(d).slice(0, 7); draw(); });
    el.querySelector('#q').addEventListener('input', e => { state.q = e.target.value; draw(); const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(state.q.length, state.q.length); });
    el.querySelector('#f-fil').onchange = e => { state.fil = e.target.value; draw(); };
    el.querySelector('#f-form').onchange = e => { state.formateur = e.target.value; draw(); };
    el.querySelector('#add')?.addEventListener('click', () => form({ date: state.date, site_id: state.site }));
    el.querySelector('#qrp')?.addEventListener('click', async () => (await import('../presenceqr.js')).presencePanel({ site_id: state.site, app }));
    el.querySelectorAll('[data-from]').forEach(b => b.onclick = () => {
      const s = D.schedules.find(x => x.id === b.dataset.from);
      form({ schedule_id: s.id, date: s.date, heure_debut: s.heure_debut, heure_fin: s.heure_fin, filiere_ids: s.filiere_ids || [s.filiere_id], cours_id: s.cours_id, module: s.module, formateur_id: s.formateur_id, formateur: s.formateur, site_id: s.site_id, session_id: s.session_id });
    });
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(D.emargements.find(x => x.id === b.dataset.edit)));
    el.querySelectorAll('[data-view]').forEach(b => b.onclick = () => printFiche(D.emargements.find(x => x.id === b.dataset.view)));
    el.querySelectorAll('[data-point]').forEach(b => b.onclick = async () => {
      const e = D.emargements.find(x => x.id === b.dataset.point);
      try { await createPointage(e); toast('Séance pointée'); await load(); draw(); } catch (err) { toast(err.message, 'error'); }
    });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const e = D.emargements.find(x => x.id === b.dataset.del);
      const p = D.pointages.find(x => x.emargement_id === e.id);
      if (p?.statut === 'paye') return toast('Cette séance a déjà été payée au formateur : suppression impossible.', 'error', 5000);
      if (p && lockInfo(p).locked) return toast('Le pointage de cette séance est verrouillé (plus de 6 h) : suppression impossible.', 'error', 5000);
      if (!(await confirmDialog({ title: 'Supprimer cette séance ?', message: `${esc(e.module)} — ${fdate(e.date)}${p ? '<br>Le pointage associé sera aussi supprimé.' : ''}`, confirmLabel: 'Supprimer' }))) return;
      try { if (p) await store.remove('pointages', p.id); await store.remove('emargements', e.id, `Émargement ${e.module} ${e.date}`, e.site_id); toast('Séance supprimée'); await load(); draw(); } catch (err) { toast(err.message, 'error'); }
    });
    el.querySelector('#print').onclick = ev => {
      const dd = dropdown(ev.currentTarget, `<button data-p="cahier"><i class="fa-solid fa-book"></i> Cahier d'émargement du mois (${rows.length})</button><button data-p="presence"><i class="fa-solid fa-signature"></i> Feuille de présence étudiants…</button>`);
      dd.addEventListener('click', e => {
        const p = e.target.closest('[data-p]')?.dataset.p;
        if (p === 'cahier') printCahier(rows);
        if (p === 'presence') presenceSheet();
      });
    };
  }

  /* ------------------------------ Pointage ------------------------------ */
  async function createPointage(e, override = {}) {
    if (!e.formateur_id) throw new Error('Associez un formateur à la séance pour la pointer.');
    if (D.pointages.some(p => p.emargement_id === e.id)) throw new Error('Cette séance est déjà pointée.');
    const f = D.FM[e.formateur_id];
    const nb = override.nb_seances ?? nbSeances(e.heure_debut, e.heure_fin, settings);
    const taux = override.taux ?? tauxFor(f, settings);
    return store.insert('pointages', {
      site_id: e.site_id, formateur_id: e.formateur_id, emargement_id: e.id, schedule_id: e.schedule_id || null, date: e.date,
      heure_debut: e.heure_debut, heure_fin: e.heure_fin, module: e.module, filiere_ids: e.filiere_ids || [],
      nb_seances: nb, taux, montant: override.montant ?? Math.round(nb * taux), statut: 'a_payer', saisi_par: me().nom_complet,
    }, `Pointage ${formateurShort(f)} — ${e.module} (${e.date})`);
  }

  /* ------------------------------ Formulaire ------------------------------ */
  function form(e) {
    const isNew = !e.id;
    e = { heure_debut: '08:00', heure_fin: '10:00', filiere_ids: [], ...e };
    const hasPoint = !isNew && D.pointages.some(p => p.emargement_id === e.id);
    const canPoint = can('pointage', 'c') && !hasPoint;
    const activeCours = D.cours.filter(c => c.actif !== false || c.id === e.cours_id).sort((a, b) => a.intitule.localeCompare(b.intitule));
    const forms = D.formateurs.filter(f => (f.actif !== false || f.id === e.formateur_id) && (!e.site_id || (f.site_ids || []).includes(e.site_id) || f.id === e.formateur_id)).sort((a, b) => a.nom.localeCompare(b.nom));
    const ses = sessions.filter(s => s.statut !== 'cloturee' || s.id === e.session_id).sort((a, b) => b.date_debut.localeCompare(a.date_debut));
    formModal({
      title: isNew ? '<i class="fa-solid fa-book-bookmark c-primary"></i> Émarger une séance' : 'Modifier la séance', size: 'lg', submitLabel: 'Enregistrer',
      body: `<div class="stack">
        <div class="form-grid">
          <div class="field"><label for="e-date">Date *</label><input class="input" type="date" id="e-date" name="date" required value="${esc(e.date)}" max="${iso()}"></div>
          <div class="field"><label for="e-ses">Session</label><select class="select" id="e-ses" name="session_id">${options(ses, e.session_id || ses.find(s => s.statut === 'en_cours')?.id, { empty: '—' })}</select></div>
          <div class="field"><label for="e-hd">Heure de début *</label><input class="input" type="time" id="e-hd" name="heure_debut" required value="${esc(String(e.heure_debut).slice(0, 5))}"></div>
          <div class="field"><label for="e-hf">Heure de fin *</label><input class="input" type="time" id="e-hf" name="heure_fin" required value="${esc(String(e.heure_fin).slice(0, 5))}"><span class="hint" id="e-dur"></span></div>
          <div class="field"><label for="e-cours">Cours</label><select class="select" id="e-cours" name="cours_id">${options(activeCours, e.cours_id, { label: 'intitule', empty: '— Choisir dans le catalogue —' })}</select></div>
          <div class="field"><label for="e-mod">Intitulé du cours *</label><input class="input" id="e-mod" name="module" required maxlength="120" value="${esc(e.module || '')}"></div>
          <div class="field"><label for="e-for">Formateur *</label><select class="select" id="e-for" name="formateur_id" required>${options(forms, e.formateur_id, { label: formateurName, empty: '— Choisir —' })}</select>${!forms.length ? '<span class="hint c-danger">Ajoutez d\'abord les formateurs (menu Formateurs).</span>' : ''}</div>
          <div class="field"><label for="e-pres">Nombre d'étudiants présents</label><input class="input" type="number" min="0" id="e-pres" name="nb_presents" value="${e.nb_presents ?? ''}"></div>
          ${visibleSites.length > 1 ? `<div class="field"><label for="e-site">Site *</label><select class="select" id="e-site" name="site_id">${options(visibleSites, e.site_id || state.site)}</select></div>` : ''}
        </div>
        <div class="field"><label>Filière(s) * <span class="hint">— une ou plusieurs filières dans le même cours</span></label>${filierePicker(filieres, secteurs, e.filiere_ids)}</div>
        <div class="field"><label for="e-chap">Chapitre</label><input class="input" id="e-chap" name="chapitre" maxlength="200" value="${esc(e.chapitre || '')}" placeholder="Ex. Chapitre 3 — Mise en forme des documents"></div>
        <div class="field"><label for="e-pts">Points abordés *</label><textarea class="textarea" id="e-pts" name="points_abordes" required rows="4" placeholder="- Les styles de paragraphe&#10;- Les tabulations&#10;- Exercice pratique">${esc(e.points_abordes || '')}</textarea></div>
        <div class="field"><label for="e-obs">Observation</label><textarea class="textarea" id="e-obs" name="observation" rows="2" placeholder="Retards, absences, matériel, difficultés rencontrées…">${esc(e.observation || '')}</textarea></div>
        ${canPoint ? `<div class="form-section"><h4>Pointage du formateur</h4>
          <label class="flex"><span class="switch"><input type="checkbox" id="do-point" checked><span></span></span><span class="small bold">Pointer cette séance (rémunération du formateur)</span></label>
          <div class="form-grid mt-1" id="pt-box">
            <div class="field"><label for="pt-nb">Séances</label><input class="input" type="number" id="pt-nb" min="0" step="0.5"></div>
            <div class="field"><label for="pt-taux">Taux / séance (FCFA)</label><input class="input" type="number" id="pt-taux" min="0" step="500"></div>
            <div class="field"><label for="pt-mt">Montant (FCFA)</label><input class="input" type="number" id="pt-mt" min="0" step="500" style="font-weight:700"></div>
            <p class="small muted" style="align-self:end">1 séance = ${Math.round((settings.duree_seance_min || 120) / 60)} h · montant modifiable</p></div></div>` : hasPoint ? '<p class="small"><span class="badge tone-success">Séance déjà pointée</span> — modifiez le montant depuis le menu Pointage.</p>' : ''}
      </div>`,
      onMount(fm) {
        bindPicker(fm);
        const cs = fm.querySelector('#e-cours'), mod = fm.querySelector('#e-mod'), fsel = fm.querySelector('#e-for');
        const nb = fm.querySelector('#pt-nb'), taux = fm.querySelector('#pt-taux'), mt = fm.querySelector('#pt-mt');
        let touchedMt = false;
        const recalc = () => {
          const d = dureeMin(fm.heure_debut.value, fm.heure_fin.value);
          fm.querySelector('#e-dur').textContent = d ? `Durée : ${fmtDuree(d)}` : '';
          if (!nb) return;
          nb.value = nbSeances(fm.heure_debut.value, fm.heure_fin.value, settings);
          taux.value = tauxFor(D.FM[fsel.value], settings);
          if (!touchedMt) mt.value = Math.round(Number(nb.value) * Number(taux.value));
        };
        cs.onchange = () => {
          const c = D.C[cs.value]; if (!c) return;
          mod.value = c.intitule;
          if (c.formateur_id && !fsel.value) fsel.value = c.formateur_id;
          fm.querySelectorAll('[name=fil]').forEach(x => { x.checked = (c.filiere_ids || []).includes(x.value); x.parentElement.classList.toggle('on', x.checked); });
          recalc();
        };
        fm.heure_debut.oninput = recalc; fm.heure_fin.oninput = recalc; fsel.onchange = recalc;
        if (nb) { nb.oninput = taux.oninput = () => { touchedMt = false; mt.value = Math.round(Number(nb.value) * Number(taux.value)); }; mt.oninput = () => { touchedMt = true; }; }
        fm.querySelector('#do-point')?.addEventListener('change', ev => fm.querySelector('#pt-box').classList.toggle('hidden', !ev.target.checked));
        recalc();
      },
      async onSubmit(fm) {
        const filiere_ids = pickedIds(fm);
        if (!filiere_ids.length) throw new Error('Cochez au moins une filière.');
        if (fm.heure_fin.value <= fm.heure_debut.value) throw new Error('L\'heure de fin doit être après l\'heure de début.');
        const f = D.FM[fm.formateur_id.value];
        const v = {
          date: fm.date.value, heure_debut: fm.heure_debut.value, heure_fin: fm.heure_fin.value, filiere_ids,
          cours_id: fm.cours_id.value || null, module: fm.module.value.trim(), formateur_id: fm.formateur_id.value || null, formateur: formateurShort(f) || null,
          chapitre: fm.chapitre.value.trim() || null, points_abordes: fm.points_abordes.value.trim(), observation: fm.observation.value.trim() || null,
          nb_presents: fm.nb_presents.value === '' ? null : Number(fm.nb_presents.value),
          site_id: fm.site_id?.value || e.site_id || state.site, session_id: fm.session_id.value || null, schedule_id: e.schedule_id || null,
        };
        let saved;
        if (isNew) { v.saisi_par = me().nom_complet; saved = await store.insert('emargements', v, `Émargement ${v.module} ${v.date}`); }
        else saved = await store.update('emargements', e.id, v, `Émargement ${v.module} ${v.date}`);
        if (canPoint && fm.querySelector('#do-point')?.checked) {
          await createPointage(saved, { nb_seances: Number(fm.querySelector('#pt-nb').value), taux: Number(fm.querySelector('#pt-taux').value), montant: Number(fm.querySelector('#pt-mt').value) });
          toast('Séance émargée et pointée');
        } else toast('Séance enregistrée');
        await load(); draw();
      },
    });
  }

  /* ------------------------------ Impressions ------------------------------ */
  function printFiche(e) {
    const p = D.pointages.find(x => x.emargement_id === e.id);
    const body = `<table class="doc-table">
      <tr><th>Date</th><td>${esc(DAYS[parseDate(e.date).getDay()])} ${fdate(e.date, { day: '2-digit', month: 'long', year: 'numeric' })}</td></tr>
      <tr><th>Horaire</th><td>${hhmm(e.heure_debut)} – ${hhmm(e.heure_fin)} (${fmtDuree(dureeMin(e.heure_debut, e.heure_fin))})</td></tr>
      <tr><th>Cours</th><td><b>${esc(e.module)}</b></td></tr>
      <tr><th>Filière(s)</th><td>${esc((e.filiere_ids || []).map(id => F[id] ? `${F[id].nom}${F[id].sigle ? ` (${F[id].sigle})` : ''}` : '').join(' & '))}</td></tr>
      <tr><th>Formateur</th><td>${esc(formateurName(D.FM[e.formateur_id]) || e.formateur || '')}</td></tr>
      <tr><th>Site</th><td>${esc(app.siteName(e.site_id))}</td></tr>
      ${e.nb_presents != null ? `<tr><th>Étudiants présents</th><td>${e.nb_presents}</td></tr>` : ''}
      ${p ? `<tr><th>Pointage</th><td>${nbS(p.nb_seances)} séance(s) × ${fcfa(p.taux)} = <b>${fcfa(p.montant)}</b> — ${p.statut === 'paye' ? 'payé' : 'à payer'}</td></tr>` : ''}</table>
      <h4 class="doc-h">Chapitre</h4><p>${esc(e.chapitre || '—')}</p>
      <h4 class="doc-h">Points abordés</h4><p style="white-space:pre-line">${esc(e.points_abordes || '—')}</p>
      <h4 class="doc-h">Observation</h4><p style="white-space:pre-line">${esc(e.observation || '—')}</p>
      <div class="doc-signs"><div><b>Le formateur</b><div class="doc-stamp">Signature</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Visa</div></div></div>`;
    printHTML(officialPage({ settings, sites, title: 'FICHE DE SUIVI DE COURS', body }), { title: `Séance — ${e.module}` });
  }

  function printCahier(rows) {
    if (!rows.length) return toast('Aucune séance à imprimer', 'info');
    const [y, m] = state.month.split('-').map(Number);
    const list = [...rows].sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut));
    const sub = [`${MONTHS[m - 1]} ${y}`, app.siteName(state.site), state.fil && F[state.fil]?.nom, state.formateur && formateurName(D.FM[state.formateur])].filter(Boolean).join(' · ');
    const body = `<p style="text-align:center;font-weight:700;margin:-1mm 0 3mm;text-transform:capitalize">${esc(sub)}</p>
      <table class="doc-grid"><thead><tr><th>Date</th><th>Horaire</th><th>Filière(s)</th><th>Cours / chapitre</th><th>Points abordés</th><th>Observation</th><th>Formateur</th><th style="width:20mm">Émargement</th></tr></thead><tbody>
      ${list.map(e => `<tr><td class="nowrap">${fdate(e.date, { day: '2-digit', month: '2-digit' })}</td><td class="nowrap">${hhmm(e.heure_debut)}-${hhmm(e.heure_fin)}</td><td>${esc(filieresSigles(e.filiere_ids, F))}</td>
        <td><b>${esc(e.module)}</b>${e.chapitre ? `<br>${esc(e.chapitre)}` : ''}</td><td style="white-space:pre-line">${esc(e.points_abordes || '')}</td><td>${esc(e.observation || '')}</td><td>${esc(formateurShort(D.FM[e.formateur_id]) || e.formateur || '')}</td><td></td></tr>`).join('')}
      </tbody></table>
      <div class="doc-signs"><div><b>Le responsable pédagogique</b></div><div><b>Le chef de centre</b></div></div>`;
    printHTML(officialPage({ settings, sites, title: 'CAHIER D\'ÉMARGEMENT', body }), { title: 'Cahier d\'émargement', landscape: true });
  }

  async function presenceSheet() {
    const students = (await store.all('students')).filter(s => s.site_id === state.site && ['actif', 'preinscrit'].includes(s.statut));
    const m = modal({
      title: 'Feuille de présence', size: 'sm',
      body: `<div class="field"><label>Filière(s)</label>${filierePicker(filieres, secteurs, state.fil ? [state.fil] : [])}</div>
        <div class="field mt-2"><label for="ps-ses">Session</label><select class="select" id="ps-ses">${options([...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), sessions.find(s => s.statut === 'en_cours')?.id, { empty: 'Toutes' })}</select></div>`,
      footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="go"><i class="fa-solid fa-print"></i> Générer</button>',
    });
    bindPicker(m.el);
    m.el.querySelector('#go').onclick = () => {
      const ids = pickedIds(m.el); const ses = m.el.querySelector('#ps-ses').value;
      if (!ids.length) return toast('Cochez au moins une filière', 'info');
      const list = students.filter(s => ids.includes(s.filiere_id) && (!ses || s.session_id === ses));
      if (!list.length) return toast('Aucun étudiant pour cette sélection', 'info');
      m.close();
      classListDocument(list, { title: 'FEUILLE DE PRÉSENCE', subtitle: `${ids.map(id => F[id]?.nom).join(' & ')} · ${app.siteName(state.site)}`, presence: true });
    };
  }

  draw();
}
