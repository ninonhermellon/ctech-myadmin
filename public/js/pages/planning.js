import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, formData, options, DAYS, byId } from '../utils.js';
import { toast, formModal, confirmDialog, empty, printHTML } from '../ui.js';

const JOURS = [1, 2, 3, 4, 5, 6];

export async function render({ el, app }) {
  const state = { filiere: '', session: '', formateur: '', site: '' };
  const [sites, secteurs, filieres, sessions] = await store.many('sites', 'secteurs', 'filieres', 'sessions');
  const F = byId(filieres), S = byId(secteurs);
  const visibleSites = app.site ? sites.filter(s => s.id === app.site) : isSuper() ? sites : sites.filter(s => s.id === me().site_id);
  state.site = visibleSites.length === 1 ? visibleSites[0].id : (visibleSites[0]?.id || '');
  const curSessions = sessions.filter(s => s.statut !== 'cloturee').sort((a, b) => b.date_debut.localeCompare(a.date_debut));

  async function draw() {
    const all = await store.all('schedules');
    let rows = all.filter(r => r.site_id === state.site);
    if (state.filiere) rows = rows.filter(r => r.filiere_id === state.filiere);
    if (state.session) rows = rows.filter(r => r.session_id === state.session);
    if (state.formateur) rows = rows.filter(r => r.formateur === state.formateur);
    const formateurs = [...new Set(all.filter(r => r.site_id === state.site).map(r => r.formateur).filter(Boolean))].sort();
    const usedFil = [...new Set(all.filter(r => r.site_id === state.site).map(r => r.filiere_id))].map(id => F[id]).filter(Boolean).sort((a, b) => a.nom.localeCompare(b.nom));
    const today = new Date().getDay();

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · planning hebdomadaire des cours</p><h1>Emploi du temps</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button>
        ${can('emploi_temps', 'c') ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Ajouter un cours</button>' : ''}</div></div>
      <div class="card solid">
        <div class="filters mb-2">
          ${visibleSites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(visibleSites, state.site, { label: s => `${s.nom} — ${s.ville}` })}</select>` : `<span class="badge tone-primary"><i class="fa-solid fa-location-dot"></i> ${esc(visibleSites[0]?.nom || '')}</span>`}
          <select class="select" id="f-session" aria-label="Session"><option value="">Toutes sessions</option>${options(curSessions, state.session)}</select>
          <select class="select" id="f-fil" aria-label="Filière"><option value="">Toutes les filières</option>${options(usedFil, state.filiere)}</select>
          <select class="select" id="f-form" aria-label="Formateur"><option value="">Tous les formateurs</option>${formateurs.map(f => `<option ${state.formateur === f ? 'selected' : ''}>${esc(f)}</option>`).join('')}</select>
          <span class="small muted">${rows.length} cours / semaine</span>
        </div>
        <div class="week-grid">${JOURS.map(j => {
          const list = rows.filter(r => Number(r.jour) === j).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut));
          return `<div class="day-col" style="${j === today ? 'border-color:var(--primary);background:var(--primary-50)' : ''}"><h4>${DAYS[j]} <span class="tag">${list.length}</span></h4>
            ${list.map(r => { const f = F[r.filiere_id]; const c = S[f?.secteur_id]?.couleur || 'var(--primary)'; return `<div class="slot" style="border-left-color:${c}" data-id="${r.id}" tabindex="0" role="button">
              <span class="time"><i class="fa-regular fa-clock"></i> ${esc(r.heure_debut)} – ${esc(r.heure_fin)}</span><b>${esc(r.module)}</b><span>${esc(f?.nom || '')}</span>
              <span><i class="fa-solid fa-chalkboard-user"></i> ${esc(r.formateur || '—')} · ${esc(r.salle || '')}</span></div>`; }).join('') || '<p class="tiny muted">Aucun cours</p>'}
            ${can('emploi_temps', 'c') ? `<button class="btn btn-sm btn-ghost btn-block" data-addday="${j}"><i class="fa-solid fa-plus"></i></button>` : ''}</div>`;
        }).join('')}</div>
      </div>`;

    el.querySelector('#f-site')?.addEventListener('change', e => { state.site = e.target.value; state.filiere = ''; state.formateur = ''; draw(); });
    el.querySelector('#f-session').onchange = e => { state.session = e.target.value; draw(); };
    el.querySelector('#f-fil').onchange = e => { state.filiere = e.target.value; draw(); };
    el.querySelector('#f-form').onchange = e => { state.formateur = e.target.value; draw(); };
    el.querySelector('#add')?.addEventListener('click', () => slotForm(null, all));
    el.querySelectorAll('[data-addday]').forEach(b => b.onclick = () => slotForm({ jour: Number(b.dataset.addday) }, all));
    el.querySelectorAll('.slot').forEach(s => { const open = () => slotForm(all.find(r => r.id === s.dataset.id), all); s.onclick = open; s.onkeydown = e => { if (e.key === 'Enter') open(); }; });
    el.querySelector('#print').onclick = () => printHTML(`<div class="doc" style="padding:6mm"><div style="display:flex;gap:4mm;align-items:center;margin-bottom:4mm"><img src="assets/img/logo.png" style="width:16mm"><div><b style="font-size:14pt;color:#1e4fa1">INSTITUT C-TECH — Emploi du temps</b><br>${esc(sites.find(s => s.id === state.site)?.nom || '')} ${state.filiere ? '· ' + esc(F[state.filiere]?.nom) : ''}</div></div>
      <table style="width:100%;border-collapse:collapse;font-size:8.5pt"><tr>${JOURS.map(j => `<th style="border:1px solid #ccc;padding:2mm;background:#eef4fd">${DAYS[j]}</th>`).join('')}</tr><tr>${JOURS.map(j => `<td style="border:1px solid #ccc;vertical-align:top;padding:1.5mm;width:16.6%">${rows.filter(r => Number(r.jour) === j).sort((a, b) => a.heure_debut.localeCompare(b.heure_debut)).map(r => `<div style="border-left:3px solid #1e4fa1;padding:1mm 2mm;margin-bottom:2mm"><b>${r.heure_debut}–${r.heure_fin}</b><br>${esc(r.module)}<br><i>${esc(F[r.filiere_id]?.nom || '')}</i><br>${esc(r.formateur || '')} · ${esc(r.salle || '')}</div>`).join('')}</td>`).join('')}</tr></table></div>`, { landscape: true });
  }

  function slotForm(r, all) {
    const isNew = !r?.id; r = { heure_debut: '08:00', heure_fin: '11:00', site_id: state.site, session_id: state.session || curSessions.find(s => s.statut === 'en_cours')?.id, filiere_id: state.filiere, ...r };
    const canEdit = isNew ? can('emploi_temps', 'c') : can('emploi_temps', 'u');
    formModal({
      title: isNew ? 'Ajouter un cours' : (canEdit ? 'Modifier le cours' : 'Détail du cours'),
      submitLabel: 'Enregistrer',
      extraFooter: !isNew && can('emploi_temps', 'd') ? '<button class="btn btn-ghost c-danger" type="button" id="del" style="margin-right:auto"><i class="fa-regular fa-trash-can"></i> Supprimer</button>' : '',
      body: `<fieldset ${canEdit ? '' : 'disabled'} style="border:0;padding:0;margin:0"><div class="form-grid">
        <div class="field full"><label>Module / matière *</label><input class="input" name="module" required value="${esc(r.module || '')}"></div>
        <div class="field"><label>Filière *</label><select class="select" name="filiere_id" required>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), r.filiere_id, { empty: 'Choisir…' })}</select></div>
        <div class="field"><label>Session *</label><select class="select" name="session_id" required>${options(curSessions, r.session_id)}</select></div>
        <div class="field"><label>Jour *</label><select class="select" name="jour">${JOURS.map(j => `<option value="${j}" ${Number(r.jour) === j ? 'selected' : ''}>${DAYS[j]}</option>`).join('')}</select></div>
        <div class="field"><label>Site *</label><select class="select" name="site_id" ${visibleSites.length === 1 ? 'disabled' : ''}>${options(visibleSites, r.site_id)}</select></div>
        <div class="field"><label>Début *</label><input class="input" type="time" name="heure_debut" required value="${esc(r.heure_debut)}"></div>
        <div class="field"><label>Fin *</label><input class="input" type="time" name="heure_fin" required value="${esc(r.heure_fin)}"></div>
        <div class="field"><label>Formateur</label><input class="input" name="formateur" value="${esc(r.formateur || '')}" list="formateurs"><datalist id="formateurs">${[...new Set(all.map(x => x.formateur).filter(Boolean))].map(f => `<option value="${esc(f)}">`).join('')}</datalist></div>
        <div class="field"><label>Salle</label><input class="input" name="salle" value="${esc(r.salle || '')}"></div>
      </div></fieldset>`,
      onMount(form, m) {
        if (!canEdit) m.el.querySelector('[data-submit]').remove();
        m.el.querySelector('#del')?.addEventListener('click', async () => {
          if (await confirmDialog({ title: 'Supprimer ce cours ?', message: `${esc(r.module)} — ${DAYS[r.jour]} ${esc(r.heure_debut)}`, confirmLabel: 'Supprimer' })) {
            await store.remove('schedules', r.id, `Cours ${r.module}`, r.site_id); m.close(); toast('Cours supprimé'); draw();
          }
        });
      },
      async onSubmit(form) {
        const v = formData(form); v.jour = Number(v.jour);
        if (visibleSites.length === 1) v.site_id = visibleSites[0].id;
        if (v.heure_fin <= v.heure_debut) throw new Error('L\'heure de fin doit être après l\'heure de début.');
        const overlap = all.filter(x => x.id !== r.id && x.site_id === v.site_id && Number(x.jour) === v.jour && x.heure_debut < v.heure_fin && v.heure_debut < x.heure_fin);
        const room = v.salle && overlap.find(x => x.salle?.toLowerCase() === v.salle.toLowerCase());
        const trainer = v.formateur && overlap.find(x => x.formateur?.toLowerCase() === v.formateur.toLowerCase());
        if (room || trainer) {
          const c = room || trainer;
          const ok = await confirmDialog({ title: 'Conflit détecté', message: `${room ? `La <b>${esc(v.salle)}</b>` : `<b>${esc(v.formateur)}</b>`} est déjà occupé(e) : ${esc(c.module)} (${c.heure_debut}–${c.heure_fin}).<br>Enregistrer quand même ?`, confirmLabel: 'Enregistrer', tone: 'warning', icon: 'fa-triangle-exclamation' });
          if (!ok) throw new Error('Enregistrement annulé');
        }
        if (isNew) await store.insert('schedules', v, `Cours ${v.module}`); else await store.update('schedules', r.id, v, `Cours ${v.module}`);
        toast('Emploi du temps mis à jour'); draw();
      },
    });
  }
  await draw();
}
