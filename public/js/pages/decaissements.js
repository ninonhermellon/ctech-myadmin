import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, fcfa, num, iso, fdate, normalize, downloadCSV, formData, options, debounce, sum, numberToFrench } from '../utils.js';
import { toast, formModal, confirmDialog, badge, empty, paginate, pager, printHTML } from '../ui.js';
import { nextNumber, lockInfo, lockBadge } from '../domain.js';
import { MODES_PAIEMENT, CATEGORIES_DEPENSE } from '../data/catalog.js';
import { donut, legend, bindTips } from '../charts.js';
import { dateRangePicker } from '../daterange.js';

export async function render({ el, app, query }) {
  const d = new Date();
  const state = { q: '', cat: '', page: 1, range: [iso(new Date(d.getFullYear(), d.getMonth(), 1)), iso(d)] };
  let sites = await store.all('sites');
  let all = [], rowsAll = [];
  const load = async () => { all = await store.all('expenses'); rowsAll = app.bySite(all); };
  await load();

  el.innerHTML = `
    <div class="page-head">
      <div><p class="eyebrow">Finances · dépenses et sorties de caisse</p><h1>Décaissements</h1></div>
      <div class="page-actions">${can('decaissements', 'c') ? '<button class="btn btn-accent" id="add"><i class="fa-solid fa-plus"></i> Nouveau décaissement</button>' : ''}</div>
    </div><div id="body"></div>`;
  const body = el.querySelector('#body');

  function draw() {
    const [from, to] = state.range; const q = normalize(state.q);
    let rows = rowsAll.filter(x => x.date_depense >= from && x.date_depense <= to);
    const periodRows = rows;
    if (state.cat) rows = rows.filter(x => x.categorie === state.cat);
    if (q) rows = rows.filter(x => normalize(`${x.piece_no} ${x.libelle} ${x.beneficiaire || ''}`).includes(q));
    rows.sort((a, b) => (b.date_depense + b.created_at).localeCompare(a.date_depense + a.created_at));
    const total = sum(rows, x => x.montant);
    const cats = Object.entries(CATEGORIES_DEPENSE).map(([k, c]) => ({ key: k, label: c.label, color: c.color, value: sum(periodRows.filter(x => x.categorie === k), x => x.montant) })).filter(c => c.value > 0).sort((a, b) => b.value - a.value);
    const p = paginate(rows, state.page, 20); state.page = p.page;

    body.innerHTML = `
      <div class="grid grid-3" style="margin-bottom:1.25rem">
        <div class="card span-2">
          <div class="card-head"><div><h3>Répartition des dépenses</h3><p class="sub">Période sélectionnée</p></div><span id="drp"></span></div>
          <div class="grid" style="grid-template-columns:minmax(0,14rem) 1fr;align-items:center" id="rep">
            ${donut(cats, { center: compactNum(sum(cats, c => c.value)), sub: 'FCFA' })}
            <div class="list">${cats.slice(0, 6).map(c => `<button class="list-item" data-cat="${c.key}" style="cursor:pointer;text-align:left;${state.cat === c.key ? 'border-color:var(--primary)' : ''}"><span class="kpi-icon" style="background:${c.color}22;color:${c.color}"><i class="fa-solid ${CATEGORIES_DEPENSE[c.key].icon}"></i></span><span class="grow"><b>${esc(c.label)}</b><span>${Math.round(c.value / (sum(cats, x => x.value) || 1) * 100)}%</span></span><b class="nowrap">${num(c.value)}</b></button>`).join('') || empty('Aucune dépense')}</div>
          </div>
        </div>
        <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Total décaissé</span><span class="kpi-icon tone-danger"><i class="fa-solid fa-circle-arrow-up"></i></span></div>
          <div class="kpi-value" style="font-size:1.6rem">${fcfa(total)}</div><div class="kpi-foot">${rows.length} opération(s)${state.cat ? ' · ' + esc(CATEGORIES_DEPENSE[state.cat].label) : ''}</div>
          ${state.cat ? '<button class="btn btn-sm btn-ghost" data-cat="">Toutes catégories</button>' : ''}
          <div class="list mt-1">${Object.entries(MODES_PAIEMENT).map(([k, m]) => { const v = sum(rows.filter(x => x.mode === k), x => x.montant); return v ? `<div class="flex between small"><span><i class="fa-solid ${m.icon} muted"></i> ${m.label}</span><b>${num(v)}</b></div>` : ''; }).join('')}</div>
        </div>
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="N° pièce, libellé, bénéficiaire…" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-cat" aria-label="Catégorie"><option value="">Toutes catégories</option>${Object.entries(CATEGORIES_DEPENSE).map(([k, c]) => `<option value="${k}" ${state.cat === k ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
          <button class="btn btn-ghost btn-sm" id="csv"><i class="fa-solid fa-file-csv"></i> CSV</button>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Pièce</th><th>Date</th><th>Libellé</th><th>Catégorie</th>${!app.site && isSuper() ? '<th>Site</th>' : ''}<th>Mode</th><th class="text-right">Montant</th><th></th></tr></thead><tbody>
        ${p.rows.map(x => { const c = CATEGORIES_DEPENSE[x.categorie] || CATEGORIES_DEPENSE.autre; return `<tr>
          <td data-label="Pièce" class="bold nowrap">${esc(x.piece_no)}</td><td data-label="Date" class="nowrap">${fdate(x.date_depense)}</td>
          <td class="cell-main"><b>${esc(x.libelle)}</b>${x.beneficiaire ? `<div class="small muted">${esc(x.beneficiaire)}</div>` : ''}${x.motif ? `<div class="tiny" style="color:var(--accent)"><i class="fa-regular fa-comment"></i> ${esc(x.motif)}</div>` : ''}</td>
          <td data-label="Catégorie"><span class="badge plain" style="background:${c.color}1f;color:${c.color}"><i class="fa-solid ${c.icon}"></i> ${esc(c.label)}</span></td>
          ${!app.site && isSuper() ? `<td data-label="Site" class="nowrap">${esc(app.siteName(x.site_id))}</td>` : ''}
          <td data-label="Mode" class="small">${esc(MODES_PAIEMENT[x.mode]?.label || x.mode)}</td>
          <td data-label="Montant" class="text-right bold c-danger nowrap">− ${num(x.montant)}</td>
          <td><div class="actions"><button class="icon-btn sm" data-print="${x.id}" title="Bon de décaissement" aria-label="Imprimer"><i class="fa-solid fa-print"></i></button>
            ${lockInfo(x).locked ? lockBadge(x) : `${can('decaissements', 'u') && !x.payment_id ? `<button class="icon-btn sm" data-edit="${x.id}" aria-label="Modifier" title="${lockInfo(x).label}"><i class="fa-solid fa-pen"></i></button>` : ''}
            ${can('decaissements', 'd') ? `<button class="icon-btn sm" data-del="${x.id}" aria-label="Supprimer" title="${lockInfo(x).label}"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}`}</div></td></tr>`; }).join('')}
        </tbody></table></div>${pager(p)}` : empty('Aucun décaissement sur cette période', 'fa-receipt')}
      </div>`;
    if (innerWidth < 768) body.querySelector('#rep').style.gridTemplateColumns = '1fr';
    dateRangePicker(body.querySelector('#drp'), state.range, r => { state.range = r; state.page = 1; draw(); });
    bindTips(body);
    body.querySelector('#q').addEventListener('input', debounce(e => { state.q = e.target.value; state.page = 1; draw(); const i = body.querySelector('#q'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }, 300));
    body.querySelector('#f-cat').onchange = e => { state.cat = e.target.value; state.page = 1; draw(); };
    body.querySelector('#csv').onclick = () => downloadCSV(`decaissements-${state.range[0]}_${state.range[1]}.csv`, rows, [
      { label: 'Pièce', value: 'piece_no' }, { label: 'Date', value: 'date_depense' }, { label: 'Libellé', value: 'libelle' }, { label: 'Catégorie', value: x => CATEGORIES_DEPENSE[x.categorie]?.label },
      { label: 'Bénéficiaire', value: 'beneficiaire' }, { label: 'Site', value: x => app.siteName(x.site_id) }, { label: 'Mode', value: x => MODES_PAIEMENT[x.mode]?.label }, { label: 'Montant', value: 'montant' },
    ]);
  }
  draw();
  const reload = async () => { await load(); draw(); };

  el.addEventListener('click', async e => {
    const c = e.target.closest('[data-cat]'); if (c) { state.cat = state.cat === c.dataset.cat ? '' : c.dataset.cat; state.page = 1; draw(); }
    if (e.target.closest('[data-page]')) { state.page = Number(e.target.closest('[data-page]').dataset.page); draw(); }
    const ed = e.target.closest('[data-edit]'); if (ed) openForm(all.find(x => x.id === ed.dataset.edit));
    const pr = e.target.closest('[data-print]'); if (pr) printVoucher(all.find(x => x.id === pr.dataset.print));
    const del = e.target.closest('[data-del]');
    if (del) {
      const x = all.find(y => y.id === del.dataset.del);
      if (await confirmDialog({ title: 'Supprimer ce décaissement ?', message: `<b>${esc(x.libelle)}</b> — ${fcfa(x.montant)}<br>Cette action est irréversible.`, confirmLabel: 'Supprimer' })) {
        await store.remove('expenses', x.id, `Décaissement ${x.piece_no} (${num(x.montant)} FCFA)`, x.site_id); toast('Décaissement supprimé'); reload();
      }
    }
  });
  el.querySelector('#add')?.addEventListener('click', () => openForm());
  if (query.nouveau && can('decaissements', 'c')) { history.replaceState(null, '', '#/finances/decaissements'); openForm(); }

  function openForm(x) {
    const isNew = !x; const u = me();
    x = x || { categorie: 'fournitures', mode: 'especes', date_depense: iso(), site_id: app.site || u.site_id || sites[0]?.id };
    const siteList = isSuper() ? sites : sites.filter(s => s.id === u.site_id);
    formModal({
      title: isNew ? '<i class="fa-solid fa-circle-arrow-up c-accent"></i> Nouveau décaissement' : `Modifier ${esc(x.piece_no)}`,
      body: `<div class="form-grid">
        <div class="field full"><label>Libellé *</label><input class="input" name="libelle" required value="${esc(x.libelle || '')}" placeholder="Ex. Achat de rames de papier"></div>
        <div class="field"><label>Catégorie *</label><select class="select" name="categorie">${Object.entries(CATEGORIES_DEPENSE).filter(([k, c]) => !c.auto || k === x.categorie).map(([k, c]) => `<option value="${k}" ${x.categorie === k ? 'selected' : ''}>${c.label}</option>`).join('')}</select></div>
        <div class="field"><label>Site *</label><select class="select" name="site_id" ${siteList.length === 1 ? 'disabled' : ''}>${options(siteList, x.site_id)}</select></div>
        <div class="field"><label>Montant (FCFA) *</label><input class="input" type="number" min="1" name="montant" required value="${x.montant ?? ''}" style="font-weight:700"></div>
        <div class="field"><label>Date *</label><input class="input" type="date" name="date_depense" required value="${esc(x.date_depense)}" max="${iso()}"></div>
        <div class="field"><label>Mode de paiement</label><select class="select" name="mode">${Object.entries(MODES_PAIEMENT).map(([k, m]) => `<option value="${k}" ${x.mode === k ? 'selected' : ''}>${m.label}</option>`).join('')}</select></div>
        <div class="field"><label>Bénéficiaire</label><input class="input" name="beneficiaire" value="${esc(x.beneficiaire || '')}"></div>
        <div class="field full"><label>Référence / justificatif</label><input class="input" name="justificatif" value="${esc(x.justificatif || '')}" placeholder="N° facture, référence transaction…"></div>
      </div>`,
      async onSubmit(form) {
        const v = formData(form);
        if (siteList.length === 1) v.site_id = siteList[0].id;
        if (isNew) {
          v.piece_no = nextNumber(all, 'piece_no', 'D'); v.saisi_par = me().nom_complet;
          await store.insert('expenses', v, `Décaissement ${v.piece_no} — ${v.libelle} (${num(v.montant)} FCFA)`); toast('Décaissement enregistré');
        } else { await store.update('expenses', x.id, v, `Décaissement ${x.piece_no}`); toast('Décaissement modifié'); }
        await reload();
      },
    });
  }

  async function printVoucher(x) {
    const st = await store.settings(); const site = sites.find(s => s.id === x.site_id);
    printHTML(`<div class="receipt doc"><div class="r-head"><img src="assets/img/logo.png" alt=""><div style="flex:1"><b style="font-size:1.2rem;color:#1e4fa1">INSTITUT C-TECH</b><div style="font-size:.75rem;color:#555">${esc(site?.nom || '')} — ${esc(site?.ville || '')} · Agrément ${esc(st.agrement || '')}</div></div>
      <div style="text-align:right"><b>BON DE DÉCAISSEMENT</b><br><b>N° ${esc(x.piece_no)}</b><div style="font-size:.75rem">${fdate(x.date_depense, { day: '2-digit', month: 'long', year: 'numeric' })}</div></div></div>
      <table><tr><td style="width:35%;color:#555">Libellé</td><td><b>${esc(x.libelle)}</b></td></tr><tr><td style="color:#555">Catégorie</td><td>${esc(CATEGORIES_DEPENSE[x.categorie]?.label)}</td></tr>
      <tr><td style="color:#555">Bénéficiaire</td><td>${esc(x.beneficiaire || '—')}</td></tr><tr><td style="color:#555">Mode</td><td>${esc(MODES_PAIEMENT[x.mode]?.label || '')} ${x.justificatif ? '— ' + esc(x.justificatif) : ''}</td></tr>
      <tr><td style="color:#555">Somme en lettres</td><td style="font-style:italic">${esc(numberToFrench(x.montant))} francs CFA</td></tr></table>
      <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:1.2rem"><div class="amount">${num(x.montant)} FCFA</div>
      <div style="display:flex;gap:3rem;font-size:.8rem;text-align:center"><div>Le bénéficiaire<br><br><br>&nbsp;</div><div>Le chef de centre<br><br><br>&nbsp;</div></div></div></div>`);
  }
}

function compactNum(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' M' : n >= 1e3 ? Math.round(n / 1e3) + ' k' : String(n); }
