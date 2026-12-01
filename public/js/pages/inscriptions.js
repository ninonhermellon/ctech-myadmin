import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, fcfa, num, iso, fdate, normalize, downloadCSV, readFileAsDataURL, formData, options, debounce, addMonths, parseDate, MONTHS } from '../utils.js';
import { toast, formModal, confirmDialog, avatar, badge, empty, paginate, pager, printHTML, dropdown } from '../ui.js';
import { makeCtx, studentBalance, BALANCE_STATES, fullName, nextMatricule, studentFees, studentAverage, nextNumber, lockInfo } from '../domain.js';
import { STATUTS_ETUDIANT, MODES_PAIEMENT, TYPES_EVALUATION, PIECES_DOSSIER } from '../data/catalog.js';
import { openPaymentForm, receiptHTML } from './encaissements.js';
import { studentDocument, studentDocsMenu, classListDocument } from '../docs.js';

export async function render(ctx) {
  if (ctx.params[0]) return renderProfile(ctx, ctx.params[0]);
  return renderList(ctx);
}

async function load(app) {
  const [sites, secteurs, filieres, sessions, students, payments] = await store.many('sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments');
  return { sites, secteurs, filieres, sessions, students: app.bySite(students), allStudents: students, payments, dctx: makeCtx({ sites, secteurs, filieres, sessions }) };
}

