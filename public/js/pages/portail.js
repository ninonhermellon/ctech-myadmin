// Espace étudiant (public) : connexion par matricule + code d'accès (imprimé sur la carte d'étudiant)
// Notes, paiements, emploi du temps, présences, documents.
import { store } from '../data/store.js';
import { esc, num, fcfa, fdate, iso, sum, byId } from '../utils.js';
import { toast, empty, printHTML, badge } from '../ui.js';
import { makeCtx, studentBalance, BALANCE_STATES } from '../domain.js';
import { TYPES_ENCAISSEMENT, MODES_PAIEMENT, TYPES_EVALUATION, MENTIONS, STATUTS_ETUDIANT } from '../data/catalog.js';
import { officialPage } from '../docs.js';
import { recuURL } from '../qr.js';

const KEY = 'ctech.portail';

export async function render({ el, query }) {
  document.title = 'Espace étudiant · Institut C-Tech';
  let saved = null; try { saved = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch { }
  if (saved) { try { return dashboard(el, await store.rpc('portail_etudiant', { p_matricule: saved.m, p_code: saved.c })); } catch { sessionStorage.removeItem(KEY); } }
  loginForm(el, query.m || '');
}

function shell(inner) {
  return `<div class="public-wrap"><header class="public-head"><img src="assets/img/logo.png" alt="" width="44" height="44"><div><b>Institut C-Tech</b><span>Espace étudiant</span></div></header>${inner}
    <p class="tiny muted text-center mt-3">© ${new Date().getFullYear()} Institut Congo Technologie · Brazzaville · Pointe-Noire</p></div>`;
}

function loginForm(el, m) {
  el.innerHTML = shell(`<div class="card solid public-card">
    <div class="text-center"><div class="dialog-icon tone-primary" style="margin:0 auto 1rem"><i class="fa-solid fa-user-graduate"></i></div>
      <h2>Bienvenue dans votre espace</h2><p class="muted small">Notes, paiements, emploi du temps et présences. Votre <b>code d'accès</b> figure au verso de votre carte d'étudiant (ou demandez-le à l'administration).</p></div>
    <form id="pf" class="stack mt-2">
      <div class="field"><label for="pm">Matricule</label><input class="input" id="pm" name="m" required value="${esc(m)}" placeholder="CT-BZV-PTP-26-0001" autocomplete="username" style="text-transform:uppercase"></div>
      <div class="field"><label for="pc">Code d'accès (6 chiffres)</label><input class="input otp-input" id="pc" name="c" required inputmode="numeric" pattern="[0-9]{6}" maxlength="6" autocomplete="current-password" placeholder="••••••"></div>
      <button class="btn btn-primary btn-block" type="submit"><i class="fa-solid fa-right-to-bracket"></i> Accéder à mon espace</button>
    </form></div>`);
  const f = el.querySelector('#pf');
  (m ? f.c : f.m).focus();
  f.onsubmit = async e => {
    e.preventDefault(); if (!f.reportValidity()) return;
    const b = f.querySelector('[type=submit]'); b.disabled = true;
    try {
      const data = await store.rpc('portail_etudiant', { p_matricule: f.m.value.trim().toUpperCase(), p_code: f.c.value.trim() });
      sessionStorage.setItem(KEY, JSON.stringify({ m: f.m.value.trim().toUpperCase(), c: f.c.value.trim() }));
      dashboard(el, data);
    } catch (err) { toast(err.message, 'error', 6000); b.disabled = false; }
  };
}

function dashboard(el, D) {
  const s = D.student;
  const ctx = makeCtx({ sites: D.sites || [D.site], secteurs: D.secteur ? [D.secteur] : [], filieres: D.filiere ? [D.filiere] : [], sessions: D.session ? [D.session] : [] });
  const b = studentBalance(s, D.payments, ctx);
  const bs = BALANCE_STATES[b.state];
  const grades = (D.grades || []).filter(g => g.evaluation);
  let w = 0, t = 0; grades.forEach(g => { const c = Number(g.evaluation.coefficient) || 1; t += g.note / (g.evaluation.bareme || 20) * 20 * c; w += c; });
  const moy = w ? t / w : null;
  const today = iso();
  const next = (D.schedules || []).filter(x => x.date >= today);
  let tab = 'accueil';

  const draw = () => {
    el.innerHTML = shell(`
      <div class="card solid public-card wide">
        <div class="profile-head">${s.photo ? `<img src="${esc(s.photo)}" alt="" class="avatar lg" style="object-fit:cover">` : `<span class="avatar lg">${esc((s.prenom?.[0] || '') + (s.nom?.[0] || ''))}</span>`}
          <div class="grow"><h2>${esc(s.prenom)} ${esc(s.nom)}</h2><p class="small muted">${esc(s.matricule)} · ${esc(D.filiere?.nom || '')} · ${esc(D.site?.nom || '')}</p>
            <div class="flex flex-wrap mt-1" style="gap:.35rem">${badge(STATUTS_ETUDIANT[s.statut]?.label || s.statut, STATUTS_ETUDIANT[s.statut]?.tone || 'primary')} ${badge(bs.label, bs.tone)}</div></div>
          <button class="btn btn-ghost btn-sm" id="out"><i class="fa-solid fa-right-from-bracket"></i> Quitter</button></div>
        <div class="tabs mt-2">${[['accueil', 'fa-house', 'Accueil'], ['paiements', 'fa-wallet', 'Paiements'], ['notes', 'fa-file-pen', 'Notes'], ['edt', 'fa-calendar-week', 'Emploi du temps'], ['presences', 'fa-clipboard-check', 'Présences'], ['docs', 'fa-print', 'Documents']]
          .map(([k, i, l]) => `<button data-t="${k}" class="${tab === k ? 'active' : ''}"><i class="fa-solid ${i}"></i> ${l}</button>`).join('')}</div>
        <div id="pt" class="mt-2">${body()}</div>
      </div>`);
  };
  const body = () => {
    if (tab === 'accueil') return `
      <div class="grid grid-auto" style="grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:.75rem">
        <div class="price-pill"><span>Coût de la formation</span><b>${fcfa(b.total)}</b></div><div class="price-pill"><span>Déjà payé</span><b class="c-success">${fcfa(b.paid)}</b></div>
        <div class="price-pill"><span>Reste à payer</span><b>${fcfa(b.remaining)}</b></div><div class="price-pill"><span>Impayé à ce jour</span><b class="${b.arrears ? 'c-danger' : 'c-success'}">${fcfa(b.arrears)}</b></div>
        <div class="price-pill"><span>Moyenne générale</span><b>${moy == null ? '—' : moy.toFixed(2) + ' / 20'}</b></div><div class="price-pill"><span>Séances présentes</span><b>${(D.presences || []).length}</b></div></div>
      <div class="progress lg striped mt-2"><span style="width:${Math.min(100, b.paid / (b.total || 1) * 100)}%;background-color:${bs.color}"></span></div>
      <h3 class="mt-3 mb-1">Prochains cours</h3>${next.length ? `<div class="list">${next.slice(0, 5).map(x => `<div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid fa-chalkboard"></i></span><span class="grow"><b>${esc(x.module)}</b><span>${fdate(x.date, { weekday: 'long', day: 'numeric', month: 'long' })} · ${esc(x.heure_debut)}–${esc(x.heure_fin)}${x.salle ? ' · ' + esc(x.salle) : ''}${x.formateur ? ' · ' + esc(x.formateur) : ''}</span></span></div>`).join('')}</div>` : '<p class="small muted">Aucun cours programmé dans les 3 prochaines semaines.</p>'}
      ${(D.evaluations || []).length ? `<h3 class="mt-3 mb-1">Évaluations à venir</h3><div class="list">${D.evaluations.map(e => `<div class="list-item"><span class="kpi-icon tone-accent"><i class="fa-solid fa-file-pen"></i></span><span class="grow"><b>${esc(e.titre)}</b><span>${esc(TYPES_EVALUATION[e.type]?.label || e.type)} · ${esc(e.module)} · ${fdate(e.date, { weekday: 'long', day: 'numeric', month: 'long' })}</span></span></div>`).join('')}</div>` : ''}`;
    if (tab === 'paiements') return D.payments.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th>Reçu</th><th>Date</th><th>Objet</th><th>Mode</th><th class="text-right">Montant</th></tr></thead><tbody>
        ${D.payments.map(p => `<tr><td class="cell-main"><a href="${esc(recuURL(p))}" target="_blank" rel="noopener"><b>${esc(p.recu_no)}</b> <i class="fa-solid fa-shield-halved tiny"></i></a></td><td data-label="Date">${fdate(p.date_paiement)}</td><td data-label="Objet">${esc(TYPES_ENCAISSEMENT[p.type] || p.type)}${p.mois_index ? ' n°' + p.mois_index : ''}</td><td data-label="Mode">${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}</td>
          <td data-label="Montant" class="text-right bold">${num(p.montant)}${p.montant_rembourse ? `<div class="tiny c-danger">remboursé −${num(p.montant_rembourse)}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>` : empty('Aucun paiement', 'fa-wallet');
    if (tab === 'notes') return grades.length ? `<div class="flex flex-wrap mb-2" style="gap:.5rem"><div class="price-pill"><span>Moyenne</span><b class="${moy >= 10 ? 'c-success' : 'c-danger'}">${moy.toFixed(2)} / 20</b></div><div class="price-pill"><span>Mention</span><b>${MENTIONS(moy)}</b></div></div>
        <div class="table-wrap"><table class="table responsive"><thead><tr><th>Évaluation</th><th>Type</th><th>Date</th><th>Coef.</th><th class="text-right">Note</th></tr></thead><tbody>
        ${grades.map(g => `<tr><td class="cell-main"><b>${esc(g.evaluation.titre)}</b><div class="small muted">${esc(g.evaluation.module)}</div>${g.appreciation ? `<div class="tiny muted">${esc(g.appreciation)}</div>` : ''}</td><td data-label="Type">${esc(TYPES_EVALUATION[g.evaluation.type]?.label || '')}</td><td data-label="Date">${fdate(g.evaluation.date)}</td><td data-label="Coef.">${g.evaluation.coefficient}</td>
          <td data-label="Note" class="text-right bold ${g.note >= g.evaluation.bareme / 2 ? 'c-success' : 'c-danger'}">${g.note} / ${g.evaluation.bareme}</td></tr>`).join('')}</tbody></table></div>` : empty('Aucune note pour le moment', 'fa-file-pen');
    if (tab === 'edt') {
      const byDay = {}; (D.schedules || []).forEach(x => (byDay[x.date] ||= []).push(x));
      return Object.keys(byDay).length ? Object.entries(byDay).map(([d, l]) => `<div class="mb-2"><b style="text-transform:capitalize">${fdate(d, { weekday: 'long', day: 'numeric', month: 'long' })}</b>${d === today ? ' <span class="badge tone-success">Aujourd\'hui</span>' : ''}
        <div class="list mt-1">${l.map(x => `<div class="list-item"><span class="tag">${esc(x.heure_debut)}–${esc(x.heure_fin)}</span><span class="grow"><b>${esc(x.module)}</b><span>${esc(x.formateur || '')}${x.salle ? ' · ' + esc(x.salle) : ''}</span></span></div>`).join('')}</div></div>`).join('') : empty('Aucun cours programmé', 'fa-calendar-week');
    }
    if (tab === 'presences') return (D.presences || []).length ? `<p class="small muted mb-1">${D.presences.length} présence(s) enregistrée(s) par QR code.</p><div class="list">${D.presences.map(p => `<div class="list-item"><span class="kpi-icon tone-success"><i class="fa-solid fa-check"></i></span><span class="grow"><b>${esc(p.module || 'Séance')}</b><span>${fdate(p.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span></span></div>`).join('')}</div>` : empty('Aucune présence enregistrée', 'fa-clipboard-check');
    if (tab === 'docs') return `<div class="list">
      <button class="list-item" data-doc="situation" style="width:100%;text-align:left"><span class="kpi-icon tone-primary"><i class="fa-solid fa-wallet"></i></span><span class="grow"><b>Situation financière</b><span>Paiements, reste à payer — document informatif</span></span><i class="fa-solid fa-print"></i></button>
      <button class="list-item" data-doc="releve" style="width:100%;text-align:left"><span class="kpi-icon tone-accent"><i class="fa-solid fa-file-lines"></i></span><span class="grow"><b>Relevé de notes provisoire</b><span>Toutes vos notes et votre moyenne</span></span><i class="fa-solid fa-print"></i></button></div>
      <p class="tiny muted mt-2">Les attestations, certificats et relevés officiels signés sont délivrés par l'administration de votre site.</p>`;
    return '';
  };
  draw();
  el.onclick = e => {
    const t = e.target.closest('[data-t]'); if (t) { tab = t.dataset.t; draw(); return; }
    if (e.target.closest('#out')) { sessionStorage.removeItem(KEY); loginForm(el, s.matricule); return; }
    const d = e.target.closest('[data-doc]');
    if (d) {
      const head = `<table class="doc-table doc-id"><tr><th>Nom et prénom(s)</th><td><b>${esc(s.nom)} ${esc(s.prenom)}</b></td><th>Matricule</th><td>${esc(s.matricule)}</td></tr><tr><th>Filière</th><td>${esc(D.filiere?.nom || '')}</td><th>Session</th><td>${esc(D.session?.nom || '')}</td></tr></table>`;
      const note = `<p class="small" style="margin-top:6mm;color:#666">Document édité le ${fdate(today, { day: '2-digit', month: 'long', year: 'numeric' })} depuis l'espace étudiant — à titre informatif, sans valeur officielle.</p>`;
      const body = d.dataset.doc === 'situation'
        ? `${head}<table class="doc-grid"><thead><tr><th>Reçu</th><th>Date</th><th>Objet</th><th>Montant</th></tr></thead><tbody>${D.payments.map(p => `<tr><td>${esc(p.recu_no)}</td><td>${fdate(p.date_paiement)}</td><td>${esc(TYPES_ENCAISSEMENT[p.type] || p.type)}${p.mois_index ? ' n°' + p.mois_index : ''}</td><td class="c">${num(p.montant - (p.montant_rembourse || 0))}</td></tr>`).join('')}</tbody></table>
          <table class="doc-table doc-total"><tr><th>Coût total</th><td>${num(b.total)} FCFA</td><th>Payé (scolarité)</th><td>${num(b.paid)} FCFA</td><th>Reste</th><td><b>${num(b.remaining)} FCFA</b></td></tr></table>${note}`
        : `${head}<table class="doc-grid"><thead><tr><th>Date</th><th>Évaluation</th><th>Module</th><th>Coef.</th><th>Note</th></tr></thead><tbody>${grades.map(g => `<tr><td>${fdate(g.evaluation.date)}</td><td>${esc(g.evaluation.titre)}</td><td>${esc(g.evaluation.module)}</td><td class="c">${g.evaluation.coefficient}</td><td class="c">${g.note} / ${g.evaluation.bareme}</td></tr>`).join('')}</tbody></table>
          <table class="doc-table doc-total"><tr><th>Moyenne</th><td><b>${moy == null ? '—' : moy.toFixed(2) + ' / 20'}</b></td><th>Mention</th><td>${moy == null ? '—' : MENTIONS(moy)}</td></tr></table>${note}`;
      printHTML(officialPage({ settings: D.settings || {}, sites: D.sites || [], title: d.dataset.doc === 'situation' ? 'SITUATION FINANCIÈRE' : 'RELEVÉ DE NOTES PROVISOIRE', body }));
    }
  };
}
