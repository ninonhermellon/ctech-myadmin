// Budgets mensuels par site et par catégorie de dépense, avec suivi du réalisé et alertes de dépassement
import { store } from '../data/store.js';
import { isSuper, isAdmin, me } from '../auth.js';
import { esc, num, fcfa, iso, sum, options, MONTHS, downloadCSV } from '../utils.js';
import { toast, empty, confirmDialog } from '../ui.js';
import { CATEGORIES_DEPENSE } from '../data/catalog.js';

export async function render({ el, app }) {
  const u = me();
  const sites = isSuper() ? app.sites.filter(s => s.actif !== false) : app.sites.filter(s => s.id === u.site_id);
  const state = { site: app.site || u.site_id || sites[0]?.id, month: iso().slice(0, 7) };
  const edit = isSuper() || isAdmin();
  let budgets, expenses;
  const load = async () => { [budgets, expenses] = await Promise.all([store.all('budgets', { force: true }), store.all('expenses')]); };
  await load();
  const cats = Object.entries(CATEGORIES_DEPENSE).filter(([k]) => k !== 'remboursement');

  const draw = () => {
    const [y, m] = state.month.split('-').map(Number);
    const B = budgets.filter(b => b.site_id === state.site && b.mois === state.month);
    const E = expenses.filter(e => e.site_id === state.site && e.date_depense.startsWith(state.month));
    const rows = cats.map(([k, c]) => { const b = B.find(x => x.categorie === k); const r = sum(E.filter(e => e.categorie === k), e => e.montant); return { k, c, b: b?.montant ?? null, id: b?.id, r }; });
    const tb = sum(rows, x => x.b || 0), tr = sum(rows.filter(x => x.b != null), x => x.r), over = rows.filter(x => x.b != null && x.r > x.b);
    // Vue consolidée (super admin)
    const conso = isSuper() ? sites.map(s => { const bs = budgets.filter(b => b.site_id === s.id && b.mois === state.month); const es = expenses.filter(e => e.site_id === s.id && e.date_depense.startsWith(state.month));
      return { s, b: sum(bs, b => b.montant), r: sum(es.filter(e => bs.some(b => b.categorie === e.categorie)), e => e.montant), total: sum(es, e => e.montant) }; }) : [];
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Prévisions de dépenses et suivi du réalisé · alerte à 80 % et en cas de dépassement</p><h1>Budgets</h1></div>
        <div class="page-actions">
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          ${edit ? '<button class="btn btn-ghost" id="copy"><i class="fa-regular fa-copy"></i> Reprendre le mois précédent</button>' : ''}</div></div>
      <div class="filters mb-2">
        ${sites.length > 1 ? `<select class="select" id="f-site" aria-label="Site">${options(sites, state.site)}</select>` : ''}
        <input class="input" type="month" id="f-month" value="${state.month}" aria-label="Mois" style="width:auto">
      </div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Budget du mois', fcfa(tb), 'fa-chart-pie', 'primary', `${MONTHS[m - 1]} ${y}`)}
        ${kpi('Réalisé (postes budgétés)', fcfa(tr), 'fa-receipt', 'info', tb ? `${Math.round(tr / tb * 100)} % consommé` : '—')}
        ${kpi('Reste disponible', fcfa(tb - tr), 'fa-piggy-bank', tb - tr < 0 ? 'danger' : 'success', tb - tr < 0 ? 'budget dépassé' : 'sur les postes budgétés')}
        ${kpi('Postes dépassés', num(over.length), 'fa-triangle-exclamation', over.length ? 'danger' : 'success', over.map(x => x.c.label).join(', ') || 'aucun')}
      </div>
      <div class="card solid">
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Catégorie</th><th class="text-right" style="width:11rem">Budget (FCFA)</th><th class="text-right">Réalisé</th><th style="width:30%">Consommation</th><th class="text-right">Reste</th></tr></thead><tbody>
          ${rows.map(x => { const pct = x.b ? x.r / x.b * 100 : null; const tone = pct == null ? 'primary' : pct > 100 ? 'danger' : pct >= 80 ? 'warning' : 'success';
            return `<tr><td class="cell-main"><span class="flex" style="gap:.5rem"><i class="fa-solid ${x.c.icon}" style="color:${x.c.color}"></i><b>${esc(x.c.label)}</b></span></td>
            <td data-label="Budget" class="text-right">${edit ? `<input class="input text-right" type="number" min="0" step="1000" data-budget="${x.k}" value="${x.b ?? ''}" placeholder="—" style="max-width:10rem;margin-left:auto">` : (x.b != null ? num(x.b) : '—')}</td>
            <td data-label="Réalisé" class="text-right bold">${num(x.r)}</td>
            <td data-label="Consommation">${pct == null ? '<span class="small muted">non budgété</span>' : `<div class="progress"><span style="width:${Math.min(100, pct)}%;background:var(--${tone})"></span></div><span class="tiny c-${tone}">${Math.round(pct)} %</span>`}</td>
            <td data-label="Reste" class="text-right ${x.b != null && x.b - x.r < 0 ? 'c-danger bold' : ''}">${x.b != null ? num(x.b - x.r) : '—'}</td></tr>`; }).join('')}
          </tbody><tfoot><tr><th>Total</th><th class="text-right">${num(tb)}</th><th class="text-right">${num(sum(rows, x => x.r))}</th><th></th><th class="text-right">${num(tb - tr)}</th></tr></tfoot></table></div>
        ${edit ? '<p class="tiny muted mt-1"><i class="fa-solid fa-circle-info"></i> Les montants sont enregistrés automatiquement dès que vous quittez la case.</p>' : ''}
      </div>
      ${isSuper() && conso.length > 1 ? `<div class="card solid mt-2"><div class="card-head"><h3>Vue consolidée — ${MONTHS[m - 1]} ${y}</h3></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Site</th><th class="text-right">Budget</th><th class="text-right">Réalisé budgété</th><th class="text-right">Total dépenses</th><th>Consommation</th></tr></thead><tbody>
        ${conso.map(c => `<tr><td class="cell-main"><b>${esc(c.s.nom)}</b></td><td data-label="Budget" class="text-right">${num(c.b)}</td><td data-label="Réalisé" class="text-right">${num(c.r)}</td><td data-label="Total" class="text-right">${num(c.total)}</td>
          <td data-label="Conso.">${c.b ? `<div class="progress"><span style="width:${Math.min(100, c.r / c.b * 100)}%;background:var(--${c.r > c.b ? 'danger' : 'success'})"></span></div><span class="tiny">${Math.round(c.r / c.b * 100)} %</span>` : '<span class="small muted">—</span>'}</td></tr>`).join('')}
        </tbody></table></div></div>` : ''}`;
  };
  draw();

  el.addEventListener('change', async e => {
    if (e.target.id === 'f-site') { state.site = e.target.value; draw(); return; }
    if (e.target.id === 'f-month') { state.month = e.target.value || iso().slice(0, 7); draw(); return; }
    const k = e.target.dataset.budget;
    if (k) {
      const v = e.target.value === '' ? null : Math.max(0, Math.round(Number(e.target.value)));
      const cur = budgets.find(b => b.site_id === state.site && b.mois === state.month && b.categorie === k);
      try {
        if (v == null && cur) await store.remove('budgets', cur.id);
        else if (cur) await store.update('budgets', cur.id, { montant: v });
        else if (v != null) await store.insert('budgets', { site_id: state.site, mois: state.month, categorie: k, montant: v });
        toast('Budget enregistré'); await load(); draw();
      } catch (err) { toast(err.message, 'error'); }
    }
  });
  el.addEventListener('click', async e => {
    if (e.target.closest('#copy')) {
      const [y, m] = state.month.split('-').map(Number); const p = new Date(y, m - 2, 1); const prev = `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, '0')}`;
      const src = budgets.filter(b => b.site_id === state.site && b.mois === prev);
      if (!src.length) return toast('Aucun budget le mois précédent', 'info');
      if (!(await confirmDialog({ title: 'Reprendre les budgets du mois précédent ?', message: `${src.length} poste(s) seront copiés (les postes déjà saisis sont conservés).`, confirmLabel: 'Reprendre', tone: 'primary', icon: 'fa-copy' }))) return;
      for (const b of src) if (!budgets.some(x => x.site_id === state.site && x.mois === state.month && x.categorie === b.categorie)) await store.insert('budgets', { site_id: state.site, mois: state.month, categorie: b.categorie, montant: b.montant });
      toast('Budgets repris'); await load(); draw();
    }
    if (e.target.closest('#csv')) downloadCSV(`budgets-${state.month}.csv`, budgets.filter(b => b.mois === state.month), [
      { label: 'Site', value: b => app.siteName(b.site_id) }, { label: 'Mois', value: 'mois' }, { label: 'Catégorie', value: b => CATEGORIES_DEPENSE[b.categorie]?.label || b.categorie },
      { label: 'Budget', value: 'montant' }, { label: 'Réalisé', value: b => sum(expenses.filter(e => e.site_id === b.site_id && e.categorie === b.categorie && e.date_depense.startsWith(b.mois)), e => e.montant) }]);
  });
}

/** Avertissement de dépassement pour un décaissement en cours de saisie */
export async function budgetWarning(site_id, categorie, date, montant) {
  try {
    const mois = String(date || iso()).slice(0, 7);
    const b = (await store.all('budgets')).find(x => x.site_id === site_id && x.mois === mois && x.categorie === categorie);
    if (!b) return '';
    const r = sum((await store.all('expenses')).filter(e => e.site_id === site_id && e.categorie === categorie && e.date_depense.startsWith(mois)), e => e.montant);
    const after = r + (Number(montant) || 0);
    if (after > b.montant) return `<span class="c-danger"><i class="fa-solid fa-triangle-exclamation"></i> Budget dépassé : ${num(after)} / ${num(b.montant)} FCFA</span>`;
    if (after >= b.montant * 0.8) return `<span class="c-warning"><i class="fa-solid fa-circle-exclamation"></i> Budget consommé à ${Math.round(after / b.montant * 100)} % (${num(after)} / ${num(b.montant)} FCFA)</span>`;
    return `<span class="c-success">Budget : ${num(after)} / ${num(b.montant)} FCFA</span>`;
  } catch { return ''; }
}

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
