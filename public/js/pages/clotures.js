// Clôture de caisse journalière : la caissière compte ses espèces (billetage), le chef de centre valide.
// Une journée validée n'accepte plus aucune opération (sauf Direction Générale).
import { store } from '../data/store.js';
import { can, isSuper, isAdmin, me } from '../auth.js';
import { esc, num, fcfa, iso, fdate, sum, parseDate, options, downloadCSV } from '../utils.js';
import { toast, empty, formModal, confirmDialog, printHTML, badge } from '../ui.js';
import { netMontant, partDG } from '../domain.js';
import { officialPage } from '../docs.js';

const COUPURES = [10000, 5000, 2000, 1000, 500, 250, 100, 50, 25];
const STATUTS = { soumise: ['À valider', 'warning'], validee: ['Validée', 'success'], rejetee: ['Rejetée', 'danger'] };

/** Calcule la caisse d'un site pour une journée */
export function calcCaisse(site_id, date, payments, expenses) {
  const P = payments.filter(p => p.site_id === site_id && p.date_paiement === date);
  const E = expenses.filter(e => e.site_id === site_id && e.date_depense === date);
  const encEsp = sum(P.filter(p => p.mode === 'especes'), netMontant), dgEsp = sum(P.filter(p => p.mode === 'especes'), partDG), decEsp = sum(E.filter(e => e.mode === 'especes'), e => e.montant);
  return {
    nbOps: P.length + E.length, encaissements: sum(P, netMontant), decaissements: sum(E, e => e.montant), part_dg: sum(P, partDG),
    encEsp, dgEsp, decEsp, especes_attendues: encEsp - dgEsp - decEsp,
    parMode: Object.entries(P.reduce((m, p) => ((m[p.mode] = (m[p.mode] || 0) + netMontant(p)), m), {})),
  };
}

