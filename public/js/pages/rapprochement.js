// Rapprochement Mobile Money : import du relevé MTN MoMo / Airtel Money (CSV ou Excel enregistré en CSV)
// et rapprochement automatique avec les encaissements enregistrés (référence, puis montant + date).
import { store } from '../data/store.js';
import { can, isSuper, me } from '../auth.js';
import { esc, num, fcfa, iso, fdate, sum, options, normalize, downloadCSV } from '../utils.js';
import { toast, empty, modal, badge, confirmDialog } from '../ui.js';
import { fullName } from '../domain.js';

const OPS = { mtn_momo: 'MTN Mobile Money', airtel_money: 'Airtel Money' };
const ST = { rapproche: ['Rapproché', 'success'], ecart: ['Écart de montant', 'warning'], non_trouve: ['Non trouvé', 'danger'], ignore: ['Ignoré', 'primary'] };

/** Lecture d'un CSV (séparateur , ; ou tabulation, guillemets) */
function parseCSV(text) {
  const first = text.split(/\r?\n/)[0] || '';
  const sep = [';', '\t', ','].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') q = false; else cur += c; continue; }
    if (c === '"') q = true; else if (c === sep) { row.push(cur.trim()); cur = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cur.trim()); if (row.some(Boolean)) rows.push(row); row = []; cur = ''; } else cur += c;
  }
  row.push(cur.trim()); if (row.some(Boolean)) rows.push(row);
  return rows;
}
const toDate = v => {
  v = String(v || '').trim(); let m;
  if ((m = v.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/))) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return null;
};
const toAmount = v => Math.round(Math.abs(Number(String(v || '').replace(/\s|FCFA|XAF/gi, '').replace(/,(\d{1,2})$/, '.$1').replace(/,/g, '')) || 0));

