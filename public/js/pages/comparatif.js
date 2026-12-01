// Tableau de bord comparatif des sites (Direction Générale) : classement, recouvrement, rentabilité par filière
import { store } from '../data/store.js';
import { isSuper } from '../auth.js';
import { esc, num, fcfa, iso, sum, MONTHS, downloadCSV } from '../utils.js';
import { empty } from '../ui.js';
import { makeCtx, studentBalance, netMontant, partDG } from '../domain.js';
import { barChart, legend, bindTips } from '../charts.js';

export async function render({ el, app }) {
  if (!isSuper()) { el.innerHTML = `<div class="card">${empty('Réservé à la Direction Générale', 'fa-lock')}</div>`; return; }
  const [sites, secteurs, filieres, sessions, students, payments, expenses, emargements, presences, clotures] = await Promise.all(
    ['sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments', 'expenses', 'emargements'].map(t => store.all(t)).concat([store.all('presences').catch(() => []), store.all('clotures').catch(() => [])]));
  const ctx = makeCtx({ sites, secteurs, filieres, sessions });
  const now = new Date();
  const state = { periode: 'mois', month: iso().slice(0, 7), year: String(now.getFullYear()), metric: 'resultat' };
  const actives = sites.filter(s => s.actif !== false);

  const inPeriod = d => state.periode === 'mois' ? String(d || '').startsWith(state.month) : String(d || '').startsWith(state.year);
  const compute = () => actives.map(s => {
    const P = payments.filter(p => p.site_id === s.id && inPeriod(p.date_paiement)), E = expenses.filter(e => e.site_id === s.id && inPeriod(e.date_depense));
    const St = students.filter(x => x.site_id === s.id);
    const act = St.filter(x => ['actif', 'preinscrit'].includes(x.statut));
    const bal = act.map(x => studentBalance(x, payments, ctx));
    const expected = sum(bal, b => b.expected), paid = sum(bal, b => Math.min(b.paid, b.expected));
    const enc = sum(P, netMontant), dg = sum(P, partDG), dec = sum(E, e => e.montant);
    const em = emargements.filter(e => e.site_id === s.id && inPeriod(e.date));
    const cl = clotures.filter(c => c.site_id === s.id && inPeriod(c.date));
    return {
      s, enc, dg, dec, resultat: enc - dg - dec, effectif: act.length, nouveaux: St.filter(x => inPeriod(x.date_inscription)).length,
      abandons: St.filter(x => x.statut === 'abandon').length, recouvrement: expected ? paid / expected * 100 : 100, impayes: sum(bal, b => b.arrears),
      seances: em.length, presences: presences.filter(p => p.site_id === s.id && inPeriod(p.date)).length, ecarts: sum(cl, c => Math.abs(c.ecart || 0)),
      parEtudiant: act.length ? enc / act.length : 0,
    };
  });

  const METRICS = { resultat: ['Résultat (caisse principale)', true], enc: ['Encaissements', true], recouvrement: ['Taux de recouvrement', false], effectif: ['Effectif actif', false], nouveaux: ['Nouvelles inscriptions', false], impayes: ['Impayés (moins = mieux)', true] };
  const draw = () => {
    const rows = compute();
    const ranked = [...rows].sort((a, b) => state.metric === 'impayes' ? a.impayes - b.impayes : b[state.metric] - a[state.metric]);
    const T = { enc: sum(rows, r => r.enc), dec: sum(rows, r => r.dec), dg: sum(rows, r => r.dg), eff: sum(rows, r => r.effectif), imp: sum(rows, r => r.impayes) };
    const label = state.periode === 'mois' ? `${MONTHS[Number(state.month.slice(5)) - 1]} ${state.month.slice(0, 4)}` : state.year;
    // Rentabilité par filière (toutes les filières, tous sites)
    const fil = filieres.map(f => {
      const st = students.filter(x => x.filiere_id === f.id && ['actif', 'preinscrit'].includes(x.statut));
      const P = payments.filter(p => inPeriod(p.date_paiement) && st.some(x => x.id === p.student_id));
      return { f, n: st.length, enc: sum(P, netMontant), imp: sum(st.map(x => studentBalance(x, payments, ctx)), b => b.arrears) };
    }).filter(x => x.n || x.enc).sort((a, b) => b.enc - a.enc);
    const medal = i => ['🥇', '🥈', '🥉'][i] || `${i + 1}ᵉ`;
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Direction Générale · performances comparées · ${esc(label)}</p><h1>Comparatif des sites</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button></div></div>
      <div class="filters mb-2">
        <div class="segmented">${[['mois', 'Mois'], ['annee', 'Année']].map(([k, l]) => `<button data-per="${k}" class="${state.periode === k ? 'active' : ''}">${l}</button>`).join('')}</div>
        ${state.periode === 'mois' ? `<input class="input" type="month" id="f-month" value="${state.month}" style="width:auto" aria-label="Mois">` : `<select class="select" id="f-year" aria-label="Année">${[0, 1, 2, 3].map(i => now.getFullYear() - i).map(y => `<option ${String(y) === state.year ? 'selected' : ''}>${y}</option>`).join('')}</select>`}
        <select class="select" id="f-metric" aria-label="Classer par">${Object.entries(METRICS).map(([k, [l]]) => `<option value="${k}" ${state.metric === k ? 'selected' : ''}>Classer par : ${l}</option>`).join('')}</select>
      </div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Encaissements (tous sites)', fcfa(T.enc), 'fa-arrow-trend-up', 'success', label)}
        ${kpi('Résultat caisse principale', fcfa(T.enc - T.dg - T.dec), 'fa-scale-balanced', T.enc - T.dg - T.dec >= 0 ? 'primary' : 'danger', `après Fonds DG (${fcfa(T.dg)}) et dépenses`)}
        ${kpi('Effectif actif', num(T.eff), 'fa-user-graduate', 'info', `${actives.length} sites`)}
        ${kpi('Impayés à ce jour', fcfa(T.imp), 'fa-sack-xmark', 'danger', 'tous sites')}
      </div>
      <div class="card solid mb-2"><div class="card-head"><h3>Classement — ${esc(METRICS[state.metric][0])}</h3></div>
        <div class="rank-list">${ranked.map((r, i) => `<div class="rank-item ${i < 3 ? 'top' : ''}"><span class="rank-medal">${medal(i)}</span><span class="grow"><b>${esc(r.s.nom)}</b><span class="tiny muted">${esc(r.s.ville)}</span></span>
          <b>${state.metric === 'recouvrement' ? Math.round(r.recouvrement) + ' %' : METRICS[state.metric][1] ? fcfa(r[state.metric]) : num(r[state.metric])}</b></div>`).join('')}</div></div>
      <div class="card solid mb-2"><div class="card-head"><h3>Encaissements, dépenses et résultat par site</h3>${legend([{ label: 'Encaissements', color: '#16a34a' }, { label: 'Décaissements', color: '#e5484d' }, { label: 'Résultat', color: '#1e4fa1' }])}</div>
        ${barChart(rows.map(r => r.s.nom.replace(/^Site\s+/i, '')), [{ label: 'Encaissements', color: '#16a34a', values: rows.map(r => r.enc) }, { label: 'Décaissements', color: '#e5484d', values: rows.map(r => r.dec) }, { label: 'Résultat', color: '#1e4fa1', values: rows.map(r => Math.max(0, r.resultat)) }])}</div>
      <div class="card solid mb-2"><div class="card-head"><h3>Indicateurs détaillés</h3></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Site</th><th class="text-right">Effectif</th><th class="text-right">Nouveaux</th><th class="text-right">Encaissé</th><th class="text-right">Décaissé</th><th class="text-right">Résultat</th><th>Recouvrement</th><th class="text-right">Impayés</th><th class="text-right">FCFA/étudiant</th><th class="text-right">Séances</th><th class="text-right">Écarts caisse</th></tr></thead><tbody>
        ${rows.map(r => `<tr><td class="cell-main"><b>${esc(r.s.nom)}</b><div class="tiny muted">${esc(r.s.ville)}</div></td><td data-label="Effectif" class="text-right">${num(r.effectif)}</td><td data-label="Nouveaux" class="text-right">${num(r.nouveaux)}</td>
          <td data-label="Encaissé" class="text-right c-success">${num(r.enc)}</td><td data-label="Décaissé" class="text-right c-danger">${num(r.dec)}</td><td data-label="Résultat" class="text-right bold ${r.resultat < 0 ? 'c-danger' : ''}">${num(r.resultat)}</td>
          <td data-label="Recouvrement"><div class="progress"><span style="width:${Math.min(100, r.recouvrement)}%;background:var(--${r.recouvrement >= 90 ? 'success' : r.recouvrement >= 70 ? 'warning' : 'danger'})"></span></div><span class="tiny">${Math.round(r.recouvrement)} %</span></td>
          <td data-label="Impayés" class="text-right">${num(r.impayes)}</td><td data-label="Par étudiant" class="text-right small">${num(Math.round(r.parEtudiant))}</td><td data-label="Séances" class="text-right">${num(r.seances)}</td><td data-label="Écarts" class="text-right ${r.ecarts ? 'c-danger' : ''}">${num(r.ecarts)}</td></tr>`).join('')}
        </tbody></table></div><p class="tiny muted mt-1">« Par étudiant » = encaissements de la période ÷ effectif actif. Recouvrement = montant payé ÷ montant dû à ce jour (étudiants actifs).</p></div>
      <div class="card solid"><div class="card-head"><h3>Rentabilité par filière</h3></div>
        ${fil.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Filière</th><th class="text-right">Étudiants</th><th class="text-right">Encaissé (${esc(label)})</th><th class="text-right">Par étudiant</th><th class="text-right">Impayés</th><th style="width:25%">Part des recettes</th></tr></thead><tbody>
        ${fil.map(x => `<tr><td class="cell-main"><b>${esc(x.f.nom)}</b></td><td data-label="Étudiants" class="text-right">${x.n}</td><td data-label="Encaissé" class="text-right bold">${num(x.enc)}</td><td data-label="Par étudiant" class="text-right">${num(x.n ? Math.round(x.enc / x.n) : 0)}</td><td data-label="Impayés" class="text-right c-danger">${num(x.imp)}</td>
          <td data-label="Part"><div class="progress"><span style="width:${T.enc ? x.enc / T.enc * 100 : 0}%;background:var(--primary)"></span></div><span class="tiny">${T.enc ? Math.round(x.enc / T.enc * 100) : 0} %</span></td></tr>`).join('')}</tbody></table></div>` : empty('Aucune donnée', 'fa-layer-group')}</div>`;
    bindTips(el);
  };
  draw();
  el.addEventListener('click', e => {
    const p = e.target.closest('[data-per]'); if (p) { state.periode = p.dataset.per; draw(); }
    if (e.target.closest('#csv')) downloadCSV(`comparatif-sites-${state.periode === 'mois' ? state.month : state.year}.csv`, compute(), [
      { label: 'Site', value: r => r.s.nom }, { label: 'Ville', value: r => r.s.ville }, { label: 'Effectif actif', value: 'effectif' }, { label: 'Nouvelles inscriptions', value: 'nouveaux' },
      { label: 'Encaissements', value: 'enc' }, { label: 'Part Fonds DG', value: 'dg' }, { label: 'Décaissements', value: 'dec' }, { label: 'Résultat', value: 'resultat' },
      { label: 'Recouvrement %', value: r => Math.round(r.recouvrement) }, { label: 'Impayés', value: 'impayes' }, { label: 'Séances données', value: 'seances' }, { label: 'Écarts de caisse', value: 'ecarts' }]);
  });
  el.addEventListener('change', e => {
    if (e.target.id === 'f-month') { state.month = e.target.value || iso().slice(0, 7); draw(); }
    if (e.target.id === 'f-year') { state.year = e.target.value; draw(); }
    if (e.target.id === 'f-metric') { state.metric = e.target.value; draw(); }
  });
}

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
