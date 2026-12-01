// Rapports financiers (caisse) : quotidien, hebdomadaire, mensuel, annuel ou personnalisé.
// Les chiffres sont calculés automatiquement puis figés à l'enregistrement ; un rapport validé n'est plus modifiable.
import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, iso, fdate, fcfa, num, sum, parseDate, MONTHS, DAYS, numberToFrench, byId, options } from '../utils.js';
import { toast, formModal, confirmDialog, empty, printHTML, badge } from '../ui.js';
import { officialPage } from '../docs.js';
import { fullName, partDG } from '../domain.js';
import { TYPES_ENCAISSEMENT, MODES_PAIEMENT, CATEGORIES_DEPENSE } from '../data/catalog.js';

const TYPES = {
  quotidien: { label: 'Quotidien', icon: 'fa-calendar-day', tone: 'primary' },
  hebdomadaire: { label: 'Hebdomadaire', icon: 'fa-calendar-week', tone: 'info' },
  mensuel: { label: 'Mensuel', icon: 'fa-calendar', tone: 'accent' },
  annuel: { label: 'Annuel', icon: 'fa-calendar-check', tone: 'violet' },
  personnalise: { label: 'Personnalisé', icon: 'fa-sliders', tone: 'warning' },
};
const LIST_LIMIT = 400; // nombre max. d'opérations détaillées conservées dans un rapport

const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const dmy = s => fdate(s, { day: '2-digit', month: '2-digit', year: 'numeric' });

/** Période d'un rapport à partir d'une date de référence */
export function periodFor(type, ref, from, to) {
  const d = parseDate(ref || iso());
  if (type === 'quotidien') return [iso(d), iso(d)];
  if (type === 'hebdomadaire') { const m = addDays(d, -((d.getDay() + 6) % 7)); return [iso(m), iso(addDays(m, 6))]; }
  if (type === 'mensuel') return [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(new Date(d.getFullYear(), d.getMonth() + 1, 0))];
  if (type === 'annuel') return [`${d.getFullYear()}-01-01`, `${d.getFullYear()}-12-31`];
  return [from || iso(d), to || from || iso(d)];
}

function periodLabel(type, from, to) {
  const d = parseDate(from);
  if (type === 'quotidien') return `du ${DAYS[d.getDay()].toLowerCase()} ${fdate(from, { day: '2-digit', month: 'long', year: 'numeric' })}`;
  if (type === 'hebdomadaire') return `de la semaine du ${dmy(from)} au ${dmy(to)}`;
  if (type === 'mensuel') return `du mois ${/^[aeiou]/i.test(MONTHS[d.getMonth()]) ? 'd\'' : 'de '}${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  if (type === 'annuel') return `de l'année ${d.getFullYear()}`;
  return `du ${dmy(from)} au ${dmy(to)}`;
}