export async function render({ el, app }) {
  const u = me();
  const state = { site: app.site || u.site_id || '', month: iso().slice(0, 7) };
  let D;
  const load = async () => {
    const [clotures, payments, expenses, settings] = await Promise.all([store.all('clotures', { force: true }), store.all('payments'), store.all('expenses'), store.settings()]);
    D = { clotures: app.bySite(clotures), payments: app.bySite(payments), expenses: app.bySite(expenses), settings };
  };
  await load();
  const sites = isSuper() ? app.sites.filter(s => s.actif !== false && (!app.site || s.id === app.site)) : app.sites.filter(s => s.id === u.site_id);
  const canValidate = isSuper() || isAdmin();

  const draw = () => {
    const rows = D.clotures.filter(c => (!state.site || c.site_id === state.site) && c.date.startsWith(state.month)).sort((a, b) => b.date.localeCompare(a.date) || a.site_id.localeCompare(b.site_id));
    const pending = D.clotures.filter(c => c.statut === 'soumise');
    // Journées avec opérations mais sans clôture (30 derniers jours)
    const missing = [];
    for (let i = 1; i <= 30; i++) {
      const d = new Date(); d.setDate(d.getDate() - i); const day = iso(d);
      for (const s of sites) {
        if (state.site && s.id !== state.site) continue;
        if (!D.clotures.some(c => c.site_id === s.id && c.date === day) && D.payments.some(p => p.site_id === s.id && p.date_paiement === day)) missing.push({ s, day });
      }
    }
    const today = iso();
    const todayDone = sites.filter(s => (!state.site || s.id === state.site)).every(s => D.clotures.some(c => c.site_id === s.id && c.date === today));
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Comptage des espèces et validation quotidienne · heure conseillée : ${esc(D.settings.heure_cloture || '18:00')}</p><h1>Clôture de caisse</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${can('clotures', 'c') ? `<button class="btn btn-primary" id="new"><i class="fa-solid fa-cash-register"></i> ${todayDone ? 'Clôturer une journée' : 'Clôturer la caisse du jour'}</button>` : ''}</div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('À valider', num(pending.length), 'fa-hourglass-half', 'warning', canValidate ? 'clôtures en attente de votre validation' : 'en attente du chef de centre')}
        ${kpi('Journées non clôturées', num(missing.length), 'fa-triangle-exclamation', 'danger', '30 derniers jours')}
        ${kpi('Écarts du mois', fcfa(sum(rows, c => c.ecart)), 'fa-scale-unbalanced', rows.some(c => c.ecart) ? 'danger' : 'success', `${rows.filter(c => c.ecart).length} journée(s) avec écart`)}
        ${kpi('Clôtures du mois', num(rows.length), 'fa-calendar-check', 'primary', `${rows.filter(c => c.statut === 'validee').length} validée(s)`)}
      </div>
      ${missing.length ? `<div class="card solid mb-2" style="border-color:var(--danger)"><b class="c-danger"><i class="fa-solid fa-triangle-exclamation"></i> Caisses non clôturées</b>
        <div class="flex flex-wrap mt-1" style="gap:.4rem">${missing.slice(0, 20).map(m => `<button class="chip-check" data-close-day="${m.s.id}|${m.day}">${esc(m.s.nom)} · ${fdate(m.day)}</button>`).join('')}</div></div>` : ''}
      <div class="card solid">
        <div class="filters mb-2">
          ${sites.length > 1 ? `<select class="select" id="f-site" aria-label="Site"><option value="">Tous les sites</option>${options(sites, state.site)}</select>` : ''}
          <input class="input" type="month" id="f-month" value="${state.month}" aria-label="Mois" style="width:auto">
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Date</th><th>Site</th><th class="text-right">Encaissé</th><th class="text-right">Décaissé</th><th class="text-right">Espèces attendues</th><th class="text-right">Comptées</th><th class="text-right">Écart</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map(c => `<tr><td class="cell-main"><b>${fdate(c.date)}</b><div class="tiny muted">${esc(c.saisi_par || '')}</div></td><td data-label="Site">${esc(app.siteName(c.site_id))}</td>
            <td data-label="Encaissé" class="text-right">${num(c.encaissements)}</td><td data-label="Décaissé" class="text-right">${num(c.decaissements)}</td>
            <td data-label="Attendues" class="text-right">${num(c.especes_attendues)}</td><td data-label="Comptées" class="text-right bold">${num(c.especes_comptees)}</td>
            <td data-label="Écart" class="text-right bold ${c.ecart ? 'c-danger' : 'c-success'}">${c.ecart ? (c.ecart > 0 ? '+' : '') + num(c.ecart) : '0'}</td>
            <td data-label="Statut">${badge(STATUTS[c.statut][0], STATUTS[c.statut][1])}${c.valide_par ? `<div class="tiny muted">${esc(c.valide_par)}</div>` : ''}${c.motif_rejet && c.statut === 'rejetee' ? `<div class="tiny c-danger">${esc(c.motif_rejet)}</div>` : ''}</td>
            <td><div class="actions">
              <button class="icon-btn sm" data-pv="${c.id}" title="Procès-verbal de clôture" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
              ${canValidate && c.statut === 'soumise' ? `<button class="icon-btn sm" data-ok="${c.id}" title="Valider" aria-label="Valider"><i class="fa-solid fa-check c-success"></i></button><button class="icon-btn sm" data-ko="${c.id}" title="Rejeter" aria-label="Rejeter"><i class="fa-solid fa-xmark c-danger"></i></button>` : ''}
              ${(c.statut === 'rejetee' && can('clotures', 'c')) || (isSuper() && c.statut !== 'soumise') ? `<button class="icon-btn sm" data-edit="${c.id}" title="Corriger" aria-label="Corriger"><i class="fa-solid fa-pen"></i></button>` : ''}
            </div></td></tr>`).join('')}</tbody></table></div>` : empty('Aucune clôture ce mois-ci', 'fa-cash-register')}
      </div>`;
  };
  draw();

  const reload = async () => { await load(); draw(); };
  el.addEventListener('change', e => {
    if (e.target.id === 'f-site') { state.site = e.target.value; draw(); }
    if (e.target.id === 'f-month') { state.month = e.target.value || iso().slice(0, 7); draw(); }
  });
  el.addEventListener('click', async e => {
    if (e.target.closest('#new')) return closeForm(null, { site_id: state.site || sites[0]?.id, date: iso() });
    const cd = e.target.closest('[data-close-day]'); if (cd) { const [s, d] = cd.dataset.closeDay.split('|'); return closeForm(null, { site_id: s, date: d }); }
    const ed = e.target.closest('[data-edit]'); if (ed) { const c = D.clotures.find(x => x.id === ed.dataset.edit); return closeForm(c, c); }
    const pv = e.target.closest('[data-pv]'); if (pv) return printPV(D.clotures.find(x => x.id === pv.dataset.pv));
    const ok = e.target.closest('[data-ok]');
    if (ok) {
      const c = D.clotures.find(x => x.id === ok.dataset.ok);
      if (!(await confirmDialog({ title: 'Valider cette clôture ?', message: `${esc(app.siteName(c.site_id))} — ${fdate(c.date)}${c.ecart ? `<br><b class="c-danger">Écart de ${num(c.ecart)} FCFA</b>` : ''}<br>Plus aucune opération ne pourra être enregistrée sur cette journée.`, confirmLabel: 'Valider', tone: 'success', icon: 'fa-check' }))) return;
      try { await store.update('clotures', c.id, { statut: 'validee' }); toast('Clôture validée'); reload(); } catch (err) { toast(err.message, 'error', 6000); }
    }
    const ko = e.target.closest('[data-ko]');
    if (ko) {
      const c = D.clotures.find(x => x.id === ko.dataset.ko);
      formModal({ title: 'Rejeter la clôture', submitLabel: 'Rejeter', body: `<div class="field"><label for="mr">Motif du rejet *</label><textarea class="input" id="mr" name="motif" rows="3" required></textarea></div>`,
        async onSubmit(f) { await store.update('clotures', c.id, { statut: 'rejetee', motif_rejet: f.motif.value.trim() }); toast('Clôture rejetée — la caissière est notifiée'); reload(); } });
    }
    if (e.target.closest('#csv')) downloadCSV(`clotures-${state.month}.csv`, D.clotures.filter(c => c.date.startsWith(state.month)), [
      { label: 'Date', value: 'date' }, { label: 'Site', value: c => app.siteName(c.site_id) }, { label: 'Encaissements', value: 'encaissements' }, { label: 'Décaissements', value: 'decaissements' },
      { label: 'Part DG', value: 'part_dg' }, { label: 'Espèces attendues', value: 'especes_attendues' }, { label: 'Espèces comptées', value: 'especes_comptees' }, { label: 'Écart', value: 'ecart' },
      { label: 'Statut', value: c => STATUTS[c.statut][0] }, { label: 'Saisie par', value: 'saisi_par' }, { label: 'Validée par', value: 'valide_par' }, { label: 'Observation', value: 'observation' }]);
  });

  function closeForm(c, { site_id, date }) {
    const isNew = !c;
    formModal({
      title: `<i class="fa-solid fa-cash-register c-primary"></i> ${isNew ? 'Clôture de caisse' : 'Corriger la clôture'}`, size: 'lg', submitLabel: isNew ? 'Clôturer et soumettre' : 'Enregistrer et re-soumettre',
      body: `<div class="form-grid">
          <div class="field"><label for="c-site">Site *</label><select class="select" id="c-site" ${sites.length === 1 || !isNew ? 'disabled' : ''}>${options(sites, site_id)}</select></div>
          <div class="field"><label for="c-date">Journée *</label><input class="input" type="date" id="c-date" value="${date}" max="${iso()}" ${!isNew ? 'disabled' : ''}></div>
        </div>
        <div id="c-calc" class="mt-2"></div>
        <div class="form-section mt-2"><h4><i class="fa-solid fa-money-bill-wave"></i> Billetage (espèces comptées)</h4>
          <div class="billetage">${COUPURES.map(v => `<label><span>${num(v)}</span><input class="input" type="number" min="0" step="1" data-coupure="${v}" value="${c?.billetage?.[v] ?? ''}" placeholder="0"><em data-sub="${v}">0</em></label>`).join('')}</div>
          <div class="price-row mt-2"><div class="price-pill"><span>Espèces comptées</span><b id="c-total">0 FCFA</b></div><div class="price-pill" id="c-ecart-p"><span>Écart</span><b id="c-ecart">—</b></div></div>
        </div>
        <div class="field mt-2"><label for="c-obs">Observation ${'<span class="muted">(obligatoire en cas d\'écart)</span>'}</label><textarea class="input" id="c-obs" rows="2">${esc(c?.observation || '')}</textarea></div>`,
      onMount(f) {
        const recalc = () => {
          const s = f.querySelector('#c-site').value, d = f.querySelector('#c-date').value;
          const k = calcCaisse(s, d, D.payments, D.expenses);
          f._calc = k;
          const exists = isNew && D.clotures.find(x => x.site_id === s && x.date === d);
          f.querySelector('#c-calc').innerHTML = `${exists ? `<div class="list-item mb-2" style="background:var(--warning-100)"><i class="fa-solid fa-circle-info c-warning"></i><span class="grow small">Cette journée est déjà clôturée (${STATUTS[exists.statut][0]}).</span></div>` : ''}
            <div class="price-row"><div class="price-pill"><span>Opérations</span><b>${k.nbOps}</b></div><div class="price-pill"><span>Encaissé (tous modes)</span><b class="c-success">${fcfa(k.encaissements)}</b></div>
            <div class="price-pill"><span>Décaissé</span><b class="c-danger">${fcfa(k.decaissements)}</b></div><div class="price-pill"><span>Part Fonds DG</span><b>${fcfa(k.part_dg)}</b></div></div>
            <div class="price-row mt-1"><div class="price-pill"><span>Espèces encaissées</span><b>${fcfa(k.encEsp)}</b></div><div class="price-pill"><span>− Fonds DG (espèces)</span><b>${fcfa(k.dgEsp)}</b></div><div class="price-pill"><span>− Décaissé en espèces</span><b>${fcfa(k.decEsp)}</b></div>
            <div class="price-pill" style="border-color:var(--primary)"><span>Espèces attendues en caisse</span><b class="c-primary">${fcfa(k.especes_attendues)}</b></div></div>`;
          count();
        };
        const count = () => {
          let t = 0; f.querySelectorAll('[data-coupure]').forEach(i => { const v = Number(i.dataset.coupure) * (Number(i.value) || 0); t += v; f.querySelector(`[data-sub="${i.dataset.coupure}"]`).textContent = num(v); });
          f._total = t; f.querySelector('#c-total').textContent = fcfa(t);
          const ec = t - (f._calc?.especes_attendues || 0);
          f.querySelector('#c-ecart').textContent = (ec > 0 ? '+' : '') + fcfa(ec);
          f.querySelector('#c-ecart').className = ec ? 'c-danger' : 'c-success';
        };
        f.addEventListener('input', e => { if (e.target.dataset.coupure) count(); });
        f.querySelector('#c-site').onchange = recalc; f.querySelector('#c-date').onchange = recalc;
        recalc();
      },
      async onSubmit(f) {
        const s = f.querySelector('#c-site').value, d = f.querySelector('#c-date').value, k = f._calc;
        const obs = f.querySelector('#c-obs').value.trim();
        const ecart = f._total - k.especes_attendues;
        if (ecart && !obs) throw new Error('Expliquez l\'écart de caisse dans l\'observation.');
        const billetage = Object.fromEntries([...f.querySelectorAll('[data-coupure]')].filter(i => Number(i.value)).map(i => [i.dataset.coupure, Number(i.value)]));
        const row = { encaissements: k.encaissements, decaissements: k.decaissements, part_dg: k.part_dg, especes_attendues: k.especes_attendues, especes_comptees: f._total, ecart, billetage, observation: obs || null };
        if (isNew) {
          if (D.clotures.some(x => x.site_id === s && x.date === d)) throw new Error('Cette journée est déjà clôturée.');
          await store.insert('clotures', { site_id: s, date: d, ...row, saisi_par: `${me().fonction ? me().fonction + ' ' : ''}${me().nom_complet}` });
          toast('Caisse clôturée — le chef de centre est notifié pour validation');
        } else {
          await store.update('clotures', c.id, { ...row, ...(c.statut === 'rejetee' ? { statut: 'soumise', motif_rejet: null } : {}) });
          toast('Clôture corrigée');
        }
        reload();
      },
    });
  }

  async function printPV(c) {
    const k = calcCaisse(c.site_id, c.date, D.payments, D.expenses);
    const body = `<table class="doc-table doc-id"><tr><th>Site</th><td>${esc(app.siteName(c.site_id))}</td><th>Journée</th><td>${fdate(c.date, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}</td></tr></table>
      <table class="doc-grid"><tbody>
        <tr><td>Encaissements nets (tous modes)</td><td class="c">${num(c.encaissements)} FCFA</td></tr>
        ${k.parMode.map(([m, v]) => `<tr><td style="padding-left:8mm">dont ${esc(m)}</td><td class="c">${num(v)} FCFA</td></tr>`).join('')}
        <tr><td>Décaissements</td><td class="c">${num(c.decaissements)} FCFA</td></tr>
        <tr><td>Part du Fonds spécial DG</td><td class="c">${num(c.part_dg)} FCFA</td></tr>
        <tr><td><b>Espèces attendues en caisse principale</b></td><td class="c"><b>${num(c.especes_attendues)} FCFA</b></td></tr>
        <tr><td><b>Espèces comptées</b></td><td class="c"><b>${num(c.especes_comptees)} FCFA</b></td></tr>
        <tr><td><b>Écart</b></td><td class="c"><b style="color:${c.ecart ? '#c00000' : '#16a34a'}">${num(c.ecart)} FCFA</b></td></tr></tbody></table>
      ${c.billetage && Object.keys(c.billetage).length ? `<h4 class="doc-h">Billetage</h4><table class="doc-grid"><thead><tr><th>Coupure</th><th>Nombre</th><th>Montant</th></tr></thead><tbody>${Object.entries(c.billetage).sort((a, b) => b[0] - a[0]).map(([v, n]) => `<tr><td class="c">${num(v)}</td><td class="c">${n}</td><td class="c">${num(v * n)}</td></tr>`).join('')}</tbody></table>` : ''}
      ${c.observation ? `<p><b>Observation :</b> ${esc(c.observation)}</p>` : ''}
      <p class="small">Statut : <b>${STATUTS[c.statut][0]}</b>${c.valide_par ? ` par ${esc(c.valide_par)} le ${new Date(c.valide_at).toLocaleString('fr-FR')}` : ''}</p>
      <div class="doc-signs" style="margin-top:8mm"><div><b>Le/La caissier(ère)</b><div class="doc-stamp">${esc(c.saisi_par || '')}</div></div><div><b>Le chef de centre</b><div class="doc-stamp">Signature et cachet</div></div></div>`;
    printHTML(officialPage({ settings: D.settings, sites: app.sites, title: 'PROCÈS-VERBAL DE CLÔTURE DE CAISSE', body }), { title: 'PV de clôture' });
  }
  return store.on(t => { if (t === 'clotures') reload(); });
}

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
