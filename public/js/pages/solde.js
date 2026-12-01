import { store } from '../data/store.js';
import { isSuper, me } from '../auth.js';
import { esc, fcfa, num, iso, sum, MONTHS, MONTHS_SHORT, downloadCSV, compact } from '../utils.js';
import { barChart, lineChart, legend, bindTips } from '../charts.js';
import { printHTML } from '../ui.js';
import { CATEGORIES_DEPENSE, TYPES_ENCAISSEMENT } from '../data/catalog.js';
import { partDG } from '../domain.js';

export async function render({ el, app }) {
  const [sites, paymentsAll, expensesAll] = await store.many('sites', 'payments', 'expenses');
  const payments = app.bySite(paymentsAll), expenses = app.bySite(expensesAll);
  const years = [...new Set([...payments.map(p => p.date_paiement.slice(0, 4)), ...expenses.map(e => e.date_depense.slice(0, 4)), String(new Date().getFullYear())])].sort().reverse();
  let year = years[0];
  const visibleSites = app.site ? sites.filter(s => s.id === app.site) : isSuper() ? sites : sites.filter(s => s.id === me().site_id);

  function draw() {
    const P = payments.filter(p => p.date_paiement.startsWith(year)), E = expenses.filter(e => e.date_depense.startsWith(year));
    const inc = sum(P, p => p.montant), dg = sum(P, partDG), out = sum(E, e => e.montant), net = inc - dg - out;
    const before = sum(payments.filter(p => p.date_paiement < `${year}-01-01`), p => p.montant - partDG(p)) - sum(expenses.filter(e => e.date_depense < `${year}-01-01`), e => e.montant);
    let cumul = before;
    const rows = MONTHS.map((m, i) => {
      const k = `${year}-${String(i + 1).padStart(2, '0')}`;
      const pk = P.filter(p => p.date_paiement.startsWith(k));
      const a = sum(pk, p => p.montant), g = sum(pk, partDG), b = sum(E.filter(e => e.date_depense.startsWith(k)), e => e.montant);
      cumul += a - g - b; return { m, a, g, b, s: a - g - b, cumul };
    });
    const bySite = visibleSites.map(s => ({ s, a: sum(P.filter(p => p.site_id === s.id), p => p.montant), b: sum(E.filter(e => e.site_id === s.id), e => e.montant) }));
    const byType = Object.entries(TYPES_ENCAISSEMENT).map(([k, l]) => [l, sum(P.filter(p => p.type === k), p => p.montant)]).filter(x => x[1]);
    const byCat = Object.entries(CATEGORIES_DEPENSE).map(([k, c]) => [c.label, sum(E.filter(e => e.categorie === k), e => e.montant)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Finances · trésorerie consolidée${app.site ? ' — ' + esc(app.siteName(app.site)) : ''}</p><h1>Solde</h1></div>
        <div class="page-actions"><div class="segmented">${years.slice(0, 4).map(y => `<button data-y="${y}" class="${y === year ? 'active' : ''}">${y}</button>`).join('')}</div>
        <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button><button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button></div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${k('Encaissements', fcfa(inc), 'fa-circle-arrow-down', 'success', `${P.length} opérations`)}
        ${k('Décaissements', fcfa(out), 'fa-circle-arrow-up', 'danger', `${E.length} opérations · part Fonds DG : ${fcfa(dg)}`)}
        ${k('Résultat caisse principale', fcfa(net), 'fa-scale-balanced', net >= 0 ? 'primary' : 'danger', inc ? `Marge ${Math.round(net / inc * 100)} %` : '—')}
        ${k('Trésorerie cumulée', fcfa(rows[rows.length - 1].cumul), 'fa-vault', 'violet', `Report au 1ᵉʳ janvier : ${num(before)}`)}
      </div>
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card span-2"><div class="card-head"><div><h3>Évolution mensuelle ${year}</h3><p class="sub">Recettes, dépenses et trésorerie cumulée</p></div>${legend([{ label: 'Encaissements', color: '#16a34a' }, { label: 'Décaissements', color: '#f47a20' }])}</div>
          ${barChart(MONTHS_SHORT, [{ label: 'Encaissements', color: '#16a34a', values: rows.map(r => r.a) }, { label: 'Décaissements', color: '#f47a20', values: rows.map(r => r.b) }])}
          <div class="mt-2">${lineChart(MONTHS_SHORT, [{ label: 'Trésorerie cumulée', color: '#7c3aed', values: rows.map(r => r.cumul) }], { height: 140 })}</div></div>
        <div class="card"><div class="card-head"><h3>Recettes par nature</h3></div>
          <div class="list">${byType.map(([l, v]) => `<div class="flex between small"><span>${esc(l)}</span><b>${num(v)}</b></div><div class="progress"><span style="width:${v / (inc || 1) * 100}%;background:var(--success)"></span></div>`).join('')}</div>
          <div class="card-head mt-3"><h3>Dépenses par catégorie</h3></div>
          <div class="list">${byCat.map(([l, v]) => `<div class="flex between small"><span>${esc(l)}</span><b>${num(v)}</b></div><div class="progress"><span style="width:${v / (out || 1) * 100}%;background:var(--accent)"></span></div>`).join('')}</div></div>
      </div>
      <div class="grid ${visibleSites.length > 1 ? 'grid-2' : ''}">
        <div class="card solid"><div class="card-head"><h3>Tableau mensuel</h3></div><div class="table-wrap"><table class="table responsive"><thead><tr><th>Mois</th><th class="text-right">Encaissements</th><th class="text-right">Fonds DG</th><th class="text-right">Décaissements</th><th class="text-right">Solde</th><th class="text-right">Cumul</th></tr></thead><tbody>
          ${rows.map(r => `<tr><td class="cell-main" style="text-transform:capitalize"><b>${r.m}</b></td><td data-label="Encaissements" class="text-right c-success">${num(r.a)}</td><td data-label="Fonds DG" class="text-right" style="color:var(--violet)">${num(r.g)}</td><td data-label="Décaissements" class="text-right c-danger">${num(r.b)}</td><td data-label="Solde" class="text-right bold ${r.s < 0 ? 'c-danger' : ''}">${num(r.s)}</td><td data-label="Cumul" class="text-right">${num(r.cumul)}</td></tr>`).join('')}
          <tr style="background:var(--surface-2)"><td class="cell-main"><b>Total ${year}</b></td><td data-label="Encaissements" class="text-right bold c-success">${num(inc)}</td><td data-label="Fonds DG" class="text-right bold" style="color:var(--violet)">${num(dg)}</td><td data-label="Décaissements" class="text-right bold c-danger">${num(out)}</td><td data-label="Solde" class="text-right bold">${num(net)}</td><td></td></tr>
        </tbody></table></div></div>
        ${visibleSites.length > 1 ? `<div class="card solid"><div class="card-head"><h3>Comparatif par site</h3></div>
          ${barChart(bySite.map(x => x.s.nom.replace('Site ', '')), [{ label: 'Encaissements', color: '#1e4fa1', values: bySite.map(x => x.a) }, { label: 'Décaissements', color: '#f47a20', values: bySite.map(x => x.b) }], { height: 200 })}
          <div class="table-wrap mt-2"><table class="table responsive"><thead><tr><th>Site</th><th class="text-right">Recettes</th><th class="text-right">Dépenses</th><th class="text-right">Solde</th></tr></thead><tbody>
          ${bySite.map(x => `<tr><td class="cell-main"><b>${esc(x.s.nom)}</b><div class="small muted">${esc(x.s.ville)}</div></td><td data-label="Recettes" class="text-right">${num(x.a)}</td><td data-label="Dépenses" class="text-right">${num(x.b)}</td><td data-label="Solde" class="text-right bold ${x.a - x.b < 0 ? 'c-danger' : 'c-success'}">${num(x.a - x.b)}</td></tr>`).join('')}
          </tbody></table></div></div>` : ''}
      </div>`;
    bindTips(el);
    el.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { year = b.dataset.y; draw(); });
    el.querySelector('#csv').onclick = () => downloadCSV(`solde-${year}.csv`, rows, [{ label: 'Mois', value: 'm' }, { label: 'Encaissements', value: 'a' }, { label: 'Fonds DG', value: 'g' }, { label: 'Décaissements', value: 'b' }, { label: 'Solde', value: 's' }, { label: 'Cumul', value: 'cumul' }]);
    el.querySelector('#print').onclick = () => printHTML(`<div class="doc" style="padding:8mm"><div style="display:flex;gap:4mm;align-items:center;border-bottom:3px solid #1e4fa1;padding-bottom:3mm;margin-bottom:5mm"><img src="assets/img/logo.png" style="width:18mm"><div><b style="font-size:15pt;color:#1e4fa1">INSTITUT C-TECH</b><br>Rapport de trésorerie ${year} — ${esc(app.site ? app.siteName(app.site) : visibleSites.length > 1 ? 'Tous les sites' : visibleSites[0]?.nom || '')}</div></div>
      <table style="width:100%;border-collapse:collapse;font-size:10pt">${'<tr style="background:#eef4fd"><th style="text-align:left;padding:2mm">Mois</th><th style="text-align:right">Encaissements</th><th style="text-align:right">Décaissements</th><th style="text-align:right">Solde</th><th style="text-align:right;padding-right:2mm">Cumul</th></tr>' + rows.map(r => `<tr><td style="padding:1.5mm 2mm;text-transform:capitalize;border-bottom:1px solid #eee">${r.m}</td><td style="text-align:right;border-bottom:1px solid #eee">${num(r.a)}</td><td style="text-align:right;border-bottom:1px solid #eee">${num(r.b)}</td><td style="text-align:right;border-bottom:1px solid #eee">${num(r.s)}</td><td style="text-align:right;padding-right:2mm;border-bottom:1px solid #eee">${num(r.cumul)}</td></tr>`).join('')}
      <tr style="font-weight:bold"><td style="padding:2mm">TOTAL</td><td style="text-align:right">${num(inc)}</td><td style="text-align:right">${num(out)}</td><td style="text-align:right">${num(net)}</td><td></td></tr></table>
      <p style="margin-top:6mm;font-size:9pt;color:#666">Édité le ${new Date().toLocaleString('fr-FR')} par ${esc(me().nom_complet)}</p></div>`);
  }
  draw();
}

function k(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
