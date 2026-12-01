// Fonds spécial DG : deuxième caisse alimentée chaque jour par 10 % des encaissements (taux paramétrable),
// transférée (décaissement) le jour J ou plus tard sur le compte personnel du DG.
import { store } from '../data/store.js';
import { can, me, isSuper } from '../auth.js';
import { esc, iso, fdate, fcfa, num, sum, MONTHS, DAYS, parseDate, numberToFrench, options, downloadCSV, groupBy } from '../utils.js';
import { toast, formModal, confirmDialog, empty, printHTML, badge } from '../ui.js';
import { officialPage } from '../docs.js';
import { partDG, netMontant, nextNumber, lockInfo, lockBadge } from '../domain.js';
import { MODES_PAIEMENT } from '../data/catalog.js';

export async function render({ el, app, query }) {
  const [sites, settings] = await Promise.all([store.all('sites'), store.settings()]);
  const visibleSites = app.site ? sites.filter(s => s.id === app.site) : isSuper() ? sites : sites.filter(s => s.id === me().site_id);
  const state = { site: visibleSites.length === 1 ? visibleSites[0].id : '', month: query.mois || iso().slice(0, 7) };
  const taux = Number(settings.taux_fonds_dg ?? 10);
  let D = {};
  const load = async () => {
    const [payments, transferts] = await store.many('payments', 'fonds_dg_transferts');
    D = { payments: app.bySite(payments), transferts: app.bySite(transferts) };
  };
  await load();

  const inSite = r => !state.site || r.site_id === state.site;
  /** Solde du fonds à une date (incluse) pour un site ou tous */
  const soldeAt = (date, site = state.site) => {
    const s = r => !site || r.site_id === site;
    return sum(D.payments.filter(p => s(p) && p.date_paiement <= date), partDG) - sum(D.transferts.filter(t => s(t) && t.date_transfert <= date), t => t.montant);
  };

  function draw() {
    const [y, m] = state.month.split('-').map(Number);
    const P = D.payments.filter(inSite), T = D.transferts.filter(inSite);
    const totalAlim = sum(P, partDG), totalTr = sum(T, t => t.montant), solde = totalAlim - totalTr;
    const today = iso();
    const partJour = sum(P.filter(p => p.date_paiement === today), partDG);
    const pM = P.filter(p => p.date_paiement.startsWith(state.month)), tM = T.filter(t => t.date_transfert.startsWith(state.month));
    const byDay = groupBy(pM, 'date_paiement'), trDay = groupBy(tM, 'date_transfert');
    const days = [...new Set([...Object.keys(byDay), ...Object.keys(trDay)])].sort();
    const firstDay = `${state.month}-01`;
    let cumul = soldeAt(iso(new Date(y, m - 1, 0)));
    const rows = days.map(d => {
      const enc = sum(byDay[d] || [], netMontant), part = sum(byDay[d] || [], partDG), tr = sum(trDay[d] || [], t => t.montant);
      cumul += part - tr; return { d, enc, part, tr, cumul };
    });
    const canT = can('fonds_dg', 'c');
    const perSite = state.site ? [] : visibleSites.map(s => ({ s, solde: soldeAt('9999-12-31', s.id) })).filter(x => x.solde || D.payments.some(p => p.site_id === x.s.id));

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Finances · deuxième caisse — ${num(taux)} % des encaissements de chaque journée</p><h1>Fonds spécial DG</h1></div>
        <div class="page-actions">
          ${visibleSites.length > 1 ? `<select class="select" id="f-site" style="width:auto">${'<option value="">Tous les sites</option>' + options(visibleSites, state.site)}</select>` : ''}
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Relevé</button>
          ${canT ? '<button class="btn btn-primary" id="transfer"><i class="fa-solid fa-building-columns"></i> Transférer au DG</button>' : ''}
        </div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Solde du fonds', fcfa(solde), 'fa-vault', 'violet', solde > 0 ? 'à transférer au DG' : 'rien à transférer')}
        ${kpi('Part du jour', fcfa(partJour), 'fa-calendar-day', 'accent', `${num(taux)} % des encaissements d'aujourd'hui`)}
        ${kpi('Alimentation cumulée', fcfa(totalAlim), 'fa-circle-arrow-down', 'success', 'depuis l\'ouverture')}
        ${kpi('Transféré au DG', fcfa(totalTr), 'fa-building-columns', 'primary', `${T.length} transfert(s)`)}
      </div>
      ${perSite.length ? `<div class="card solid" style="margin-bottom:1.25rem"><div class="card-head"><h3>Solde par site</h3></div><div class="grid grid-auto">${perSite.map(x => `<div class="list-item"><span class="kpi-icon tone-violet"><i class="fa-solid fa-vault"></i></span><span class="grow"><b>${esc(x.s.nom)}</b><span>${esc(x.s.ville)}</span></span><b>${fcfa(x.solde)}</b></div>`).join('')}</div></div>` : ''}
      <div class="grid grid-3">
        <div class="card solid span-2">
          <div class="tt-monthbar" style="margin-bottom:1rem"><button class="icon-btn" data-month="-1" aria-label="Mois précédent"><i class="fa-solid fa-chevron-left"></i></button>
            <div class="grow text-center"><b style="font-size:1.1rem;text-transform:capitalize">${MONTHS[m - 1]} ${y}</b><div class="small muted">Report au ${fdate(firstDay)} : ${fcfa(soldeAt(iso(new Date(y, m - 1, 0))))}</div></div>
            <button class="icon-btn" data-month="1" aria-label="Mois suivant"><i class="fa-solid fa-chevron-right"></i></button></div>
          ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Journée</th><th class="text-right">Encaissements nets</th><th class="text-right">Part DG (${num(taux)} %)</th><th class="text-right">Transferts</th><th class="text-right">Solde du fonds</th></tr></thead><tbody>
            ${rows.map(r => `<tr><td class="cell-main"><b>${DAYS[parseDate(r.d).getDay()]}</b> ${fdate(r.d)}</td><td data-label="Encaissements" class="text-right">${num(r.enc)}</td><td data-label="Part DG" class="text-right c-success bold">+ ${num(r.part)}</td><td data-label="Transferts" class="text-right ${r.tr ? 'c-danger' : 'muted'}">${r.tr ? '− ' + num(r.tr) : '—'}</td><td data-label="Solde" class="text-right bold">${num(r.cumul)}</td></tr>`).join('')}
            <tr style="background:var(--surface-2)"><td class="cell-main"><b>Total du mois</b></td><td data-label="Encaissements" class="text-right bold">${num(sum(rows, r => r.enc))}</td><td data-label="Part DG" class="text-right bold c-success">${num(sum(rows, r => r.part))}</td><td data-label="Transferts" class="text-right bold c-danger">${num(sum(rows, r => r.tr))}</td><td></td></tr>
            </tbody></table></div>` : empty('Aucun mouvement ce mois-ci', 'fa-vault')}
        </div>
        <div class="card solid"><div class="card-head"><h3>Transferts au DG</h3></div>
          ${T.length ? `<div class="list">${[...T].sort((a, b) => (b.date_transfert + b.created_at).localeCompare(a.date_transfert + a.created_at)).slice(0, 30).map(t => `<div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-building-columns"></i></span>
            <span class="grow"><b>${fcfa(t.montant)}</b><span>${fdate(t.date_transfert)} · ${esc(MODES_PAIEMENT[t.mode]?.label || t.mode)}${state.site ? '' : ' · ' + esc(app.siteName(t.site_id))}${t.reference ? ' · ' + esc(t.reference) : ''}</span></span>
            <button class="icon-btn sm" data-bord="${t.id}" title="Bordereau" aria-label="Bordereau"><i class="fa-solid fa-print"></i></button>
            ${lockInfo(t).locked ? lockBadge(t) : can('fonds_dg', 'd') ? `<button class="icon-btn sm" data-del="${t.id}" title="${lockInfo(t).label}" aria-label="Supprimer"><i class="fa-regular fa-trash-can c-danger"></i></button>` : ''}</div>`).join('')}</div>` : empty('Aucun transfert', 'fa-building-columns')}
        </div>
      </div>`;

    el.querySelector('#f-site')?.addEventListener('change', e => { state.site = e.target.value; draw(); });
    el.querySelectorAll('[data-month]').forEach(b => b.onclick = () => { state.month = iso(new Date(y, m - 1 + Number(b.dataset.month), 1)).slice(0, 7); draw(); });
    el.querySelector('#transfer')?.addEventListener('click', transfer);
    el.querySelectorAll('[data-bord]').forEach(b => b.onclick = () => bordereau(D.transferts.find(t => t.id === b.dataset.bord)));
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const t = D.transferts.find(x => x.id === b.dataset.del);
      if (!(await confirmDialog({ title: 'Supprimer ce transfert ?', message: `${fcfa(t.montant)} du ${fdate(t.date_transfert)}`, confirmLabel: 'Supprimer' }))) return;
      try { await store.remove('fonds_dg_transferts', t.id, `Transfert Fonds DG ${t.numero}`, t.site_id); toast('Transfert supprimé'); await load(); draw(); } catch (e) { toast(e.message, 'error'); }
    });
    el.querySelector('#csv').onclick = () => downloadCSV(`fonds-dg-${state.month}.csv`, rows, [
      { label: 'Date', value: 'd' }, { label: 'Encaissements nets', value: 'enc' }, { label: `Part DG ${taux} %`, value: 'part' }, { label: 'Transferts', value: 'tr' }, { label: 'Solde', value: 'cumul' },
    ]);
    el.querySelector('#print').onclick = () => {
      const body = `<table class="doc-table doc-id"><tr><th>Site</th><td>${esc(state.site ? app.siteName(state.site) : 'Tous les sites')}</td><th>Période</th><td style="text-transform:capitalize">${MONTHS[m - 1]} ${y}</td></tr></table>
        <table class="doc-table doc-total"><tr><th>Report</th><td>${fcfa(soldeAt(iso(new Date(y, m - 1, 0))))}</td><th>Alimentation du mois</th><td>${fcfa(sum(rows, r => r.part))}</td></tr><tr><th>Transferts du mois</th><td>${fcfa(sum(rows, r => r.tr))}</td><th>Solde fin de mois</th><td><b>${fcfa(soldeAt(iso(new Date(y, m, 0))))}</b></td></tr></table>
        <table class="doc-grid"><thead><tr><th>Journée</th><th>Encaissements nets</th><th>Part DG (${num(taux)} %)</th><th>Transferts</th><th>Solde</th></tr></thead><tbody>
        ${rows.map(r => `<tr><td>${esc(DAYS[parseDate(r.d).getDay()].slice(0, 3))}. ${fdate(r.d, { day: '2-digit', month: '2-digit', year: 'numeric' })}</td><td class="r">${num(r.enc)}</td><td class="r">${num(r.part)}</td><td class="r">${r.tr ? num(r.tr) : ''}</td><td class="r"><b>${num(r.cumul)}</b></td></tr>`).join('') || '<tr><td colspan="5" class="c">Aucun mouvement</td></tr>'}</tbody></table>
        <div class="doc-signs"><div><b>Le/La caissier(ère)</b><div class="doc-stamp">Signature</div></div><div><b>Le Directeur Général</b><div class="doc-stamp">Signature</div></div></div>`;
      printHTML(officialPage({ settings, sites, title: 'RELEVÉ DU FONDS SPÉCIAL DG', body }), { title: 'Relevé du Fonds spécial DG' });
    };
  }

  function transfer() {
    const siteList = visibleSites;
    const site0 = state.site || (siteList.length === 1 ? siteList[0].id : '');
    formModal({
      title: '<i class="fa-solid fa-building-columns c-primary"></i> Transfert au compte du DG',
      submitLabel: 'Enregistrer le transfert',
      body: `<div class="form-grid">
        <div class="field"><label for="t-site">Site *</label><select class="select" id="t-site" name="site_id" required ${siteList.length === 1 ? 'disabled' : ''}>${options(siteList, site0, { empty: siteList.length > 1 ? '— Choisir —' : undefined })}</select></div>
        <div class="field"><label>Solde disponible</label><div class="kpi-value" id="t-dispo" style="font-size:1.25rem">—</div></div>
        <div class="field"><label for="t-m">Montant transféré (FCFA) *</label><input class="input" type="number" id="t-m" name="montant" required min="1" style="font-weight:700"></div>
        <div class="field"><label for="t-d">Date du transfert *</label><input class="input" type="date" id="t-d" name="date_transfert" required value="${iso()}" max="${iso()}"></div>
        <div class="field"><label for="t-mode">Mode</label><select class="select" id="t-mode" name="mode">${Object.entries(MODES_PAIEMENT).map(([k, v]) => `<option value="${k}" ${k === 'virement' ? 'selected' : ''}>${v.label}</option>`).join('')}</select></div>
        <div class="field"><label for="t-ref">Référence (n° d'opération)</label><input class="input" id="t-ref" name="reference"></div>
        <div class="field full"><label for="t-cpt">Compte de destination</label><input class="input" id="t-cpt" name="compte_destination" value="${esc(settings.compte_dg || '')}" placeholder="Compte personnel du DG (banque, n° Mobile Money…)"></div>
        <div class="field full"><label for="t-obs">Observation</label><input class="input" id="t-obs" name="observation"></div>
      </div>`,
      onMount(fm) {
        const upd = () => {
          const s = fm.querySelector('#t-site').disabled ? siteList[0]?.id : fm.querySelector('#t-site').value;
          const dispo = s ? soldeAt('9999-12-31', s) : 0;
          fm.querySelector('#t-dispo').textContent = s ? fcfa(dispo) : '—';
          if (!fm.montant.dataset.touched) fm.montant.value = dispo > 0 ? dispo : '';
        };
        fm.querySelector('#t-site').onchange = upd; fm.montant.oninput = () => { fm.montant.dataset.touched = '1'; };
        upd();
      },
      async onSubmit(fm) {
        const site_id = fm.querySelector('#t-site').disabled ? siteList[0]?.id : fm.site_id.value;
        if (!site_id) throw new Error('Choisissez le site.');
        const montant = Number(fm.montant.value); const dispo = soldeAt('9999-12-31', site_id);
        if (!(montant > 0)) throw new Error('Montant invalide.');
        if (montant > dispo && !(await confirmDialog({ title: 'Montant supérieur au solde', message: `Le solde du fonds pour ce site est de <b>${fcfa(dispo)}</b>. Transférer ${fcfa(montant)} quand même ?`, confirmLabel: 'Transférer', tone: 'warning', icon: 'fa-triangle-exclamation' }))) throw new Error('Transfert annulé');
        const all = await store.all('fonds_dg_transferts', { force: true });
        const t = await store.insert('fonds_dg_transferts', {
          numero: nextNumber(all, 'numero', 'FDG'), site_id, montant, date_transfert: fm.date_transfert.value, mode: fm.mode.value,
          reference: fm.reference.value.trim() || null, compte_destination: fm.compte_destination.value.trim() || null, observation: fm.observation.value.trim() || null, saisi_par: me().nom_complet,
        }, `Transfert Fonds spécial DG (${num(montant)} FCFA)`);
        toast(`Transfert enregistré — ${fcfa(montant)}`); await load(); draw();
        if (await confirmDialog({ title: 'Transfert enregistré', message: 'Imprimer le bordereau de transfert ?', confirmLabel: 'Imprimer', cancelLabel: 'Fermer', tone: 'success', icon: 'fa-print' })) bordereau(t);
      },
    });
  }

  function bordereau(t) {
    const body = `<table class="doc-table"><tr><th>N° de bordereau</th><td><b>${esc(t.numero || '')}</b></td></tr><tr><th>Date du transfert</th><td>${fdate(t.date_transfert, { day: '2-digit', month: 'long', year: 'numeric' })}</td></tr>
      <tr><th>Site</th><td>${esc(app.siteName(t.site_id))}</td></tr><tr><th>Montant</th><td><b style="font-size:13pt">${fcfa(t.montant)}</b></td></tr>
      <tr><th>Somme en lettres</th><td style="font-style:italic">${esc(numberToFrench(t.montant))} francs CFA</td></tr>
      <tr><th>Mode</th><td>${esc(MODES_PAIEMENT[t.mode]?.label || t.mode)}${t.reference ? ' — Réf. ' + esc(t.reference) : ''}</td></tr>
      <tr><th>Compte de destination</th><td>${esc(t.compte_destination || '—')}</td></tr><tr><th>Observation</th><td>${esc(t.observation || '—')}</td></tr>
      <tr><th>Saisi par</th><td>${esc(t.saisi_par || '')}</td></tr></table>
      <p>Transfert du Fonds spécial DG (${num(taux)} % des encaissements journaliers) vers le compte personnel du Directeur Général.</p>
      <div class="doc-signs"><div><b>Le/La caissier(ère)</b><div class="doc-stamp">Signature</div></div><div><b>Le Directeur Général</b><div class="doc-stamp">Reçu le</div></div></div>`;
    printHTML(officialPage({ settings, sites, title: 'BORDEREAU DE TRANSFERT — FONDS SPÉCIAL DG', body }), { title: `Bordereau ${t.numero}` });
  }

  draw();
}

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.4rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