export async function render({ el, app }) {
  const u = me();
  const sites = isSuper() ? app.sites.filter(s => s.actif !== false) : app.sites.filter(s => s.id === u.site_id);
  const state = { site: app.site || u.site_id || sites[0]?.id, op: 'mtn_momo', statut: '', month: iso().slice(0, 7) };
  let R, P, ST_;
  const load = async () => { [R, P, ST_] = await Promise.all([store.all('rapprochements', { force: true }), store.all('payments'), store.all('students')]); R = app.bySite(R); P = app.bySite(P); };
  await load();
  const stName = id => { const s = ST_.find(x => x.id === id); return s ? fullName(s) : ''; };

  const draw = () => {
    const rows = R.filter(r => (!state.site || r.site_id === state.site) && r.operateur === state.op && (!state.statut || r.statut === state.statut) && (r.date_operation || '').startsWith(state.month))
      .sort((a, b) => (b.date_operation || '').localeCompare(a.date_operation || ''));
    const matched = new Set(R.filter(r => r.payment_id).map(r => r.payment_id));
    const orphans = P.filter(p => p.mode === state.op && (!state.site || p.site_id === state.site) && p.date_paiement.startsWith(state.month) && !matched.has(p.id));
    const all = R.filter(r => r.operateur === state.op && (!state.site || r.site_id === state.site) && (r.date_operation || '').startsWith(state.month));
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Contrôle des paiements MTN MoMo et Airtel Money</p><h1>Rapprochement Mobile Money</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-csv"></i> Exporter</button>
          ${can('encaissements', 'c') ? '<label class="btn btn-primary" style="cursor:pointer"><i class="fa-solid fa-file-import"></i> Importer un relevé<input type="file" id="file" accept=".csv,.txt,text/csv" hidden></label>' : ''}</div></div>
      <div class="filters mb-2">
        ${sites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(sites, state.site)}</select>` : ''}
        <div class="segmented">${Object.entries(OPS).map(([k, l]) => `<button data-op="${k}" class="${state.op === k ? 'active' : ''}">${l}</button>`).join('')}</div>
        <input class="input" type="month" id="f-month" value="${state.month}" style="width:auto" aria-label="Mois">
        <select class="select" id="f-st" aria-label="Statut"><option value="">Tous les statuts</option>${Object.entries(ST).map(([k, [l]]) => `<option value="${k}" ${state.statut === k ? 'selected' : ''}>${l}</option>`).join('')}</select>
      </div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Transactions du relevé', num(all.length), 'fa-list', 'primary', fcfa(sum(all, r => r.montant)))}
        ${kpi('Rapprochées', num(all.filter(r => r.statut === 'rapproche').length), 'fa-link', 'success', fcfa(sum(all.filter(r => r.statut === 'rapproche'), r => r.montant)))}
        ${kpi('À traiter', num(all.filter(r => ['ecart', 'non_trouve'].includes(r.statut)).length), 'fa-triangle-exclamation', 'danger', 'écarts et transactions non trouvées')}
        ${kpi('Reçus sans transaction', num(orphans.length), 'fa-receipt', 'warning', fcfa(sum(orphans, p => p.montant)))}
      </div>
      <div class="card solid mb-2"><p class="small muted"><i class="fa-solid fa-circle-info"></i> Exportez le relevé de votre compte marchand ${OPS[state.op]} (CSV ou Excel « Enregistrer sous CSV ») puis importez-le ici. Colonnes reconnues automatiquement : <b>ID / référence de transaction, date, montant, numéro, nom</b>. Le rapprochement se fait d'abord sur la référence saisie dans l'encaissement, puis sur le montant et la date.</p></div>
      <div class="card solid">
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Transaction</th><th>Date</th><th>Payeur</th><th class="text-right">Montant</th><th>Encaissement</th><th>Statut</th><th></th></tr></thead><tbody>
          ${rows.map(r => { const p = P.find(x => x.id === r.payment_id); return `<tr><td class="cell-main"><b>${esc(r.transaction_id)}</b></td><td data-label="Date">${fdate(r.date_operation)}</td>
            <td data-label="Payeur" class="small">${esc(r.nom || '')}<div class="tiny muted">${esc(r.telephone || '')}</div></td><td data-label="Montant" class="text-right bold">${num(r.montant)}</td>
            <td data-label="Encaissement" class="small">${p ? `<b>${esc(p.recu_no)}</b> · ${num(p.montant)} · ${esc(stName(p.student_id) || p.payeur || '')}` : '—'}${r.note ? `<div class="tiny muted">${esc(r.note)}</div>` : ''}</td>
            <td data-label="Statut">${badge(ST[r.statut][0], ST[r.statut][1])}</td>
            <td><div class="actions">${can('encaissements', 'c') && r.statut !== 'rapproche' ? `<button class="icon-btn sm" data-link="${r.id}" title="Associer à un reçu" aria-label="Associer"><i class="fa-solid fa-link"></i></button>${r.statut !== 'ignore' ? `<button class="icon-btn sm" data-ign="${r.id}" title="Ignorer" aria-label="Ignorer"><i class="fa-solid fa-eye-slash"></i></button>` : ''}` : ''}
              ${can('encaissements', 'c') && r.payment_id ? `<button class="icon-btn sm" data-unlink="${r.id}" title="Dissocier" aria-label="Dissocier"><i class="fa-solid fa-link-slash"></i></button>` : ''}</div></td></tr>`; }).join('')}
          </tbody></table></div>` : empty('Aucune transaction importée pour ce mois', 'fa-mobile-screen-button')}
      </div>
      ${orphans.length ? `<div class="card solid mt-2"><div class="card-head"><h3><i class="fa-solid fa-receipt c-warning"></i> Reçus ${OPS[state.op]} sans transaction dans le relevé</h3></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Reçu</th><th>Date</th><th>Payeur</th><th>Référence saisie</th><th class="text-right">Montant</th></tr></thead><tbody>
        ${orphans.map(p => `<tr><td class="cell-main"><b>${esc(p.recu_no)}</b></td><td data-label="Date">${fdate(p.date_paiement)}</td><td data-label="Payeur">${esc(stName(p.student_id) || p.payeur || '')}</td><td data-label="Réf." class="small">${esc(p.reference || '—')}</td><td data-label="Montant" class="text-right bold">${num(p.montant)}</td></tr>`).join('')}
        </tbody></table></div></div>` : ''}`;
  };
  draw();

  /** Cherche l'encaissement correspondant à une ligne du relevé */
  const match = (line, used) => {
    const cands = P.filter(p => p.mode === state.op && p.site_id === state.site && !used.has(p.id));
    const id = normalize(line.transaction_id);
    let p = cands.find(x => x.reference && (normalize(x.reference).includes(id) || id.includes(normalize(x.reference))) && normalize(x.reference).length >= 4);
    if (p) return { p, statut: p.montant === line.montant ? 'rapproche' : 'ecart', note: p.montant === line.montant ? 'Référence identique' : `Montant du reçu : ${num(p.montant)} FCFA` };
    const near = d => line.date_operation && Math.abs(new Date(d) - new Date(line.date_operation)) <= 864e5;
    p = cands.find(x => x.montant === line.montant && near(x.date_paiement));
    if (p) return { p, statut: 'rapproche', note: 'Montant et date identiques' };
    return { p: null, statut: 'non_trouve', note: null };
  };

  el.addEventListener('change', async e => {
    if (e.target.id === 'f-site') { state.site = e.target.value; draw(); }
    if (e.target.id === 'f-month') { state.month = e.target.value || iso().slice(0, 7); draw(); }
    if (e.target.id === 'f-st') { state.statut = e.target.value; draw(); }
    if (e.target.id === 'file') {
      const file = e.target.files[0]; if (!file) return;
      const rows = parseCSV(await file.text()); if (rows.length < 2) return toast('Fichier vide ou illisible', 'error');
      const head = rows[0].map(h => normalize(h));
      const col = re => head.findIndex(h => re.test(h));
      const ci = { id: col(/(transaction|txn|trans|reference|ref|^id)/), date: col(/date/), montant: col(/(montant|amount|credit|valeur)/), tel: col(/(tel|msisdn|numero|phone|from|expediteur|sender)/), nom: col(/(nom|name|client)/) };
      if (ci.id < 0 || ci.montant < 0) return toast('Colonnes « ID transaction » et « Montant » introuvables dans le fichier', 'error', 7000);
      const lines = rows.slice(1).map(r => ({ transaction_id: r[ci.id], date_operation: toDate(r[ci.date]), montant: toAmount(r[ci.montant]), telephone: ci.tel >= 0 ? r[ci.tel] : null, nom: ci.nom >= 0 ? r[ci.nom] : null }))
        .filter(l => l.transaction_id && l.montant > 0);
      const known = new Set(R.filter(r => r.operateur === state.op).map(r => r.transaction_id));
      const fresh = lines.filter(l => !known.has(l.transaction_id));
      if (!(await confirmDialog({ title: `Importer ${fresh.length} transaction(s) ?`, message: `${lines.length} ligne(s) lue(s), ${lines.length - fresh.length} déjà importée(s).<br>Opérateur : <b>${OPS[state.op]}</b> · Site : <b>${esc(app.siteName(state.site))}</b>`, confirmLabel: 'Importer et rapprocher', tone: 'primary', icon: 'fa-file-import' }))) { e.target.value = ''; return; }
      const used = new Set(R.filter(r => r.payment_id).map(r => r.payment_id)); let ok = 0;
      const out = fresh.map(l => { const m = match(l, used); if (m.p) used.add(m.p.id); if (m.statut === 'rapproche') ok++; return { ...l, site_id: state.site, operateur: state.op, payment_id: m.p?.id || null, statut: m.statut, note: m.note, import_par: me().nom_complet }; });
      try { if (out.length) await store.insertMany('rapprochements', out); toast(`${out.length} transaction(s) importée(s) · ${ok} rapprochée(s) automatiquement`); }
      catch (err) { toast(err.message, 'error', 7000); }
      if (out[0]?.date_operation) state.month = out[0].date_operation.slice(0, 7);
      await load(); draw();
    }
  });
  el.addEventListener('click', async e => {
    const op = e.target.closest('[data-op]'); if (op) { state.op = op.dataset.op; draw(); return; }
    const ig = e.target.closest('[data-ign]'); if (ig) { await store.update('rapprochements', ig.dataset.ign, { statut: 'ignore' }); await load(); draw(); return; }
    const ul = e.target.closest('[data-unlink]'); if (ul) { await store.update('rapprochements', ul.dataset.unlink, { statut: 'non_trouve', payment_id: null, note: null }); await load(); draw(); return; }
    const lk = e.target.closest('[data-link]');
    if (lk) {
      const r = R.find(x => x.id === lk.dataset.link); const used = new Set(R.filter(x => x.payment_id).map(x => x.payment_id));
      const cands = P.filter(p => p.site_id === r.site_id && !used.has(p.id) && ['mtn_momo', 'airtel_money'].includes(p.mode)).sort((a, b) => Math.abs(a.montant - r.montant) - Math.abs(b.montant - r.montant) || b.date_paiement.localeCompare(a.date_paiement)).slice(0, 40);
      const m = modal({ title: `Associer la transaction ${esc(r.transaction_id)} (${num(r.montant)} FCFA)`, size: 'lg',
        body: cands.length ? `<div class="list">${cands.map(p => `<button class="list-item" data-pick="${p.id}" style="width:100%;text-align:left"><span class="grow"><b>${esc(p.recu_no)} · ${num(p.montant)} FCFA</b><span>${fdate(p.date_paiement)} · ${esc(stName(p.student_id) || p.payeur || '')} · ${esc(p.reference || 'sans référence')}</span></span>${p.montant === r.montant ? badge('Montant identique', 'success') : ''}</button>`).join('')}</div>` : empty('Aucun encaissement Mobile Money disponible', 'fa-receipt') });
      m.el.addEventListener('click', async ev => {
        const pk = ev.target.closest('[data-pick]'); if (!pk) return;
        const p = P.find(x => x.id === pk.dataset.pick);
        await store.update('rapprochements', r.id, { payment_id: p.id, statut: p.montant === r.montant ? 'rapproche' : 'ecart', note: `Associé manuellement par ${me().nom_complet}` });
        m.close(); toast('Transaction associée'); await load(); draw();
      });
    }
    if (e.target.closest('#csv')) downloadCSV(`rapprochement-${state.op}-${state.month}.csv`, R.filter(r => r.operateur === state.op && (r.date_operation || '').startsWith(state.month)), [
      { label: 'Transaction', value: 'transaction_id' }, { label: 'Date', value: 'date_operation' }, { label: 'Montant', value: 'montant' }, { label: 'Téléphone', value: 'telephone' }, { label: 'Nom', value: 'nom' },
      { label: 'Reçu', value: r => P.find(p => p.id === r.payment_id)?.recu_no || '' }, { label: 'Statut', value: r => ST[r.statut][0] }, { label: 'Note', value: 'note' }]);
  });
}

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