/* =========================== LISTE =========================== */
async function renderList({ el, app, query }) {
  const state = { tab: 'tous', q: '', secteur: '', filiere: '', session: '', paiement: '', page: 1, selected: new Set(), sort: 'recent' };
  let data = await load(app);

  el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Gérez les inscriptions et le dossier de chaque étudiant</p><h1>Inscription</h1></div>
      <div class="page-actions">
        <button class="btn btn-ghost" id="export"><i class="fa-solid fa-file-export"></i> Exporter</button>
        <button class="btn btn-ghost" id="liste"><i class="fa-solid fa-print"></i> Listes</button>
        <button class="btn btn-ghost" id="blank-form"><i class="fa-regular fa-file-lines"></i> Formulaire vierge</button>
        ${can('inscriptions', 'c') ? '<button class="btn btn-primary" id="add"><i class="fa-solid fa-user-plus"></i> Nouvelle inscription</button>' : ''}
      </div>
    </div>
    <div class="grid grid-4 kpi-grid" id="kpis" style="margin-bottom:1.25rem"></div>
    <div class="card solid">
      <div class="tabs" id="tabs"></div>
      <div class="filters mb-2">
        <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, matricule, téléphone…" aria-label="Rechercher"></div>
        <select class="select" id="f-secteur" aria-label="Secteur"><option value="">Tous les secteurs</option>${options(data.secteurs.sort((a, b) => a.ordre - b.ordre), '')}</select>
        <select class="select" id="f-filiere" aria-label="Filière"><option value="">Toutes les filières</option></select>
        <select class="select" id="f-session" aria-label="Session"><option value="">Toutes les sessions</option>${options([...data.sessions].sort((a, b) => b.date_debut.localeCompare(a.date_debut)), '')}</select>
        <select class="select" id="f-paiement" aria-label="Paiement"><option value="">Tous paiements</option>${Object.entries(BALANCE_STATES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>
      </div>
      <div id="bulk" class="flex mb-1 hidden"></div>
      <div id="table"></div>
    </div>`;

  const fillFilieres = () => {
    const list = data.filieres.filter(f => !state.secteur || f.secteur_id === state.secteur).sort((a, b) => a.nom.localeCompare(b.nom));
    el.querySelector('#f-filiere').innerHTML = `<option value="">Toutes les filières</option>${options(list, state.filiere)}`;
  };
  fillFilieres();

  function filtered() {
    const q = normalize(state.q);
    let rows = data.students.map(s => ({ s, b: studentBalance(s, data.payments, data.dctx) }));
    if (state.tab !== 'tous') rows = rows.filter(r => r.s.statut === state.tab);
    if (state.secteur) rows = rows.filter(r => data.dctx.filieres[r.s.filiere_id]?.secteur_id === state.secteur);
    if (state.filiere) rows = rows.filter(r => r.s.filiere_id === state.filiere);
    if (state.session) rows = rows.filter(r => r.s.session_id === state.session);
    if (state.paiement) rows = rows.filter(r => r.b.state === state.paiement);
    if (q) rows = rows.filter(r => normalize(`${r.s.nom} ${r.s.prenom} ${r.s.matricule} ${r.s.telephone} ${r.s.tuteur_nom}`).includes(q));
    const sorters = {
      recent: (a, b) => (b.s.date_inscription || '').localeCompare(a.s.date_inscription || ''),
      nom: (a, b) => fullName(a.s).localeCompare(fullName(b.s)),
      dette: (a, b) => b.b.arrears - a.b.arrears,
    };
    return rows.sort(sorters[state.sort]);
  }

  function drawKpis() {
    const s = data.students;
    const bal = s.filter(x => x.statut === 'actif').map(x => studentBalance(x, data.payments, data.dctx));
    const m = iso().slice(0, 7);
    el.querySelector('#kpis').innerHTML = [
      ['Étudiants inscrits', num(s.length), 'fa-users', 'primary', `${s.filter(x => x.sexe === 'F').length} filles · ${s.filter(x => x.sexe === 'M').length} garçons`],
      ['Actifs', num(s.filter(x => x.statut === 'actif').length), 'fa-user-check', 'success', 'en formation'],
      ['Inscrits ce mois', num(s.filter(x => (x.date_inscription || '').startsWith(m)).length), 'fa-calendar-plus', 'accent', MONTHS[new Date().getMonth()]],
      ['Impayés (actifs)', fcfa(bal.reduce((a, b) => a + b.arrears, 0)), 'fa-triangle-exclamation', 'danger', `${bal.filter(b => b.state === 'retard').length} en retard`],
    ].map(([l, v, i, t, f]) => `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${l}</span><span class="kpi-icon tone-${t}"><i class="fa-solid ${i}"></i></span></div><div class="kpi-value" style="font-size:1.5rem">${v}</div><div class="kpi-foot">${esc(f)}</div></div>`).join('');
  }

  function drawTabs() {
    const counts = { tous: data.students.length };
    for (const k of Object.keys(STATUTS_ETUDIANT)) counts[k] = data.students.filter(s => s.statut === k).length;
    el.querySelector('#tabs').innerHTML = [['tous', 'Tous'], ...Object.entries(STATUTS_ETUDIANT).map(([k, v]) => [k, v.label])]
      .map(([k, l]) => `<button data-tab="${k}" class="${state.tab === k ? 'active' : ''}">${l} <span class="tag">${counts[k]}</span></button>`).join('');
  }

  function drawTable() {
    const rows = filtered();
    const p = paginate(rows, state.page, innerWidth > 1900 ? 25 : 15);
    state.page = p.page;
    const sel = state.selected;
    el.querySelector('#table').innerHTML = rows.length ? `
      <div class="flex between mb-1 small muted"><span>${rows.length} étudiant(s)</span>
        <label class="flex" style="gap:.4rem">Trier :<select class="select" id="sort" style="width:auto;min-height:2.2rem;padding:.3rem 2.2rem .3rem .8rem;border-radius:999px">
          <option value="recent" ${state.sort === 'recent' ? 'selected' : ''}>Plus récents</option><option value="nom" ${state.sort === 'nom' ? 'selected' : ''}>Nom A→Z</option><option value="dette" ${state.sort === 'dette' ? 'selected' : ''}>Impayés ↓</option></select></label></div>
      <div class="table-wrap"><table class="table responsive">
        <thead><tr><th style="width:2rem"><input type="checkbox" id="all" aria-label="Tout sélectionner" ${p.rows.every(r => sel.has(r.s.id)) ? 'checked' : ''}></th>
          <th>Étudiant</th><th>Filière</th>${!app.site && isSuper() ? '<th>Site</th>' : ''}<th>Session</th><th>Scolarité</th><th>Paiement</th><th>Statut</th><th></th></tr></thead>
        <tbody>${p.rows.map(({ s, b }) => {
          const fil = data.dctx.filieres[s.filiere_id]; const sec = fil && data.dctx.secteurs[fil.secteur_id];
          const st = STATUTS_ETUDIANT[s.statut] || STATUTS_ETUDIANT.actif; const bs = BALANCE_STATES[b.state];
          return `<tr class="${sel.has(s.id) ? 'selected' : ''}" data-id="${s.id}">
            <td data-label="Sélection"><input type="checkbox" data-sel="${s.id}" ${sel.has(s.id) ? 'checked' : ''} aria-label="Sélectionner"></td>
            <td class="cell-main"><a class="person" href="#/inscription/${s.id}">${avatar(fullName(s), s.photo)}<span><b>${esc(fullName(s))}</b><span>${esc(s.matricule)} · ${esc(s.telephone || '')}</span></span></a></td>
            <td data-label="Filière"><div class="truncate" style="max-width:15rem">${esc(fil?.nom || '—')}</div><span class="tiny" style="color:${sec?.couleur}">${esc(sec?.nom.replace('Secteur ', '') || '')} · ${s.duree_mois} mois</span></td>
            ${!app.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app.siteName(s.site_id))}</td>` : ''}
            <td data-label="Session" class="nowrap small">${esc(data.dctx.sessions[s.session_id]?.nom.replace('Session ', '') || '—')}</td>
            <td data-label="Scolarité" style="min-width:8rem"><div class="small"><b>${num(b.paid)}</b> / ${num(b.total)}</div><div class="progress mt-1"><span style="width:${Math.min(100, b.paid / (b.total || 1) * 100)}%;background:${bs.color}"></span></div></td>
            <td data-label="Paiement">${badge(bs.label, bs.tone)}${b.arrears > 0 ? `<div class="tiny c-danger mt-1">${num(b.arrears)} dus</div>` : ''}</td>
            <td data-label="Statut">${badge(st.label, st.tone)}</td>
            <td><div class="actions">
              <a class="icon-btn sm" href="#/inscription/${s.id}" title="Voir le dossier" aria-label="Voir"><i class="fa-regular fa-eye"></i></a>
              ${can('inscriptions', 'u') ? `<button class="icon-btn sm" data-edit="${s.id}" title="Modifier" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
              ${can('inscriptions', 'd') ? `<button class="icon-btn sm" data-del="${s.id}" title="Supprimer" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}
            </div></td></tr>`;
        }).join('')}</tbody></table></div>${pager(p)}`
      : empty('Aucun étudiant ne correspond à ces critères', 'fa-user-slash', can('inscriptions', 'c') ? '<button class="btn btn-primary" data-add>Inscrire un étudiant</button>' : '');
    drawBulk();
  }

  function drawBulk() {
    const n = state.selected.size; const b = el.querySelector('#bulk');
    b.classList.toggle('hidden', !n);
    b.innerHTML = n ? `<span class="badge tone-accent plain">${n} sélectionné(s)</span>
      <button class="btn btn-sm btn-ghost" data-bulk="export"><i class="fa-solid fa-file-csv"></i> Exporter la sélection</button>
      ${can('inscriptions', 'u') ? '<button class="btn btn-sm btn-ghost" data-bulk="status"><i class="fa-solid fa-arrows-rotate"></i> Changer le statut</button>' : ''}
      <button class="btn btn-sm btn-ghost" data-bulk="clear">Désélectionner</button>` : '';
  }

  const redraw = () => { drawKpis(); drawTabs(); drawTable(); };
  redraw();

  // Événements
  el.querySelector('#q').addEventListener('input', debounce(e => { state.q = e.target.value; state.page = 1; drawTable(); }, 200));
  el.querySelector('#f-secteur').onchange = e => { state.secteur = e.target.value; state.filiere = ''; fillFilieres(); state.page = 1; drawTable(); };
  el.querySelector('#f-filiere').onchange = e => { state.filiere = e.target.value; state.page = 1; drawTable(); };
  el.querySelector('#f-session').onchange = e => { state.session = e.target.value; state.page = 1; drawTable(); };
  el.querySelector('#f-paiement').onchange = e => { state.paiement = e.target.value; state.page = 1; drawTable(); };
  el.querySelector('#add')?.addEventListener('click', () => openStudentForm(null, data, app, async () => { data = await load(app); redraw(); }));
  el.querySelector('#export').onclick = () => exportCSV(filtered().map(r => r.s), data);
  el.querySelector('#liste').onclick = e => {
    const rows = filtered().map(r => r.s);
    if (!rows.length) return toast('Aucun étudiant dans la sélection', 'info');
    const parts = [state.filiere && data.dctx.filieres[state.filiere]?.nom, state.session && data.dctx.sessions[state.session]?.nom, app.site && app.siteName(app.site)].filter(Boolean);
    const sub = parts.join(' · ') || 'Tous les étudiants affichés';
    const dd = dropdown(e.currentTarget, `<button data-l="classe"><i class="fa-solid fa-list"></i> Liste de classe (${rows.length})</button><button data-l="presence"><i class="fa-solid fa-signature"></i> Feuille de présence</button>`);
    dd.addEventListener('click', ev => {
      const l = ev.target.closest('[data-l]')?.dataset.l; if (!l) return;
      classListDocument(rows, l === 'classe' ? { title: 'LISTE DE CLASSE', subtitle: sub } : { title: 'FEUILLE DE PRÉSENCE', subtitle: sub, presence: true });
    });
  };

  el.addEventListener('click', async e => {
    const t = e.target;
    if (t.closest('[data-tab]')) { state.tab = t.closest('[data-tab]').dataset.tab; state.page = 1; drawTabs(); drawTable(); }
    if (t.closest('[data-page]')) { state.page = Number(t.closest('[data-page]').dataset.page); drawTable(); }
    if (t.closest('[data-add]')) el.querySelector('#add')?.click();
    const ed = t.closest('[data-edit]');
    if (ed) openStudentForm(data.students.find(s => s.id === ed.dataset.edit), data, app, async () => { data = await load(app); redraw(); });
    const del = t.closest('[data-del]');
    if (del) { const s = data.students.find(x => x.id === del.dataset.del); if (await deleteStudent(s)) { data = await load(app); state.selected.delete(s.id); redraw(); } }
    const bulk = t.closest('[data-bulk]')?.dataset.bulk;
    if (bulk === 'clear') { state.selected.clear(); drawTable(); }
    if (bulk === 'export') exportCSV(data.students.filter(s => state.selected.has(s.id)), data);
    if (bulk === 'status') {
      const dd = dropdown(t.closest('[data-bulk]'), Object.entries(STATUTS_ETUDIANT).map(([k, v]) => `<button data-st="${k}">${badge(v.label, v.tone)}</button>`).join(''), { align: 'left' });
      dd.addEventListener('click', async ev => {
        const st = ev.target.closest('[data-st]')?.dataset.st; if (!st) return;
        for (const id of state.selected) await store.update('students', id, { statut: st });
        toast(`${state.selected.size} étudiant(s) mis à jour`); state.selected.clear(); data = await load(app); redraw();
      });
    }
  });
  el.addEventListener('change', e => {
    if (e.target.id === 'sort') { state.sort = e.target.value; drawTable(); }
    if (e.target.id === 'all') { el.querySelectorAll('[data-sel]').forEach(c => e.target.checked ? state.selected.add(c.dataset.sel) : state.selected.delete(c.dataset.sel)); drawTable(); }
    if (e.target.dataset.sel) { e.target.checked ? state.selected.add(e.target.dataset.sel) : state.selected.delete(e.target.dataset.sel); e.target.closest('tr').classList.toggle('selected', e.target.checked); drawBulk(); }
  });

  el.querySelector('#blank-form').onclick = async () => (await import('../docs.js')).printBlankForm();
  if (query.nouveau && can('inscriptions', 'c')) { history.replaceState(null, '', '#/inscription'); el.querySelector('#add').click(); }
}

function exportCSV(rows, data) {
  downloadCSV(`etudiants-ctech-${iso()}.csv`, rows, [
    { label: 'Matricule', value: 'matricule' }, { label: 'Nom', value: 'nom' }, { label: 'Prénom', value: 'prenom' }, { label: 'Sexe', value: 'sexe' },
    { label: 'Date de naissance', value: 'date_naissance' }, { label: 'Lieu de naissance', value: 'lieu_naissance' }, { label: 'Nationalité', value: 'nationalite' },
    { label: 'Téléphone', value: 'telephone' }, { label: 'Téléphone 2', value: 'telephone2' }, { label: 'Téléphone 3', value: 'telephone3' }, { label: 'Email', value: 'email' }, { label: 'Adresse', value: 'adresse' },
    { label: 'Quartier', value: 'quartier' }, { label: 'Arrondissement', value: 'arrondissement' }, { label: 'Niveau d\'étude', value: 'niveau_etude' }, { label: 'Dernier diplôme obtenu', value: 'dernier_diplome' },
    { label: 'Site', value: s => data.dctx.sites[s.site_id]?.nom }, { label: 'Filière', value: s => data.dctx.filieres[s.filiere_id]?.nom },
    { label: 'Session', value: s => data.dctx.sessions[s.session_id]?.nom }, { label: 'Durée (mois)', value: 'duree_mois' }, { label: 'Date inscription', value: 'date_inscription' },
    { label: 'Statut', value: s => STATUTS_ETUDIANT[s.statut]?.label }, { label: 'Payé', value: s => studentBalance(s, data.payments, data.dctx).paid },
    { label: 'Reste à payer', value: s => studentBalance(s, data.payments, data.dctx).remaining }, { label: 'Tuteur', value: 'tuteur_nom' }, { label: 'Profession du tuteur', value: 'tuteur_profession' }, { label: 'Tél. tuteur', value: 'tuteur_telephone' },
  ]);
  toast(`${rows.length} étudiant(s) exporté(s)`);
}

async function deleteStudent(s) {
  const locked = (await store.all('payments')).filter(p => p.student_id === s.id && lockInfo(p).locked);
  if (locked.length) {
    toast(`Suppression impossible : ${locked.length} paiement(s) de cet étudiant sont verrouillés (enregistrés il y a plus de 6 h). Passez plutôt son statut à « Abandon ».`, 'error', 7000);
    return false;
  }
  const ok = await confirmDialog({ title: 'Supprimer cet étudiant ?', message: `Le dossier de <b>${esc(fullName(s))}</b> (${esc(s.matricule)}), ses paiements et ses notes seront définitivement supprimés.<br>Cette action est irréversible.`, confirmLabel: 'Supprimer' });
  if (!ok) return false;
  try {
    await store.removeWhere('grades', 'student_id', s.id);
    await store.removeWhere('payments', 'student_id', s.id);
    await store.removeWhere('diplomas', 'student_id', s.id);
    await store.remove('students', s.id, `Étudiant ${fullName(s)}`, s.site_id);
    toast('Étudiant supprimé'); return true;
  } catch (e) { toast(e.message, 'error'); return false; }
}

/* =========================== FORMULAIRE =========================== */
export function openStudentForm(student, data, app, onDone) {
  const isNew = !student;
  const u = me();
  const s = student || { statut: 'actif', date_inscription: iso(), site_id: app.site || u.site_id || data.sites[0]?.id, sexe: 'F' };
  const curFil = data.dctx.filieres[s.filiere_id];
  const secId = curFil?.secteur_id || '';
  const sessions = [...data.sessions].filter(x => x.statut !== 'cloturee' || x.id === s.session_id).sort((a, b) => b.date_debut.localeCompare(a.date_debut));
  const defaultSession = s.session_id || sessions.find(x => x.statut === 'en_cours')?.id || sessions[0]?.id;
  const sites = isSuper() ? data.sites.filter(x => x.actif !== false) : data.sites.filter(x => x.id === u.site_id);
  let photo = s.photo || null;

  formModal({
    title: isNew ? '<i class="fa-solid fa-user-plus c-primary"></i> Nouvelle inscription' : `<i class="fa-solid fa-pen c-primary"></i> Modifier — ${esc(fullName(s))}`,
    size: 'lg', submitLabel: isNew ? 'Inscrire l\'étudiant' : 'Enregistrer',
    body: `<div class="stack">
      <div class="form-section"><h4>Identité</h4>
        <div class="photo-drop mb-2"><span id="ph">${avatar(fullName(s) || '?', photo, 'lg')}</span>
          <div><label class="btn btn-sm btn-soft" style="cursor:pointer"><i class="fa-solid fa-camera"></i> ${photo ? 'Changer la photo' : 'Ajouter une photo'}<input type="file" accept="image/*" capture="user" id="photo" hidden></label>
          <button type="button" class="btn btn-sm btn-ghost ${photo ? '' : 'hidden'}" id="rm-photo">Retirer</button><p class="hint tiny muted mt-1">JPG/PNG, recadrée automatiquement.</p></div></div>
        <div class="form-grid">
          <div class="field"><label>Nom *</label><input class="input" name="nom" required value="${esc(s.nom || '')}" style="text-transform:uppercase"></div>
          <div class="field"><label>Prénom(s) *</label><input class="input" name="prenom" required value="${esc(s.prenom || '')}"></div>
          <div class="field"><label>Sexe *</label><select class="select" name="sexe" required><option value="F" ${s.sexe === 'F' ? 'selected' : ''}>Féminin</option><option value="M" ${s.sexe === 'M' ? 'selected' : ''}>Masculin</option></select></div>
          <div class="field"><label>Nationalité</label><input class="input" name="nationalite" value="${esc(s.nationalite ?? 'Congolaise')}" list="nat-list"><datalist id="nat-list">${['Congolaise', 'Congolaise (RDC)', 'Gabonaise', 'Camerounaise', 'Centrafricaine', 'Angolaise', 'Tchadienne', 'Ivoirienne', 'Sénégalaise', 'Malienne'].map(n => `<option value="${n}">`).join('')}</datalist></div>
          <div class="field"><label>Date de naissance</label><input class="input" type="date" name="date_naissance" id="dn" value="${esc(s.date_naissance || '')}" max="${iso()}"><span class="hint" id="age"></span></div>
          <div class="field"><label>Lieu de naissance</label><input class="input" name="lieu_naissance" value="${esc(s.lieu_naissance || '')}"></div>
          <div class="field"><label>Niveau d'étude</label><select class="select" name="niveau_etude">${['', 'CEPE', 'BEPC', 'BAC', 'BAC+2', 'Licence', 'Master', 'Autre'].map(n => `<option ${s.niveau_etude === n ? 'selected' : ''} value="${n}">${n || '—'}</option>`).join('')}</select></div>
          <div class="field"><label>Dernier diplôme obtenu</label><input class="input" name="dernier_diplome" value="${esc(s.dernier_diplome || '')}" placeholder="Ex. BAC série G2" list="dip-list"><datalist id="dip-list">${['CEPE', 'BEPC', 'BAC série A', 'BAC série C', 'BAC série D', 'BAC série G1', 'BAC série G2', 'BAC série G3', 'BET', 'BTS', 'Licence', 'Master'].map(n => `<option value="${n}">`).join('')}</datalist></div>
        </div></div>
      <div class="form-section"><h4>Coordonnées</h4><div class="form-grid">
          <div class="field"><label>Téléphone *</label><input class="input" type="tel" name="telephone" required value="${esc(s.telephone || '+242 ')}"></div>
          <div class="field"><label>Téléphone 2</label><input class="input" type="tel" name="telephone2" value="${esc(s.telephone2 || '')}" placeholder="+242 …"></div>
          <div class="field"><label>Téléphone 3</label><input class="input" type="tel" name="telephone3" value="${esc(s.telephone3 || '')}" placeholder="+242 …"></div>
          <div class="field"><label>Email</label><input class="input" type="email" name="email" value="${esc(s.email || '')}"></div>
          <div class="field full"><label>Adresse (n°, rue)</label><input class="input" name="adresse" value="${esc(s.adresse || '')}"></div>
          <div class="field"><label>Quartier</label><input class="input" name="quartier" value="${esc(s.quartier || '')}"></div>
          <div class="field"><label>Arrondissement N°</label><input class="input" name="arrondissement" value="${esc(s.arrondissement || '')}" placeholder="Ex. 3 (Poto-Poto)"></div>
          <div class="field"><label>Nom du tuteur</label><input class="input" name="tuteur_nom" value="${esc(s.tuteur_nom || '')}"></div>
          <div class="field"><label>Profession du tuteur</label><input class="input" name="tuteur_profession" value="${esc(s.tuteur_profession || '')}"></div>
          <div class="field"><label>Téléphone du tuteur</label><input class="input" type="tel" name="tuteur_telephone" value="${esc(s.tuteur_telephone || '')}" placeholder="+242 …"></div>
      </div></div>
      <div class="form-section"><h4>Formation</h4><div class="form-grid">
          <div class="field"><label>Site *</label><select class="select" name="site_id" required ${sites.length === 1 ? 'disabled' : ''}>${options(sites, s.site_id, { label: x => `${x.nom} — ${x.ville}` })}</select></div>
          <div class="field"><label>Session *</label><select class="select" name="session_id" required>${options(sessions, defaultSession)}</select></div>
          <div class="field"><label>Secteur *</label><select class="select" id="secteur" required><option value="">Choisir…</option>${options([...data.secteurs].sort((a, b) => a.ordre - b.ordre), secId)}</select></div>
          <div class="field"><label>Filière *</label><select class="select" name="filiere_id" id="filiere" required></select></div>
          <div class="field"><label>Durée</label><select class="select" name="duree_mois" id="duree"><option value="6">6 mois — CQP</option><option value="10">10 mois — DQP</option></select></div>
          <div class="field"><label>Date d'inscription *</label><input class="input" type="date" name="date_inscription" required value="${esc(s.date_inscription || iso())}"></div>
          <div class="field"><label>Statut</label><select class="select" name="statut">${Object.entries(STATUTS_ETUDIANT).map(([k, v]) => `<option value="${k}" ${s.statut === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
          <div class="field"><label>Observations</label><input class="input" name="observations" value="${esc(s.observations || '')}"></div>
          <div class="full" id="fees"></div>
      </div></div>
      <div class="form-section"><h4><i class="fa-solid fa-folder-open c-primary"></i> Composition du dossier d'inscription <span class="tag" id="dossier-count"></span></h4>
        <div class="dossier-grid">${PIECES_DOSSIER.filter(x => !x.frais).map(x => `<label class="dossier-item"><input type="checkbox" data-piece="${x.key}" ${s.dossier?.[x.key] ? 'checked' : ''}><i class="fa-solid ${x.icon}"></i><span>${esc(x.label)}</span></label>`).join('')}
          <div class="dossier-item ${poloPaid(s, data) ? 'ok' : ''}" id="polo-state"><i class="fa-solid fa-shirt"></i><span>Polo C-Tech (<b class="polo-amt">5 000</b> FCFA) — ${poloPaid(s, data) ? '<b class="c-success">payés</b>' : isNew && can('encaissements', 'c') ? 'à encaisser ci-dessous' : '<b class="c-danger">non payés</b> (Encaissements → type « Frais de polo »)'}</span></div></div>
        <div class="flex mt-1" style="gap:.5rem"><button type="button" class="btn btn-sm btn-ghost" id="all-pieces"><i class="fa-solid fa-check-double"></i> Tout est fourni</button></div></div>
      ${isNew && can('encaissements', 'c') ? `<div class="form-section"><h4>Encaissement des frais</h4>
        <div class="flex flex-wrap"><label class="switch"><input type="checkbox" id="pay-now" checked><span></span></label><label for="pay-now" class="small bold">Encaisser maintenant</label>
        <select class="select" id="pay-mode" style="width:auto">${Object.entries(MODES_PAIEMENT).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('')}</select>
        <label class="flex small"><input type="checkbox" id="pay-month1"> + 1ʳᵉ mensualité</label>
        <label class="flex small"><input type="checkbox" id="pay-polo" checked> + Polo C-Tech (<span class="polo-amt">5 000</span> FCFA)</label></div></div>` : ''}
    </div>`,
    onMount(form) {
      const secSel = form.querySelector('#secteur'), filSel = form.querySelector('#filiere'), dur = form.querySelector('#duree');
      const fill = () => {
        const list = data.filieres.filter(f => f.secteur_id === secSel.value && (f.actif !== false || f.id === s.filiere_id)).sort((a, b) => a.nom.localeCompare(b.nom));
        filSel.innerHTML = `<option value="">Choisir…</option>${options(list, s.filiere_id)}`;
        updateFees();
      };
      const updateFees = () => {
        const fil = data.dctx.filieres[filSel.value];
        if (fil && (!s.duree_mois || filSel.value !== s.filiere_id)) dur.value = String(fil.duree_mois);
        else if (s.duree_mois) dur.value = String(s.duree_mois);
        const f = fil ? studentFees({ filiere_id: fil.id, duree_mois: Number(dur.value) }, data.dctx) : null;
        form.querySelector('#fees').innerHTML = f ? `<div class="price-row">
          <div class="price-pill"><span>Inscription</span><b>${fcfa(f.ins)}</b></div><div class="price-pill"><span>Mensualité</span><b>${fcfa(f.men)}</b></div>
          <div class="price-pill" style="border-color:var(--primary)"><span>Coût total (${f.duree} mois)</span><b class="c-primary">${fcfa(f.total)}</b></div></div>` : '';
      };
      secSel.onchange = fill; filSel.onchange = updateFees; dur.onchange = () => { s.duree_mois = Number(dur.value); updateFees(); };
      fill();
      form.querySelector('#photo').onchange = async e => {
        const file = e.target.files[0]; if (!file) return;
        photo = await readFileAsDataURL(file, 400);
        form.querySelector('#ph').innerHTML = avatar('', photo, 'lg'); form.querySelector('#rm-photo').classList.remove('hidden');
      };
      form.querySelector('#rm-photo').onclick = () => { photo = null; form.querySelector('#ph').innerHTML = avatar(form.nom.value + ' ' + form.prenom.value, null, 'lg'); };
      const count = () => { const n = form.querySelectorAll('[data-piece]:checked').length + (poloPaid(s, data) || form.querySelector('#pay-polo')?.checked ? 1 : 0); form.querySelector('#dossier-count').textContent = `${n} / ${PIECES_DOSSIER.length}`; };
      form.querySelectorAll('[data-piece], #pay-polo').forEach(c => c.addEventListener('change', count));
      form.querySelector('#all-pieces').onclick = () => { form.querySelectorAll('[data-piece]').forEach(c => { c.checked = true; }); count(); };
      count();
      const ageF = () => { const d = form.querySelector('#dn').value; form.querySelector('#age').textContent = d ? `Âge : ${ageOf(d)} ans` : ''; };
      form.querySelector('#dn').addEventListener('change', ageF); ageF();
      store.settings().then(st => form.querySelectorAll('.polo-amt').forEach(x => { x.textContent = num(st.frais_polo || 5000); }));
    },
    async onSubmit(form) {
      const v = formData(form);
      if (sites.length === 1) v.site_id = sites[0].id;
      v.nom = v.nom.toUpperCase(); v.duree_mois = Number(v.duree_mois);
      const site = data.dctx.sites[v.site_id];
      if (isNew) {
        v.matricule = nextMatricule(site, data.allStudents, parseDate(v.date_inscription));
        if (data.allStudents.some(x => normalize(fullName(x)) === normalize(`${v.nom} ${v.prenom}`) && x.telephone === v.telephone))
          throw new Error('Un étudiant avec ce nom et ce téléphone existe déjà.');
      }
      v.dossier = { ...(s.dossier || {}) };
      form.querySelectorAll('[data-piece]').forEach(c => { v.dossier[c.dataset.piece] = c.checked; });
      if (photo && photo.startsWith('data:')) v.photo = await store.uploadPhoto(`etudiants/${v.matricule || s.matricule}.jpg`, photo);
      else v.photo = photo;
      let saved;
      if (isNew) {
        saved = await store.insert('students', v, `Inscription ${v.nom} ${v.prenom}`);
        const payNow = form.querySelector('#pay-now')?.checked;
        if (payNow) {
          const f = studentFees(saved, data.dctx); const mode = form.querySelector('#pay-mode').value;
          const pays = [{ type: 'inscription', montant: f.ins, mois_index: null }];
          if (form.querySelector('#pay-month1').checked) pays.push({ type: 'mensualite', montant: f.men, mois_index: 1 });
          if (form.querySelector('#pay-polo').checked) pays.push({ type: 'polo', montant: (await store.settings()).frais_polo || 5000, mois_index: null });
          const all = await store.all('payments');
          let n = 0; const created = [];
          for (const p of pays) {
            const recu = nextNumber([...all, ...created], 'recu_no', 'R');
            created.push(await store.insert('payments', { ...p, recu_no: recu, student_id: saved.id, site_id: saved.site_id, mode, date_paiement: iso(), encaisse_par: me().nom_complet }, `Encaissement ${p.type} ${saved.nom}`));
            n++;
          }
          toast(`Inscription enregistrée · ${n} encaissement(s)`);
          const sites = await store.all('sites');
          printPrompt(saved, created, data, sites);
        } else toast('Inscription enregistrée');
      } else {
        saved = await store.update('students', s.id, v, `Dossier ${v.nom} ${v.prenom}`);
        toast('Dossier mis à jour');
      }
      await onDone?.(saved);
    },
  });
}

async function printPrompt(st, payments, data, sites) {
  const ok = await confirmDialog({ title: 'Imprimer les reçus ?', message: `Matricule attribué : <b>${esc(st.matricule)}</b><br>Code d'accès à l'espace étudiant : <b>${esc(st.code_acces || '—')}</b>`, confirmLabel: 'Imprimer', cancelLabel: 'Plus tard', tone: 'success', icon: 'fa-print' });
  if (ok) printHTML((await Promise.all(payments.map(p => receiptHTML(p, st, data.dctx, payments)))).join('<div style="page-break-after:always"></div>'));
  if (await confirmDialog({ title: 'Imprimer le formulaire d\'inscription ?', message: 'Formulaire officiel pré-rempli, à faire signer par l\'apprenant(e).', confirmLabel: 'Imprimer', cancelLabel: 'Plus tard', tone: 'primary', icon: 'fa-file-lines' })) studentDocument('fiche', st);
}

export function ageOf(d, ref = new Date()) {
  const b = parseDate(d); if (!b) return null;
  let a = ref.getFullYear() - b.getFullYear(); if (ref.getMonth() < b.getMonth() || (ref.getMonth() === b.getMonth() && ref.getDate() < b.getDate())) a--; return a;
}

/** Frais de polo réglés ? (encaissement de type « polo ») */
function poloPaid(s, data) {
  return !!s?.id && (data.payments || []).some(p => p.student_id === s.id && p.type === 'polo' && (p.montant - (p.montant_rembourse || 0)) > 0);
}
/** Pièces du dossier fournies */
export function dossierState(s, payments = []) {
  const polo = payments.some(p => p.student_id === s.id && p.type === 'polo' && (p.montant - (p.montant_rembourse || 0)) > 0);
  const items = PIECES_DOSSIER.map(x => ({ ...x, ok: x.frais ? polo : !!s.dossier?.[x.key] }));
  return { items, n: items.filter(x => x.ok).length, total: items.length, complet: items.every(x => x.ok) };
}

/* =========================== DOSSIER ÉTUDIANT =========================== */
async function renderProfile({ el, app, query }, id) {
  let data = await load(app);
  const [evaluations, grades, settings] = await Promise.all([store.all('evaluations'), store.all('grades'), store.settings()]);
  const s = data.allStudents.find(x => x.id === id);
  if (!s || (app.site && s.site_id !== app.site && false)) { el.innerHTML = `<div class="card">${empty('Étudiant introuvable ou accès non autorisé', 'fa-user-slash', '<a class="btn btn-primary" href="#/inscription">Retour à la liste</a>')}</div>`; return; }
  const b = studentBalance(s, data.payments, data.dctx);
  const fil = data.dctx.filieres[s.filiere_id]; const sec = fil && data.dctx.secteurs[fil.secteur_id];
  const ses = data.dctx.sessions[s.session_id]; const site = data.dctx.sites[s.site_id];
  const st = STATUTS_ETUDIANT[s.statut]; const bs = BALANCE_STATES[b.state];
  const evById = Object.fromEntries(evaluations.map(e => [e.id, e]));
  const myGrades = grades.filter(g => g.student_id === s.id).map(g => ({ ...g, e: evById[g.evaluation_id] })).filter(g => g.e).sort((a, c) => a.e.date.localeCompare(c.e.date));
  const avg = studentAverage(s.id, grades, evById);
  let tab = query.tab || 'paiements';

  // Échéancier
  const start = parseDate(ses?.date_debut || s.date_inscription);
  const paidMonths = new Map();
  b.payments.filter(p => p.type === 'mensualite').forEach(p => paidMonths.set(p.mois_index, (paidMonths.get(p.mois_index) || 0) + p.montant));
  let pool = b.paid - b.ins; // répartition chronologique des montants mensuels
  const schedule = Array.from({ length: b.duree }, (_, i) => {
    const m = addMonths(start, i); const covered = Math.max(0, Math.min(b.men, pool)); pool -= b.men;
    const due = i < b.monthsDue;
    return { n: i + 1, label: `${MONTHS[m.getMonth()]} ${m.getFullYear()}`, covered, state: covered >= b.men ? 'paye' : covered > 0 ? 'partiel' : due ? 'du' : 'avenir' };
  });
  const schedState = { paye: ['Payé', 'success'], partiel: ['Partiel', 'warning'], du: ['Impayé', 'danger'], avenir: ['À venir', 'primary'] };

  el.innerHTML = `
    <div class="page-head"><div><p class="eyebrow"><a href="#/inscription"><i class="fa-solid fa-arrow-left"></i> Inscription</a> / Dossier étudiant</p><h1>${esc(fullName(s))}</h1></div>
      <div class="page-actions">
        <button class="btn btn-ghost" id="card"><i class="fa-regular fa-id-card"></i> Carte étudiant</button>
        <button class="btn btn-ghost" id="docs"><i class="fa-solid fa-print"></i> Documents <i class="fa-solid fa-chevron-down small"></i></button>
        ${can('inscriptions', 'u') ? '<button class="btn btn-ghost" id="edit"><i class="fa-solid fa-pen"></i> Modifier</button>' : ''}
        ${can('encaissements', 'c') && b.remaining > 0 ? '<button class="btn btn-primary" id="pay"><i class="fa-solid fa-circle-arrow-down"></i> Encaisser</button>' : ''}
      </div></div>
    <div class="grid" style="grid-template-columns:minmax(0,1fr) minmax(0,2fr)" id="pgrid">
      <div class="stack">
        <div class="card">
          <div class="profile-head">${avatar(fullName(s), s.photo, 'lg')}<div class="grow"><h2>${esc(fullName(s))}</h2><p class="muted small">${esc(s.matricule)}</p>
            <div class="flex flex-wrap mt-1" style="gap:.4rem">${badge(st.label, st.tone)} ${badge(bs.label, bs.tone)}</div></div></div>
          <div class="info-grid mt-3">
            <div><span>Filière</span><b>${esc(fil?.nom || '—')}</b></div><div><span>Secteur</span><b style="color:${sec?.couleur}">${esc(sec?.nom || '—')}</b></div>
            <div><span>Site</span><b>${esc(site?.nom || '')} · ${esc(site?.ville || '')}</b></div><div><span>Session</span><b>${esc(ses?.nom || '—')}</b></div>
            <div><span>Durée</span><b>${s.duree_mois} mois (${s.duree_mois >= 10 ? 'DQP' : 'CQP'})</b></div><div><span>Inscrit le</span><b>${fdate(s.date_inscription)}</b></div>
            <div><span>Téléphone</span><b><a href="tel:${esc(s.telephone)}">${esc(s.telephone || '—')}</a></b></div><div><span>Email</span><b>${esc(s.email || '—')}</b></div>
            <div><span>Né(e) le</span><b>${fdate(s.date_naissance)} ${s.lieu_naissance ? 'à ' + esc(s.lieu_naissance) : ''}</b></div><div><span>Niveau</span><b>${esc(s.niveau_etude || '—')}</b></div>
            <div><span>Adresse</span><b>${esc(s.adresse || '—')}</b></div><div><span>Tuteur</span><b>${esc(s.tuteur_nom || '—')}<br><span class="small muted">${esc(s.tuteur_telephone || '')}</span></b></div>
          </div>
          ${s.observations ? `<p class="small mt-2 muted"><i class="fa-regular fa-note-sticky"></i> ${esc(s.observations)}</p>` : ''}
          ${s.telephone ? `<a class="btn btn-soft btn-block mt-2" target="_blank" rel="noopener" href="https://wa.me/${s.telephone.replace(/\D/g, '')}?text=${encodeURIComponent(`Bonjour ${s.prenom}, ici l'Institut C-Tech.` + (b.arrears > 0 ? ` Nous vous rappelons qu'un montant de ${num(b.arrears)} FCFA reste dû sur votre scolarité.` : ''))}"><i class="fa-brands fa-whatsapp"></i> Contacter sur WhatsApp</a>` : ''}
        </div>
        <div class="card"><div class="card-head"><h3>Scolarité</h3><span class="small muted">${Math.round(b.paid / (b.total || 1) * 100)}%</span></div>
          <div class="progress lg striped"><span style="width:${Math.min(100, b.paid / (b.total || 1) * 100)}%;background-color:${bs.color}"></span></div>
          <div class="info-grid mt-2"><div><span>Coût total</span><b>${fcfa(b.total)}</b></div><div><span>Payé</span><b class="c-success">${fcfa(b.paid)}</b></div>
          <div><span>Reste à payer</span><b>${fcfa(b.remaining)}</b></div><div><span>Impayé à ce jour</span><b class="${b.arrears ? 'c-danger' : ''}">${fcfa(b.arrears)}</b></div></div></div>
      </div>
      <div class="card solid">
        <div class="tabs">${[['paiements', 'fa-wallet', 'Paiements'], ['echeancier', 'fa-calendar-days', 'Échéancier'], ['notes', 'fa-file-pen', 'Notes & évaluations'], ['dossier', 'fa-folder-open', `Dossier ${dossierState(s, data.payments).n}/${PIECES_DOSSIER.length}`]].map(([k, i, l]) => `<button data-t="${k}" class="${tab === k ? 'active' : ''}"><i class="fa-solid ${i}"></i> ${l}</button>`).join('')}</div>
        <div id="tab"></div>
      </div>
    </div>`;
  if (innerWidth < 1100) el.querySelector('#pgrid').style.gridTemplateColumns = '1fr';

  const drawTab = () => {
    el.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('active', x.dataset.t === tab));
    const box = el.querySelector('#tab');
    if (tab === 'paiements') {
      const list = [...b.payments].sort((a, c) => c.date_paiement.localeCompare(a.date_paiement));
      box.innerHTML = list.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Reçu</th><th>Date</th><th>Objet</th><th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
        ${list.map(p => `<tr><td class="cell-main"><b>${esc(p.recu_no)}</b></td><td data-label="Date">${fdate(p.date_paiement)}</td>
          <td data-label="Objet">${p.type === 'mensualite' ? `Mensualité n°${p.mois_index || '?'}` : esc({ inscription: 'Frais d\'inscription', examen: 'Frais d\'examen', diplome: 'Frais de diplôme', tenue: 'Tenue / badge', polo: 'Frais de polo' }[p.type] || p.libelle || p.type)}</td>
          <td data-label="Mode">${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}</td><td data-label="Montant" class="text-right bold">${fcfa(p.montant)}</td>
          <td><div class="actions"><button class="icon-btn sm" data-print="${p.id}" title="Imprimer le reçu" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button></div></td></tr>`).join('')}
        </tbody></table></div>` : empty('Aucun paiement enregistré', 'fa-wallet');
    }
    if (tab === 'echeancier') {
      box.innerHTML = `<div class="grid grid-auto" style="grid-template-columns:repeat(auto-fill,minmax(11rem,1fr));gap:.75rem">
        <div class="task-card" style="background:var(--success-100)"><b>Inscription</b><p>${fcfa(b.ins)}</p>${badge(b.paid >= b.ins ? 'Payé' : 'Impayé', b.paid >= b.ins ? 'success' : 'danger')}</div>
        ${schedule.map(m => `<div class="task-card" style="background:var(--${schedState[m.state][1]}-100, var(--primary-50))"><b>Mois ${m.n}</b><p style="text-transform:capitalize">${m.label} · ${num(m.covered)}/${num(b.men)}</p>${badge(schedState[m.state][0], schedState[m.state][1])}</div>`).join('')}
      </div>`;
    }
    if (tab === 'dossier') {
      const d = dossierState(s, data.payments); const edit = can('inscriptions', 'u');
      box.innerHTML = `<div class="flex between flex-wrap mb-2"><div class="price-pill"><span>Pièces et fournitures</span><b class="${d.complet ? 'c-success' : 'c-warning'}">${d.n} / ${d.total} ${d.complet ? '· dossier complet' : '· incomplet'}</b></div>
        <div class="price-pill"><span>Code d'accès espace étudiant</span><b>${esc(s.code_acces || '—')}</b></div></div>
        <div class="progress mb-2"><span style="width:${d.n / d.total * 100}%;background:${d.complet ? 'var(--success)' : 'var(--warning)'}"></span></div>
        <div class="dossier-grid">${d.items.map(x => x.frais
          ? `<div class="dossier-item ${x.ok ? 'ok' : ''}"><i class="fa-solid ${x.icon}"></i><span>${esc(x.label)} — ${x.ok ? '<b class="c-success">payés</b>' : `<b class="c-danger">non payés</b>${can('encaissements', 'c') ? ' <button class="btn btn-sm btn-soft" id="pay-polo">Encaisser</button>' : ''}`}</span></div>`
          : `<label class="dossier-item ${x.ok ? 'ok' : ''}"><input type="checkbox" data-dpiece="${x.key}" ${x.ok ? 'checked' : ''} ${edit ? '' : 'disabled'}><i class="fa-solid ${x.icon}"></i><span>${esc(x.label)}</span></label>`).join('')}</div>`;
      box.querySelectorAll('[data-dpiece]').forEach(c => c.onchange = async () => {
        try { s.dossier = { ...(s.dossier || {}), [c.dataset.dpiece]: c.checked }; await store.update('students', s.id, { dossier: s.dossier }); toast(c.checked ? 'Pièce reçue' : 'Pièce retirée'); drawTab(); el.querySelector('[data-t=dossier]').innerHTML = `<i class="fa-solid fa-folder-open"></i> Dossier ${dossierState(s, data.payments).n}/${PIECES_DOSSIER.length}`; }
        catch (e) { toast(e.message, 'error'); c.checked = !c.checked; }
      });
      box.querySelector('#pay-polo')?.addEventListener('click', () => openPaymentForm({ student: s, preset: 'polo', onDone: () => app.refresh() }));
    }
    if (tab === 'notes') {
      box.innerHTML = myGrades.length ? `<div class="flex flex-wrap mb-2">${avg ? `<div class="price-pill"><span>Moyenne générale</span><b class="${avg.moyenne >= 10 ? 'c-success' : 'c-danger'}">${avg.moyenne.toFixed(2)} / 20</b></div><div class="price-pill"><span>Mention</span><b>${avg.mention}</b></div>` : ''}<div class="price-pill"><span>Évaluations</span><b>${myGrades.length}</b></div></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Évaluation</th><th>Type</th><th>Date</th><th>Coef.</th><th class="text-right">Note</th></tr></thead><tbody>
        ${myGrades.map(g => { const t = TYPES_EVALUATION[g.e.type]; return `<tr><td class="cell-main"><b>${esc(g.e.titre)}</b><div class="small muted">${esc(g.e.module)}</div></td><td data-label="Type">${badge(t.label, t.tone, true)}</td><td data-label="Date">${fdate(g.e.date)}</td><td data-label="Coef.">${g.e.coefficient}</td><td data-label="Note" class="text-right bold ${g.note >= g.e.bareme / 2 ? 'c-success' : 'c-danger'}">${g.note} / ${g.e.bareme}</td></tr>`; }).join('')}
        </tbody></table></div>` : empty('Aucune note pour le moment', 'fa-file-pen');
    }
  };
  drawTab();

  el.addEventListener('click', async e => {
    const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; drawTab(); }
    const pr = e.target.closest('[data-print]');
    if (pr) { const p = b.payments.find(x => x.id === pr.dataset.print); printHTML(await receiptHTML(p, s, data.dctx, b.payments)); }
  });
  el.querySelector('#edit')?.addEventListener('click', () => openStudentForm(s, data, app, () => app.refresh()));
  el.querySelector('#pay')?.addEventListener('click', () => openPaymentForm({ student: s, onDone: () => app.refresh() }));
  el.querySelector('#card').onclick = () => studentDocument('carte', s);
  el.querySelector('#docs').onclick = e => studentDocsMenu(e.currentTarget, s);
}
