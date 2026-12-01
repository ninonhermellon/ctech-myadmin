import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, iso, fdate, formData, options, byId, downloadCSV, normalize, parseDate, MONTHS_SHORT } from '../utils.js';
import { toast, formModal, confirmDialog, badge, empty, modal, printHTML } from '../ui.js';
import { fullName, studentAverage } from '../domain.js';
import { TYPES_EVALUATION, MENTIONS } from '../data/catalog.js';

export async function render({ el, app, query }) {
  const state = { type: '', filiere: '', session: '', statut: '', q: '' };
  const [sites, filieres, sessions] = await store.many('sites', 'filieres', 'sessions');
  const F = byId(filieres), SES = byId(sessions);
  let evals = [], grades = [], students = [];
  const load = async () => {
    const [e, g, s] = await store.many('evaluations', 'grades', 'students');
    evals = app.bySite(e); grades = g; students = app.bySite(s);
  };
  await load();

  function draw() {
    let rows = [...evals];
    if (state.type) rows = rows.filter(e => e.type === state.type);
    if (state.filiere) rows = rows.filter(e => e.filiere_id === state.filiere);
    if (state.session) rows = rows.filter(e => e.session_id === state.session);
    if (state.statut) rows = rows.filter(e => e.statut === state.statut);
    if (state.q) { const q = normalize(state.q); rows = rows.filter(e => normalize(`${e.titre} ${e.module} ${F[e.filiere_id]?.nom}`).includes(q)); }
    rows.sort((a, b) => b.date.localeCompare(a.date));
    const counts = Object.fromEntries(Object.keys(TYPES_EVALUATION).map(k => [k, evals.filter(e => e.type === k).length]));
    const gByEval = grades.reduce((m, g) => ((m[g.evaluation_id] ||= []).push(g), m), {});
    const upcoming = evals.filter(e => e.date >= iso()).length;

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Scolarité · devoirs, examens de mi-parcours et de fin de session, exposés</p><h1>Évaluations</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="bulletins"><i class="fa-solid fa-file-lines"></i> Relevés de notes</button>
        ${can('evaluations', 'c') ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-plus"></i> Nouvelle évaluation</button>' : ''}</div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${Object.entries(TYPES_EVALUATION).map(([k, t]) => `<button class="card kpi" data-type="${k}" style="cursor:pointer;text-align:left;${state.type === k ? 'outline:2px solid var(--primary)' : ''}"><div class="kpi-top"><span class="kpi-label">${t.label}</span><span class="kpi-icon tone-${t.tone}"><i class="fa-solid ${t.icon}"></i></span></div><div class="kpi-value">${counts[k]}</div><div class="kpi-foot">${evals.filter(e => e.type === k && e.statut !== 'corrige').length} à corriger / planifié(s)</div></button>`).join('')}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Titre, module, filière…" value="${esc(state.q)}"></div>
          <select class="select" id="f-type"><option value="">Tous types</option>${Object.entries(TYPES_EVALUATION).map(([k, t]) => `<option value="${k}" ${state.type === k ? 'selected' : ''}>${t.label}</option>`).join('')}</select>
          <select class="select" id="f-fil"><option value="">Toutes filières</option>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), state.filiere)}</select>
          <select class="select" id="f-ses"><option value="">Toutes sessions</option>${options([...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), state.session)}</select>
          <select class="select" id="f-st"><option value="">Tous statuts</option><option value="planifie" ${state.statut === 'planifie' ? 'selected' : ''}>Planifié</option><option value="corrige" ${state.statut === 'corrige' ? 'selected' : ''}>Corrigé</option></select>
          <span class="small muted">${upcoming} à venir</span>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Évaluation</th><th>Type</th><th>Filière</th>${!app.site && isSuper() ? '<th>Site</th>' : ''}<th>Coef.</th><th>Notes</th><th>Moyenne</th><th></th></tr></thead><tbody>
          ${rows.slice(0, 200).map(e => {
            const t = TYPES_EVALUATION[e.type]; const g = gByEval[e.id] || []; const d = parseDate(e.date);
            const avg = g.length ? g.reduce((a, x) => a + x.note, 0) / g.length : null;
            const n = students.filter(s => s.site_id === e.site_id && s.filiere_id === e.filiere_id && s.session_id === e.session_id && s.statut !== 'abandon').length;
            return `<tr><td data-label="Date" class="nowrap"><b>${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}</b> <span class="muted small">${d.getFullYear()}</span></td>
              <td class="cell-main"><b>${esc(e.titre)}</b><div class="small muted">${esc(e.module)}</div></td>
              <td data-label="Type">${badge(t.label, t.tone, true)}</td>
              <td data-label="Filière" class="small">${esc(F[e.filiere_id]?.nom || '')}<div class="tiny muted">${esc(SES[e.session_id]?.nom || '')}</div></td>
              ${!app.site && isSuper() ? `<td data-label="Site" class="nowrap small">${esc(app.siteName(e.site_id))}</td>` : ''}
              <td data-label="Coef.">${e.coefficient}</td>
              <td data-label="Notes">${e.statut === 'corrige' ? badge(`${g.length}/${n}`, g.length >= n ? 'success' : 'warning') : badge('Planifié', 'info')}</td>
              <td data-label="Moyenne" class="bold ${avg !== null && avg < e.bareme / 2 ? 'c-danger' : ''}">${avg !== null ? avg.toFixed(2) : '—'}</td>
              <td><div class="actions"><button class="btn btn-sm btn-soft" data-grades="${e.id}"><i class="fa-solid fa-list-check"></i> Notes</button>
                ${can('evaluations', 'u') ? `<button class="icon-btn sm" data-edit="${e.id}" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
                ${can('evaluations', 'd') ? `<button class="icon-btn sm" data-del="${e.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div></td></tr>`;
          }).join('')}</tbody></table></div>${rows.length > 200 ? '<p class="small muted mt-1">200 premières lignes affichées — affinez les filtres.</p>' : ''}` : empty('Aucune évaluation', 'fa-file-pen')}
      </div>`;

    el.querySelector('#q').addEventListener('input', e => { state.q = e.target.value; draw(); const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); });
    el.querySelector('#f-type').onchange = e => { state.type = e.target.value; draw(); };
    el.querySelector('#f-fil').onchange = e => { state.filiere = e.target.value; draw(); };
    el.querySelector('#f-ses').onchange = e => { state.session = e.target.value; draw(); };
    el.querySelector('#f-st').onchange = e => { state.statut = e.target.value; draw(); };
    el.querySelector('#add')?.addEventListener('click', () => evalForm());
    el.querySelector('#bulletins').onclick = bulletins;
  }

  el.addEventListener('click', async e => {
    const t = e.target.closest('[data-type]'); if (t) { state.type = state.type === t.dataset.type ? '' : t.dataset.type; draw(); }
    const ed = e.target.closest('[data-edit]'); if (ed) evalForm(evals.find(x => x.id === ed.dataset.edit));
    const gr = e.target.closest('[data-grades]'); if (gr) gradesModal(evals.find(x => x.id === gr.dataset.grades));
    const del = e.target.closest('[data-del]');
    if (del) {
      const x = evals.find(y => y.id === del.dataset.del);
      if (await confirmDialog({ title: 'Supprimer cette évaluation ?', message: `<b>${esc(x.titre)}</b> et toutes ses notes seront supprimées.`, confirmLabel: 'Supprimer' })) {
        await store.removeWhere('grades', 'evaluation_id', x.id); await store.remove('evaluations', x.id, `Évaluation ${x.titre}`, x.site_id); toast('Évaluation supprimée'); await load(); draw();
      }
    }
  });

  function evalForm(x) {
    const isNew = !x; const u = me();
    const vs = app.site ? sites.filter(s => s.id === app.site) : isSuper() ? sites : sites.filter(s => s.id === u.site_id);
    x = x || { type: 'devoir', date: iso(), coefficient: 1, bareme: 20, statut: 'planifie', site_id: vs[0]?.id, session_id: sessions.find(s => s.statut === 'en_cours')?.id };
    formModal({
      title: isNew ? '<i class="fa-solid fa-file-pen c-primary"></i> Nouvelle évaluation' : `Modifier — ${esc(x.titre)}`,
      body: `<div class="form-grid">
        <div class="field"><label>Type *</label><select class="select" name="type" id="etype">${Object.entries(TYPES_EVALUATION).map(([k, t]) => `<option value="${k}" ${x.type === k ? 'selected' : ''}>${t.label}</option>`).join('')}</select></div>
        <div class="field"><label>Titre *</label><input class="input" name="titre" required value="${esc(x.titre || '')}" placeholder="Ex. Devoir n°1"></div>
        <div class="field"><label>Module / matière *</label><input class="input" name="module" required value="${esc(x.module || '')}"></div>
        <div class="field"><label>Date *</label><input class="input" type="date" name="date" required value="${esc(x.date)}"></div>
        <div class="field"><label>Site *</label><select class="select" name="site_id" ${vs.length === 1 ? 'disabled' : ''}>${options(vs, x.site_id)}</select></div>
        <div class="field"><label>Session *</label><select class="select" name="session_id" required>${options([...sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), x.session_id)}</select></div>
        <div class="field full"><label>Filière *</label><select class="select" name="filiere_id" required>${options([...filieres].sort((a, b) => a.nom.localeCompare(b.nom)), x.filiere_id, { empty: 'Choisir…' })}</select></div>
        <div class="field"><label>Coefficient</label><input class="input" type="number" min="1" max="10" name="coefficient" id="coef" value="${x.coefficient}"></div>
        <div class="field"><label>Barème (noté sur)</label><input class="input" type="number" min="1" name="bareme" value="${x.bareme}"></div>
        <div class="field full"><label>Consignes / description</label><textarea class="textarea" name="description">${esc(x.description || '')}</textarea></div>
      </div>`,
      onMount(form) {
        form.querySelector('#etype').onchange = e => { if (isNew) { const c = { devoir: 1, expose: 1, examen_mi: 2, examen_fin: 3 }[e.target.value]; form.querySelector('#coef').value = c; const titles = { devoir: 'Devoir n°', expose: 'Exposé', examen_mi: 'Examen de mi-parcours', examen_fin: 'Examen de fin de session' }; form.titre.value ||= titles[e.target.value]; } };
      },
      async onSubmit(form) {
        const v = formData(form); if (vs.length === 1) v.site_id = vs[0].id;
        if (isNew) { v.statut = 'planifie'; await store.insert('evaluations', v, `Évaluation ${v.titre}`); } else await store.update('evaluations', x.id, v, `Évaluation ${v.titre}`);
        toast('Évaluation enregistrée'); await load(); draw();
      },
    });
  }

  function gradesModal(ev) {
    const list = students.filter(s => s.site_id === ev.site_id && s.filiere_id === ev.filiere_id && s.session_id === ev.session_id && s.statut !== 'abandon').sort((a, b) => fullName(a).localeCompare(fullName(b)));
    const existing = Object.fromEntries(grades.filter(g => g.evaluation_id === ev.id).map(g => [g.student_id, g]));
    const editable = can('evaluations', 'u') || can('evaluations', 'c');
    const m = modal({
      title: `<i class="fa-solid fa-list-check c-primary"></i> ${esc(ev.titre)} — ${esc(ev.module)}`, size: 'lg',
      body: `<p class="small muted mb-2">${esc(F[ev.filiere_id]?.nom)} · ${esc(SES[ev.session_id]?.nom)} · ${fdate(ev.date)} · noté sur ${ev.bareme} · coef. ${ev.coefficient}</p>
        ${list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>Étudiant</th><th style="width:8rem">Note /${ev.bareme}</th><th>Appréciation</th></tr></thead><tbody>
        ${list.map(s => { const g = existing[s.id]; return `<tr><td><div class="person" style="min-width:0"><span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)}</span></span></div></td>
          <td><input class="input" type="number" step="0.25" min="0" max="${ev.bareme}" data-note="${s.id}" value="${g?.note ?? ''}" ${editable ? '' : 'disabled'} style="min-height:2.3rem;padding:.4rem .6rem" aria-label="Note de ${esc(fullName(s))}"></td>
          <td><input class="input" data-app="${s.id}" value="${esc(g?.appreciation || '')}" ${editable ? '' : 'disabled'} style="min-height:2.3rem;padding:.4rem .6rem" placeholder="—" aria-label="Appréciation"></td></tr>`; }).join('')}
        </tbody></table></div>` : empty('Aucun étudiant dans ce groupe')}`,
      footer: `<button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button><button class="btn btn-ghost" data-close>Fermer</button>${editable && list.length ? '<button class="btn btn-primary" id="save"><i class="fa-solid fa-check"></i> Enregistrer les notes</button>' : ''}`,
    });
    m.el.querySelector('#csv').onclick = () => downloadCSV(`notes-${ev.titre}-${ev.date}.csv`, list, [{ label: 'Matricule', value: 'matricule' }, { label: 'Nom', value: s => fullName(s) }, { label: 'Note', value: s => existing[s.id]?.note ?? '' }, { label: 'Appréciation', value: s => existing[s.id]?.appreciation ?? '' }]);
    m.el.querySelector('#save')?.addEventListener('click', async e => {
      const btn = e.currentTarget; btn.disabled = true;
      try {
        let n = 0;
        for (const s of list) {
          const raw = m.el.querySelector(`[data-note="${s.id}"]`).value; const appr = m.el.querySelector(`[data-app="${s.id}"]`).value.trim() || null;
          const g = existing[s.id];
          if (raw === '') { if (g) await store.remove('grades', g.id); continue; }
          const note = Math.max(0, Math.min(Number(ev.bareme), Number(raw)));
          if (g) { if (g.note !== note || (g.appreciation || null) !== appr) { await store.update('grades', g.id, { note, appreciation: appr }); n++; } }
          else { await store.insert('grades', { evaluation_id: ev.id, student_id: s.id, site_id: ev.site_id, note, appreciation: appr }); n++; }
        }
        if (ev.statut !== 'corrige') await store.update('evaluations', ev.id, { statut: 'corrige' });
        store.log('modification', 'grades', `Notes — ${ev.titre} (${n})`, ev.site_id).catch(() => {});
        toast(`${n} note(s) enregistrée(s)`); m.close(); await load(); draw();
      } catch (err) { toast(err.message, 'error'); btn.disabled = false; }
    });
  }

  function bulletins() {
    const groups = {};
    for (const s of students.filter(s => s.statut !== 'abandon')) (groups[`${s.filiere_id}|${s.session_id}|${s.site_id}`] ||= []).push(s);
    const keys = Object.keys(groups).sort();
    const m = modal({
      title: 'Relevés de notes', size: 'sm',
      body: `<div class="field"><label>Groupe (filière · session · site)</label><select class="select" id="grp">${keys.map(k => { const [f, s, si] = k.split('|'); return `<option value="${k}">${esc(F[f]?.nom)} · ${esc(SES[s]?.nom.replace('Session ', ''))} · ${esc(app.siteName(si))} (${groups[k].length})</option>`; }).join('')}</select></div>`,
      footer: '<button class="btn btn-ghost" data-close>Annuler</button><button class="btn btn-primary" id="go"><i class="fa-solid fa-print"></i> Imprimer</button>',
    });
    m.el.querySelector('#go').onclick = () => {
      const k = m.el.querySelector('#grp').value; const [f, s, si] = k.split('|');
      const evs = evals.filter(e => e.filiere_id === f && e.session_id === s && e.site_id === si && e.statut === 'corrige').sort((a, b) => a.date.localeCompare(b.date));
      const evById = byId(evs);
      const list = groups[k].sort((a, b) => fullName(a).localeCompare(fullName(b)));
      const ranked = list.map(st => ({ st, avg: studentAverage(st.id, grades.filter(g => evById[g.evaluation_id]), evById) })).sort((a, b) => (b.avg?.moyenne ?? -1) - (a.avg?.moyenne ?? -1));
      printHTML(`<div class="doc" style="padding:5mm;font-size:8.5pt"><div style="display:flex;gap:4mm;align-items:center;margin-bottom:4mm;border-bottom:3px solid #1e4fa1;padding-bottom:3mm"><img src="assets/img/logo.png" style="width:16mm"><div><b style="font-size:14pt;color:#1e4fa1">INSTITUT C-TECH — Relevé de notes</b><br>${esc(F[f]?.nom)} · ${esc(SES[s]?.nom)} · ${esc(app.siteName(si))}</div></div>
        <table style="width:100%;border-collapse:collapse"><tr style="background:#eef4fd"><th style="border:1px solid #ccc;padding:1.5mm">Rang</th><th style="border:1px solid #ccc;text-align:left;padding:1.5mm">Étudiant</th>${evs.map(e => `<th style="border:1px solid #ccc;padding:1mm;font-size:7pt">${esc(e.titre)}<br><i>${esc(e.module)}</i><br>coef ${e.coefficient}</th>`).join('')}<th style="border:1px solid #ccc">Moy.</th><th style="border:1px solid #ccc">Mention</th></tr>
        ${ranked.map((r, i) => `<tr><td style="border:1px solid #ccc;text-align:center">${r.avg ? i + 1 : '—'}</td><td style="border:1px solid #ccc;padding:1.5mm"><b>${esc(fullName(r.st))}</b><br><span style="color:#777">${esc(r.st.matricule)}</span></td>${evs.map(e => { const g = grades.find(x => x.evaluation_id === e.id && x.student_id === r.st.id); return `<td style="border:1px solid #ccc;text-align:center">${g ? g.note : '—'}</td>`; }).join('')}<td style="border:1px solid #ccc;text-align:center;font-weight:bold">${r.avg ? r.avg.moyenne.toFixed(2) : '—'}</td><td style="border:1px solid #ccc;text-align:center">${r.avg ? MENTIONS(r.avg.moyenne) : '—'}</td></tr>`).join('')}</table>
        <p style="margin-top:5mm;color:#666">Édité le ${new Date().toLocaleDateString('fr-FR')}</p></div>`, { landscape: evs.length > 5 });
      m.close();
    };
  }

  draw();
  if (query.nouveau && can('evaluations', 'c')) { history.replaceState(null, '', '#/scolarite/evaluations'); evalForm(); }
}