export async function render({ el, app }) {
  const [sites, settings] = await Promise.all([store.all('sites'), store.settings()]);
  const S = byId(sites);
  const mySite = me().site_id;
  const siteChoices = isSuper() ? sites : sites.filter(s => s.id === mySite);
  const state = { type: '', year: String(new Date().getFullYear()), statut: '' };
  const siteLabel = id => (id ? S[id]?.nom || id : 'Tous les sites');

  let D = {};
  const load = async () => {
    const [rapports, payments, expenses, students, pointages] = await store.many('rapports', 'payments', 'expenses', 'students', 'pointages');
    let fonds = []; try { fonds = await store.all('fonds_dg_transferts'); } catch { /* droit non accordé */ }
    D = { rapports, payments, expenses, students, pointages, fonds, st: byId(students) };
  };
  await load();

  /* ----------------------------- Calcul ----------------------------- */
  function compute({ from, to, site_id, type }) {
    const inSite = r => !site_id || r.site_id === site_id;
    const P = D.payments.filter(inSite), E = D.expenses.filter(inSite);
    const pIn = P.filter(p => p.date_paiement >= from && p.date_paiement <= to);
    const eIn = E.filter(e => e.date_depense >= from && e.date_depense <= to);
    const ouverture = sum(P.filter(p => p.date_paiement < from), p => p.montant - partDG(p)) - sum(E.filter(e => e.date_depense < from), e => e.montant);
    const enc = sum(pIn, p => p.montant), dec = sum(eIn, e => e.montant), dg = sum(pIn, partDG);
    const F = D.fonds.filter(inSite);
    const fondsAvant = sum(P.filter(p => p.date_paiement < from), partDG) - sum(F.filter(t => t.date_transfert < from), t => t.montant);
    const trIn = sum(F.filter(t => t.date_transfert >= from && t.date_transfert <= to), t => t.montant);
    const group = (rows, key, val) => { const o = {}; rows.forEach(r => { const k = key(r) || 'autre'; o[k] = (o[k] || 0) + val(r); }); return o; };
    const espIn = sum(pIn.filter(p => p.mode === 'especes'), p => p.montant - partDG(p)), espOut = sum(eIn.filter(e => e.mode === 'especes'), e => e.montant);
    // ventilation par jour (≤ 31 j), par mois (annuel) et par site (tous les sites)
    const span = (parseDate(to) - parseDate(from)) / 86400000;
    const bucket = span > 62 ? r => (r.date_paiement || r.date_depense).slice(0, 7) : r => (r.date_paiement || r.date_depense);
    const timeline = {};
    pIn.forEach(p => { const k = bucket(p); (timeline[k] ||= { enc: 0, dec: 0 }).enc += p.montant; });
    eIn.forEach(e => { const k = bucket(e); (timeline[k] ||= { enc: 0, dec: 0 }).dec += e.montant; });
    const parSite = site_id ? null : Object.fromEntries(sites.map(s => [s.id, { enc: sum(pIn.filter(p => p.site_id === s.id), p => p.montant), dec: sum(eIn.filter(e => e.site_id === s.id), e => e.montant) }]).filter(([, v]) => v.enc || v.dec));
    const ops = [
      ...pIn.map(p => ({ s: 'E', d: p.date_paiement, n: p.recu_no, l: p.student_id ? fullName(D.st[p.student_id] || {}) || 'Étudiant' : (p.payeur || p.libelle || 'Recette'), o: `${TYPES_ENCAISSEMENT[p.type] || p.type}${p.mois_index ? ' n°' + p.mois_index : ''}`, m: p.mode, v: p.montant, c: p.created_at })),
      ...eIn.map(e => ({ s: 'D', d: e.date_depense, n: e.piece_no, l: e.beneficiaire || '', o: e.libelle, m: e.mode, v: e.montant, c: e.created_at })),
    ].sort((a, b) => (a.d + (a.c || '')).localeCompare(b.d + (b.c || '')));
    const inscrits = D.students.filter(s => inSite(s) && s.date_inscription >= from && s.date_inscription <= to).length;
    const ptIn = D.pointages.filter(p => inSite(p) && p.date >= from && p.date <= to);
    return {
      solde_ouverture: ouverture, total_encaissements: enc, total_decaissements: dec, solde_cloture: ouverture + enc - dg - dec,
      especes_theoriques: espIn - espOut,
      donnees: {
        nb_encaissements: pIn.length, nb_decaissements: eIn.length,
        fonds_dg: { part: dg, report: fondsAvant, transferts: trIn, solde: fondsAvant + dg - trIn },
        enc_par_type: group(pIn, p => p.type, p => p.montant), enc_par_mode: group(pIn, p => p.mode, p => p.montant),
        dec_par_categorie: group(eIn, e => e.categorie, e => e.montant), dec_par_mode: group(eIn, e => e.mode, e => e.montant),
        especes_entrees: espIn, especes_sorties: espOut,
        chronologie: timeline, chronologie_mois: span > 62, par_site: parSite,
        operations: ops.length <= LIST_LIMIT ? ops : null, nb_operations: ops.length,
        nouveaux_inscrits: inscrits, pointages: { nb: ptIn.length, montant: sum(ptIn, p => p.montant), paye: sum(ptIn.filter(p => p.statut === 'paye'), p => p.montant) },
        calcule_le: new Date().toISOString(), type,
      },
    };
  }

  /* ----------------------------- Liste ----------------------------- */
  function draw() {
    let rows = D.rapports.filter(r => (!app.site || r.site_id === app.site || (!r.site_id && isSuper())) && r.date_debut.startsWith(state.year));
    if (state.type) rows = rows.filter(r => r.type === state.type);
    if (state.statut) rows = rows.filter(r => r.statut === state.statut);
    rows.sort((a, b) => b.date_debut.localeCompare(a.date_debut) || (b.created_at || '').localeCompare(a.created_at || ''));
    const years = [...new Set([String(new Date().getFullYear()), ...D.rapports.map(r => r.date_debut.slice(0, 4))])].sort().reverse();
    const canC = can('rapports', 'c');

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Finances · rapports de caisse et de gestion</p><h1>Rapports financiers</h1></div>
        <div class="page-actions">${canC ? Object.entries(TYPES).filter(([k]) => k !== 'personnalise').map(([k, t]) => `<button class="btn ${k === 'quotidien' ? 'btn-primary' : 'btn-ghost'}" data-new="${k}"><i class="fa-solid ${t.icon}"></i> ${t.label}</button>`).join('') + '<button class="btn btn-ghost" data-new="personnalise" title="Période personnalisée"><i class="fa-solid fa-sliders"></i></button>' : ''}</div></div>
      <div class="list-item mb-2" style="background:var(--warning-100);border-color:transparent"><i class="fa-solid fa-lock c-warning"></i>
        <span class="grow small">Règle de sécurité : <b>un encaissement, un décaissement ou un pointage ne peut plus être modifié ni supprimé 6 heures après son enregistrement</b>. En cas d'erreur, enregistrez une opération de régularisation et mentionnez-la dans les observations du rapport.</span></div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="segmented" role="tablist"><button data-t="" class="${!state.type ? 'active' : ''}">Tous</button>${Object.entries(TYPES).map(([k, t]) => `<button data-t="${k}" class="${state.type === k ? 'active' : ''}">${t.label}</button>`).join('')}</div>
          <select class="select" id="f-year" aria-label="Année">${years.map(y => `<option ${y === state.year ? 'selected' : ''}>${y}</option>`).join('')}</select>
          <select class="select" id="f-st" aria-label="Statut"><option value="">Tous les statuts</option><option value="brouillon" ${state.statut === 'brouillon' ? 'selected' : ''}>Brouillons</option><option value="valide" ${state.statut === 'valide' ? 'selected' : ''}>Validés</option></select>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Rapport</th><th>Type</th><th>Site</th><th class="text-right">Encaissements</th><th class="text-right">Décaissements</th><th class="text-right">Solde de clôture</th><th>Caisse</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map(r => { const t = TYPES[r.type]; const editable = r.statut !== 'valide' || isSuper();
            return `<tr><td class="cell-main"><b>${esc(r.titre)}</b><div class="tiny muted">${esc(r.numero || '')} · ${esc(r.redige_par || '')}</div></td>
            <td data-label="Type">${badge(t.label, t.tone, true)}</td><td data-label="Site" class="small">${esc(siteLabel(r.site_id))}</td>
            <td data-label="Encaissements" class="text-right c-success">${num(r.total_encaissements)}</td>
            <td data-label="Décaissements" class="text-right c-danger">${num(r.total_decaissements)}</td>
            <td data-label="Solde" class="text-right bold">${num(r.solde_cloture)}</td>
            <td data-label="Caisse" class="small">${r.especes_comptees != null ? (Number(r.ecart) === 0 ? '<span class="c-success"><i class="fa-solid fa-check"></i> Juste</span>' : `<span class="c-danger">Écart ${num(r.ecart)}</span>`) : '<span class="muted">Non comptée</span>'}</td>
            <td data-label="Statut">${r.statut === 'valide' ? `${badge('Validé', 'success')}<div class="tiny muted">${esc(r.valide_par || '')}</div>` : badge('Brouillon', 'warning')}</td>
            <td><div class="actions">
              <button class="icon-btn sm" data-print="${r.id}" title="Voir / imprimer" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
              ${editable && can('rapports', 'u') ? `<button class="icon-btn sm" data-edit="${r.id}" title="Modifier" aria-label="Modifier"><i class="fa-solid fa-pen"></i></button>` : ''}
              ${r.statut !== 'valide' && can('rapports', 'u') ? `<button class="btn btn-sm btn-soft" data-valid="${r.id}">Valider</button>` : ''}
              ${r.statut === 'valide' && isSuper() ? `<button class="btn btn-sm btn-ghost" data-reopen="${r.id}" title="Repasser en brouillon">Rouvrir</button>` : ''}
              ${editable && can('rapports', 'd') ? `<button class="icon-btn sm" data-del="${r.id}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}
            </div></td></tr>`; }).join('')}
          </tbody></table></div>` : empty('Aucun rapport pour cette sélection', 'fa-file-invoice-dollar', canC ? '<button class="btn btn-primary" data-new="quotidien">Créer le rapport du jour</button>' : '')}
      </div>`;

    el.querySelectorAll('[data-new]').forEach(b => b.onclick = () => form({ type: b.dataset.new }));
    el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { state.type = b.dataset.t; draw(); });
    el.querySelector('#f-year').onchange = e => { state.year = e.target.value; draw(); };
    el.querySelector('#f-st').onchange = e => { state.statut = e.target.value; draw(); };
    const find = id => D.rapports.find(r => r.id === id);
    el.querySelectorAll('[data-print]').forEach(b => b.onclick = () => printReport(find(b.dataset.print)));
    el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(find(b.dataset.edit)));
    el.querySelectorAll('[data-valid]').forEach(b => b.onclick = () => validate(find(b.dataset.valid)));
    el.querySelectorAll('[data-reopen]').forEach(b => b.onclick = async () => {
      const r = find(b.dataset.reopen);
      if (!(await confirmDialog({ title: 'Rouvrir ce rapport ?', message: `<b>${esc(r.titre)}</b> repassera en brouillon et pourra être modifié.`, confirmLabel: 'Rouvrir', tone: 'warning', icon: 'fa-lock-open' }))) return;
      try { await store.update('rapports', r.id, { statut: 'brouillon', valide_par: null, valide_le: null }, `Rapport rouvert ${r.numero}`); toast('Rapport rouvert'); await load(); draw(); } catch (e) { toast(e.message, 'error'); }
    });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const r = find(b.dataset.del);
      if (!(await confirmDialog({ title: 'Supprimer ce rapport ?', message: `<b>${esc(r.titre)}</b><br>Les opérations financières ne sont pas affectées.`, confirmLabel: 'Supprimer' }))) return;
      try { await store.remove('rapports', r.id, `Rapport ${r.numero}`, r.site_id); toast('Rapport supprimé'); await load(); draw(); } catch (e) { toast(e.message, 'error'); }
    });
  }

  async function validate(r) {
    if (r.especes_comptees == null && !(await confirmDialog({ title: 'Caisse non comptée', message: 'Les espèces n\'ont pas été comptées pour ce rapport. Valider quand même ?', confirmLabel: 'Valider', tone: 'warning', icon: 'fa-triangle-exclamation' }))) return;
    if (!(await confirmDialog({ title: 'Valider le rapport ?', message: `<b>${esc(r.titre)}</b><br>Une fois validé, il ne pourra plus être modifié ni supprimé.`, confirmLabel: 'Valider', tone: 'primary', icon: 'fa-check' }))) return;
    try { await store.update('rapports', r.id, { statut: 'valide', valide_par: me().nom_complet, valide_le: new Date().toISOString() }, `Rapport validé ${r.numero}`); toast('Rapport validé'); await load(); draw(); } catch (e) { toast(e.message, 'error'); }
  }

  /* ----------------------------- Formulaire ----------------------------- */
  function form(r) {
    const isNew = !r.id;
    let type = r.type || 'quotidien';
    let calc = null;
    const defSite = r.id ? r.site_id : (app.site || mySite || (isSuper() ? '' : siteChoices[0]?.id));
    formModal({
      title: isNew ? `<i class="fa-solid ${TYPES[type].icon} c-primary"></i> Nouveau rapport` : `Modifier — ${esc(r.titre)}`, size: 'lg',
      submitLabel: 'Enregistrer',
      extraFooter: can('rapports', 'u') ? '<button class="btn btn-soft" type="button" id="save-valid" style="margin-right:auto"><i class="fa-solid fa-check-double"></i> Enregistrer et valider</button>' : '',
      body: `<div class="stack">
        <div class="field"><label>Type de rapport</label><div class="segmented" id="types">${Object.entries(TYPES).map(([k, t]) => `<button type="button" data-type="${k}" class="${k === type ? 'active' : ''}">${t.label}</button>`).join('')}</div></div>
        <div class="form-grid">
          <div class="field" id="ref-field"><label for="r-ref">Date de référence</label><input class="input" type="date" id="r-ref" value="${esc(r.date_debut || iso())}" max="${iso()}"><span class="hint" id="r-period"></span></div>
          <div class="field hidden" id="from-field"><label for="r-from">Du</label><input class="input" type="date" id="r-from" value="${esc(r.date_debut || iso())}"></div>
          <div class="field hidden" id="to-field"><label for="r-to">Au</label><input class="input" type="date" id="r-to" value="${esc(r.date_fin || iso())}"></div>
          <div class="field"><label for="r-site">Site</label><select class="select" id="r-site" ${siteChoices.length === 1 && !isSuper() ? 'disabled' : ''}>${isSuper() ? `<option value="">Tous les sites (consolidé)</option>` : ''}${options(siteChoices, defSite)}</select></div>
        </div>
        <div id="preview"></div>
        <div class="form-section"><h4>Arrêté de caisse (espèces)</h4><div class="form-grid">
          <div class="field"><label>Espèces attendues (mouvements de la période)</label><div class="kpi-value" id="esp-th" style="font-size:1.25rem">—</div><span class="hint">Encaissements en espèces − décaissements en espèces</span></div>
          <div class="field"><label for="r-esp">Espèces comptées en caisse (FCFA)</label><input class="input" type="number" id="r-esp" min="0" step="5" value="${r.especes_comptees ?? ''}" placeholder="Laisser vide si non comptées"><span class="hint" id="r-ecart"></span></div>
        </div></div>
        <div class="field"><label for="r-obs">Observations</label><textarea class="textarea" id="r-obs" rows="3" placeholder="Incidents, régularisations, opérations à signaler, remise de fonds…">${esc(r.observations || '')}</textarea></div>
      </div>`,
      onMount(fm, m) {
        const period = () => {
          if (type === 'personnalise') return [fm.querySelector('#r-from').value, fm.querySelector('#r-to').value];
          return periodFor(type, fm.querySelector('#r-ref').value);
        };
        const site = () => (fm.querySelector('#r-site').disabled ? siteChoices[0]?.id : fm.querySelector('#r-site').value) || null;
        const ecart = () => {
          const v = fm.querySelector('#r-esp').value; const h = fm.querySelector('#r-ecart');
          if (v === '' || !calc) { h.textContent = ''; return; }
          const e = Number(v) - calc.especes_theoriques;
          h.innerHTML = e === 0 ? '<span class="c-success"><i class="fa-solid fa-check"></i> Caisse juste</span>' : `<span class="c-danger">Écart : ${e > 0 ? '+' : ''}${num(e)} FCFA (${e > 0 ? 'excédent' : 'manquant'})</span>`;
        };
        const refresh = () => {
          fm.querySelector('#ref-field').classList.toggle('hidden', type === 'personnalise');
          fm.querySelector('#from-field').classList.toggle('hidden', type !== 'personnalise');
          fm.querySelector('#to-field').classList.toggle('hidden', type !== 'personnalise');
          const [from, to] = period();
          if (!from || !to || to < from) { fm.querySelector('#preview').innerHTML = '<p class="small c-danger">Période invalide.</p>'; calc = null; return; }
          fm.querySelector('#r-period').textContent = `Période : ${dmy(from)}${to !== from ? ' → ' + dmy(to) : ''}`;
          calc = compute({ from, to, site_id: site(), type });
          const d = calc.donnees;
          const dup = D.rapports.find(x => x.id !== r.id && x.type === type && x.date_debut === from && x.date_fin === to && (x.site_id || null) === site());
          fm.querySelector('#preview').innerHTML = `
            ${dup ? `<div class="list-item mb-1" style="background:var(--warning-100)"><i class="fa-solid fa-triangle-exclamation c-warning"></i><span class="grow small">Un rapport existe déjà pour cette période : <b>${esc(dup.titre)}</b> (${dup.statut === 'valide' ? 'validé' : 'brouillon'}).</span></div>` : ''}
            <div class="grid grid-4 kpi-grid" style="gap:.75rem">
              ${mini('Solde d\'ouverture', calc.solde_ouverture, 'info')}${mini('Encaissements', calc.total_encaissements, 'success', `${d.nb_encaissements} opération(s)`)}
              ${mini('Décaissements', calc.total_decaissements, 'danger', `${d.nb_decaissements} opération(s)`)}${mini('Solde de clôture', calc.solde_cloture, 'primary')}
            </div>
            <p class="small mt-1"><i class="fa-solid fa-vault" style="color:var(--violet)"></i> Part Fonds spécial DG de la période : <b>${fcfa(d.fonds_dg.part)}</b> · solde du fonds : ${fcfa(d.fonds_dg.solde)}</p>
            <p class="tiny muted mt-1"><i class="fa-solid fa-rotate"></i> Chiffres calculés le ${new Date().toLocaleString('fr-FR')} — ils seront figés à l'enregistrement.</p>`;
          fm.querySelector('#esp-th').textContent = fcfa(calc.especes_theoriques);
          ecart();
        };
        fm.querySelectorAll('[data-type]').forEach(b => b.onclick = () => { type = b.dataset.type; fm.querySelectorAll('[data-type]').forEach(x => x.classList.toggle('active', x === b)); m.el.querySelector('.modal-head h3').innerHTML = `<i class="fa-solid ${TYPES[type].icon} c-primary"></i> ${isNew ? 'Nouveau rapport' : 'Modifier le rapport'}`; refresh(); });
        ['#r-ref', '#r-from', '#r-to', '#r-site'].forEach(s => fm.querySelector(s).addEventListener('change', refresh));
        fm.querySelector('#r-esp').addEventListener('input', ecart);
        m.el.querySelector('#save-valid')?.addEventListener('click', async () => { fm.dataset.valid = '1'; m.el.querySelector('[data-submit]').click(); });
        fm._calc = () => calc; fm._period = period; fm._site = site;
        refresh();
      },
      async onSubmit(fm) {
        const calcNow = fm._calc(); if (!calcNow) throw new Error('Période invalide.');
        const [from, to] = fm._period(); const site_id = fm._site();
        const valid = fm.dataset.valid === '1'; fm.dataset.valid = '';
        const esp = fm.querySelector('#r-esp').value;
        if (!isSuper() && !site_id) throw new Error('Site requis.');
        const titre = `Rapport ${TYPES[type].label.toLowerCase()} ${periodLabel(type, from, to)} — ${siteLabel(site_id)}`;
        const v = {
          type, date_debut: from, date_fin: to, site_id, titre, ...calcNow,
          especes_comptees: esp === '' ? null : Number(esp), ecart: esp === '' ? null : Number(esp) - calcNow.especes_theoriques,
          observations: fm.querySelector('#r-obs').value.trim() || null,
        };
        if (valid) {
          if (!(await confirmDialog({ title: 'Valider le rapport ?', message: 'Une fois validé, il ne pourra plus être modifié ni supprimé.', confirmLabel: 'Valider', tone: 'primary', icon: 'fa-check' }))) throw new Error('Validation annulée');
          Object.assign(v, { statut: 'valide', valide_par: me().nom_complet, valide_le: new Date().toISOString() });
        }
        let saved;
        if (isNew) {
          const y = from.slice(0, 4);
          const n = D.rapports.filter(x => (x.numero || '').startsWith(`RAP-${y}-`)).map(x => parseInt(x.numero.split('-').pop(), 10) || 0).reduce((a, b) => Math.max(a, b), 0) + 1;
          saved = await store.insert('rapports', { ...v, numero: `RAP-${y}-${String(n).padStart(4, '0')}`, statut: v.statut || 'brouillon', redige_par: me().nom_complet, redige_par_id: store.mode === 'dev' ? null : me().id }, titre);
        } else saved = await store.update('rapports', r.id, v, titre);
        toast(valid ? 'Rapport enregistré et validé' : 'Rapport enregistré');
        await load(); draw();
        if (await confirmDialog({ title: 'Rapport enregistré', message: 'Afficher le rapport pour l\'imprimer ?', confirmLabel: 'Afficher', cancelLabel: 'Plus tard', tone: 'success', icon: 'fa-file-invoice-dollar' })) printReport(saved);
      },
    });
  }

  /* ----------------------------- Document ----------------------------- */
  function printReport(r) {
    const d = r.donnees || {};
    const t2 = (title, obj, labels) => {
      const rows = Object.entries(obj || {}).filter(([, v]) => v).sort((a, b) => b[1] - a[1]);
      const tot = sum(rows, x => x[1]);
      return `<table class="doc-grid"><thead><tr><th>${esc(title)}</th><th style="width:30mm">Montant</th><th style="width:16mm">%</th></tr></thead><tbody>
        ${rows.map(([k, v]) => `<tr><td>${esc(labels(k))}</td><td class="r">${num(v)}</td><td class="c">${tot ? Math.round(v / tot * 100) : 0}</td></tr>`).join('') || '<tr><td colspan="3" class="c">—</td></tr>'}
        <tr class="doc-grp"><td>Total</td><td class="r">${num(tot)}</td><td></td></tr></tbody></table>`;
    };
    const chron = Object.entries(d.chronologie || {}).sort((a, b) => a[0].localeCompare(b[0]));
    const showChron = chron.length > 1;
    const body = `
      ${r.statut !== 'valide' ? '<div class="doc-draft">BROUILLON</div>' : ''}
      <table class="doc-table doc-id"><tr><th>N°</th><td>${esc(r.numero || '')}</td><th>Site</th><td>${esc(siteLabel(r.site_id))}</td></tr>
        <tr><th>Période</th><td>${dmy(r.date_debut)}${r.date_fin !== r.date_debut ? ' → ' + dmy(r.date_fin) : ''}</td><th>Type</th><td>${esc(TYPES[r.type].label)}</td></tr></table>
      <h4 class="doc-h">Synthèse</h4>
      <table class="doc-table doc-total"><tr><th>Solde d'ouverture</th><td>${fcfa(r.solde_ouverture)}</td><th>Encaissements</th><td>${fcfa(r.total_encaissements)}</td></tr>
        <tr><th>Part Fonds spécial DG</th><td>${fcfa(d.fonds_dg?.part || 0)}</td><th>Décaissements</th><td>${fcfa(r.total_decaissements)}</td></tr>
        <tr><th>Solde de clôture (caisse principale)</th><td colspan="3"><b>${fcfa(r.solde_cloture)}</b></td></tr>
        <tr><th>Résultat de la période</th><td colspan="3"><b>${fcfa(r.total_encaissements - (d.fonds_dg?.part || 0) - r.total_decaissements)}</b> (${esc(numberToFrench(Math.abs(r.total_encaissements - (d.fonds_dg?.part || 0) - r.total_decaissements)))} francs CFA${r.total_encaissements - (d.fonds_dg?.part || 0) - r.total_decaissements < 0 ? ', déficit' : ''})</td></tr></table>
      ${d.fonds_dg ? `<h4 class="doc-h">Fonds spécial DG</h4><table class="doc-table"><tr><th>Report</th><td>${fcfa(d.fonds_dg.report)}</td><th>Alimentation de la période</th><td>${fcfa(d.fonds_dg.part)}</td></tr><tr><th>Transferts au DG</th><td>${fcfa(d.fonds_dg.transferts)}</td><th>Solde du fonds</th><td><b>${fcfa(d.fonds_dg.solde)}</b></td></tr></table>` : ''}
      <h4 class="doc-h">Arrêté de caisse (espèces)</h4>
      <table class="doc-table"><tr><th>Entrées en espèces (hors part DG)</th><td>${fcfa(d.especes_entrees || 0)}</td></tr><tr><th>Sorties en espèces</th><td>${fcfa(d.especes_sorties || 0)}</td></tr>
        <tr><th>Espèces attendues</th><td><b>${fcfa(r.especes_theoriques || 0)}</b></td></tr>
        <tr><th>Espèces comptées</th><td>${r.especes_comptees != null ? fcfa(r.especes_comptees) : 'Non comptées'}</td></tr>
        ${r.especes_comptees != null ? `<tr><th>Écart</th><td><b style="color:${Number(r.ecart) ? '#c00000' : '#007a33'}">${Number(r.ecart) ? `${r.ecart > 0 ? '+' : ''}${fcfa(r.ecart)} (${r.ecart > 0 ? 'excédent' : 'manquant'})` : 'Aucun — caisse juste'}</b></td></tr>` : ''}</table>
      <div class="doc-2col">
        <div><h4 class="doc-h">Encaissements par nature</h4>${t2('Nature', d.enc_par_type, k => TYPES_ENCAISSEMENT[k] || k)}<h4 class="doc-h">Encaissements par mode</h4>${t2('Mode', d.enc_par_mode, k => MODES_PAIEMENT[k]?.label || k)}</div>
        <div><h4 class="doc-h">Décaissements par catégorie</h4>${t2('Catégorie', d.dec_par_categorie, k => CATEGORIES_DEPENSE[k]?.label || k)}<h4 class="doc-h">Décaissements par mode</h4>${t2('Mode', d.dec_par_mode, k => MODES_PAIEMENT[k]?.label || k)}</div>
      </div>
      ${d.par_site && Object.keys(d.par_site).length ? `<h4 class="doc-h">Par site</h4><table class="doc-grid"><thead><tr><th>Site</th><th>Encaissements</th><th>Décaissements</th><th>Solde</th></tr></thead><tbody>
        ${Object.entries(d.par_site).map(([id, v]) => `<tr><td>${esc(siteLabel(id))}</td><td class="r">${num(v.enc)}</td><td class="r">${num(v.dec)}</td><td class="r"><b>${num(v.enc - v.dec)}</b></td></tr>`).join('')}</tbody></table>` : ''}
      ${showChron ? `<h4 class="doc-h">Évolution ${d.chronologie_mois ? 'mensuelle' : 'journalière'}</h4><table class="doc-grid"><thead><tr><th>${d.chronologie_mois ? 'Mois' : 'Jour'}</th><th>Encaissements</th><th>Décaissements</th><th>Solde</th></tr></thead><tbody>
        ${chron.map(([k, v]) => `<tr><td style="text-transform:capitalize">${d.chronologie_mois ? `${MONTHS[Number(k.slice(5)) - 1]} ${k.slice(0, 4)}` : `${DAYS[parseDate(k).getDay()].slice(0, 3)}. ${dmy(k)}`}</td><td class="r">${num(v.enc)}</td><td class="r">${num(v.dec)}</td><td class="r">${num(v.enc - v.dec)}</td></tr>`).join('')}</tbody></table>` : ''}
      <h4 class="doc-h">Autres indicateurs</h4>
      <table class="doc-table"><tr><th>Nouveaux inscrits</th><td>${num(d.nouveaux_inscrits || 0)}</td><th>Pointages formateurs</th><td>${num(d.pointages?.nb || 0)} séance(s) · ${fcfa(d.pointages?.montant || 0)} (payé : ${fcfa(d.pointages?.paye || 0)})</td></tr></table>
      ${d.operations ? `<h4 class="doc-h">Détail des opérations (${d.operations.length})</h4><table class="doc-grid"><thead><tr><th>Date</th><th>N° pièce</th><th>Tiers</th><th>Objet</th><th>Mode</th><th>Entrée</th><th>Sortie</th></tr></thead><tbody>
        ${d.operations.map(o => `<tr><td class="nowrap">${dmy(o.d)}</td><td>${esc(o.n || '')}</td><td>${esc(o.l || '')}</td><td>${esc(o.o || '')}</td><td>${esc(MODES_PAIEMENT[o.m]?.label || o.m || '')}</td><td class="r">${o.s === 'E' ? num(o.v) : ''}</td><td class="r">${o.s === 'D' ? num(o.v) : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="c">Aucune opération</td></tr>'}
        </tbody></table>` : d.nb_operations ? `<p class="small">${num(d.nb_operations)} opérations sur la période (détail disponible dans les journaux Encaissements et Décaissements).</p>` : ''}
      <h4 class="doc-h">Observations</h4><p style="white-space:pre-line;min-height:12mm">${esc(r.observations || '—')}</p>
      <p class="small">Rapport établi par <b>${esc(r.redige_par || '')}</b>${r.statut === 'valide' ? ` · validé par <b>${esc(r.valide_par || '')}</b> le ${new Date(r.valide_le).toLocaleString('fr-FR')}` : ''} · chiffres arrêtés le ${d.calcule_le ? new Date(d.calcule_le).toLocaleString('fr-FR') : '—'}.</p>
      <div class="doc-signs" style="gap:6mm"><div><b>Le/La caissier(ère)</b><div class="doc-stamp">Signature</div></div><div><b>Le comptable</b><div class="doc-stamp">Signature</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Visa et cachet</div></div></div>`;
    const title = `RAPPORT FINANCIER ${TYPES[r.type].label.toUpperCase()}`;
    printHTML(officialPage({ settings, sites, title, body }), { title: r.titre });
  }

  draw();
}

function mini(label, v, tone, foot = '') {
  return `<div class="card kpi" style="padding:.85rem;box-shadow:none"><span class="kpi-label">${esc(label)}</span><div class="kpi-value c-${tone}" style="font-size:1.15rem">${num(v)} <small class="muted" style="font-size:.7rem">FCFA</small></div>${foot ? `<div class="kpi-foot">${esc(foot)}</div>` : ''}</div>`;
}
