// Relances des impayés : liste générée automatiquement chaque jour, messages WhatsApp / SMS avec échéancier,
// historique des relances, envoi en série.
import { store } from '../data/store.js';
import { can, me } from '../auth.js';
import { esc, num, fcfa, iso, fdate, normalize, options, ago, downloadCSV, addMonths, parseDate, MONTHS } from '../utils.js';
import { toast, empty, modal, avatar } from '../ui.js';
import { makeCtx, studentBalance, fullName } from '../domain.js';

const MODELES = {
  courtois: { label: 'Rappel courtois', text: (s, b, ech, set) => `Bonjour ${s.prenom}, ici l'Institut C-Tech (${set.site}). Sauf erreur de notre part, un montant de ${num(b.arrears)} FCFA reste dû sur votre scolarité${ech ? ` (${ech})` : ''}. Merci de régulariser à la caisse ou par Mobile Money. Bonne journée !` },
  ferme: { label: 'Relance ferme', text: (s, b, ech, set) => `Bonjour ${s.prenom}, l'Institut C-Tech vous rappelle que ${num(b.arrears)} FCFA restent impayés${ech ? ` (${ech})` : ''}. Merci de régulariser sous 72 heures afin de continuer à suivre les cours normalement. Caisse : ${set.tel}.` },
  dernier: { label: 'Dernier avis', text: (s, b, ech, set) => `DERNIER AVIS — ${s.prenom} ${s.nom}, votre retard de paiement s'élève à ${num(b.arrears)} FCFA${ech ? ` (${ech})` : ''}. Sans régularisation, l'accès aux cours et aux évaluations sera suspendu. Contact : ${set.tel}. Institut C-Tech.` },
  tuteur: { label: 'Message au parent / tuteur', text: (s, b, ech, set) => `Bonjour, ici l'Institut C-Tech. La scolarité de ${s.prenom} ${s.nom} présente un impayé de ${num(b.arrears)} FCFA${ech ? ` (${ech})` : ''}. Merci de passer à la caisse ou de nous contacter au ${set.tel}.` },
};

export async function render({ el, app }) {
  const [sites, secteurs, filieres, sessions, students, payments, relances] = await Promise.all(['sites', 'secteurs', 'filieres', 'sessions', 'students', 'payments'].map(t => store.all(t)).concat(store.all('relances', { force: true }).catch(() => [])));
  const ctx = makeCtx({ sites, secteurs, filieres, sessions });
  let R = relances;
  const state = { q: '', filiere: '', niveau: '', modele: 'courtois', cible: 'etudiant', sel: new Set() };

  const echeances = (s, b) => {
    const start = parseDate(ctx.sessions[s.session_id]?.date_debut || s.date_inscription);
    const due = []; let pool = b.paid - b.ins;
    if (b.paid < b.ins) due.push('inscription');
    for (let i = 0; i < b.monthsDue; i++) { if (pool >= b.men) { pool -= b.men; continue; } const m = addMonths(start, i); due.push(`${MONTHS[m.getMonth()]}`); pool = Math.max(0, pool - b.men); }
    return due.length ? `échéance${due.length > 1 ? 's' : ''} : ${due.join(', ')}` : '';
  };
  const base = app.bySite(students).filter(s => ['actif', 'preinscrit'].includes(s.statut)).map(s => ({ s, b: studentBalance(s, payments, ctx) })).filter(x => x.b.arrears > 0)
    .map(x => ({ ...x, mois: Math.ceil(x.b.arrears / (x.b.men || 1)), last: R.filter(r => r.student_id === x.s.id).sort((a, b) => b.created_at.localeCompare(a.created_at))[0], nb: R.filter(r => r.student_id === x.s.id).length }));

  const draw = () => {
    const q = normalize(state.q);
    const rows = base.filter(x => (!q || normalize(`${fullName(x.s)} ${x.s.matricule} ${x.s.telephone}`).includes(q)) && (!state.filiere || x.s.filiere_id === state.filiere)
      && (!state.niveau || (state.niveau === '1' ? x.mois <= 1 : state.niveau === '2' ? x.mois === 2 : x.mois >= 3))).sort((a, b) => b.b.arrears - a.b.arrears);
    const today = R.filter(r => r.created_at.slice(0, 10) === iso()).length;
    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow">Liste mise à jour automatiquement · ${base.length} étudiant(s) en retard</p><h1>Relances des impayés</h1></div>
        <div class="page-actions"><button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          <button class="btn btn-primary" id="serie" ${state.sel.size ? '' : 'disabled'}><i class="fa-brands fa-whatsapp"></i> Relancer la sélection (${state.sel.size})</button></div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Montant à recouvrer', fcfa(base.reduce((t, x) => t + x.b.arrears, 0)), 'fa-sack-xmark', 'danger', `${base.length} étudiant(s)`)}
        ${kpi('Retard ≥ 3 mois', num(base.filter(x => x.mois >= 3).length), 'fa-triangle-exclamation', 'warning', 'dernier avis conseillé')}
        ${kpi('Jamais relancés', num(base.filter(x => !x.last).length), 'fa-bell-slash', 'info', 'à contacter en priorité')}
        ${kpi('Relances aujourd\'hui', num(today), 'fa-paper-plane', 'success', `${R.length} au total`)}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Nom, matricule, téléphone…" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-fil" aria-label="Filière"><option value="">Toutes les filières</option>${options(filieres.filter(f => base.some(x => x.s.filiere_id === f.id)), state.filiere)}</select>
          <select class="select" id="f-niv" aria-label="Retard"><option value="">Tous les retards</option><option value="1" ${state.niveau === '1' ? 'selected' : ''}>≤ 1 mois</option><option value="2" ${state.niveau === '2' ? 'selected' : ''}>2 mois</option><option value="3" ${state.niveau === '3' ? 'selected' : ''}>3 mois et plus</option></select>
          <select class="select" id="f-mod" aria-label="Modèle de message">${Object.entries(MODELES).map(([k, m]) => `<option value="${k}" ${state.modele === k ? 'selected' : ''}>${m.label}</option>`).join('')}</select>
        </div>
        ${rows.length ? `<div class="table-wrap"><table class="table responsive"><thead><tr><th style="width:2rem"><input type="checkbox" id="all" aria-label="Tout sélectionner"></th><th>Étudiant</th><th>Filière</th><th class="text-right">Impayé</th><th>Retard</th><th>Dernière relance</th><th></th></tr></thead><tbody>
          ${rows.map(x => `<tr><td><input type="checkbox" data-sel="${x.s.id}" ${state.sel.has(x.s.id) ? 'checked' : ''} aria-label="Sélectionner"></td>
            <td class="cell-main"><a href="#/inscription/${x.s.id}" class="flex" style="gap:.6rem">${avatar(fullName(x.s), x.s.photo, 'sm')}<span><b>${esc(fullName(x.s))}</b><span class="tiny muted" style="display:block">${esc(x.s.matricule)} · ${esc(x.s.telephone || 'pas de téléphone')}</span></span></a></td>
            <td data-label="Filière" class="small">${esc(ctx.filieres[x.s.filiere_id]?.sigle || ctx.filieres[x.s.filiere_id]?.nom || '')}</td>
            <td data-label="Impayé" class="text-right bold c-danger">${num(x.b.arrears)}</td>
            <td data-label="Retard"><span class="badge tone-${x.mois >= 3 ? 'danger' : x.mois === 2 ? 'warning' : 'primary'}">${x.mois} mois</span></td>
            <td data-label="Dernière relance" class="small">${x.last ? `${ago(x.last.created_at)} · ${esc(x.last.canal)}<div class="tiny muted">${x.nb} relance(s)</div>` : '<span class="muted">jamais</span>'}</td>
            <td><div class="actions">
              ${x.s.telephone ? `<button class="icon-btn sm" data-wa="${x.s.id}" title="WhatsApp" aria-label="WhatsApp"><i class="fa-brands fa-whatsapp c-success"></i></button>
              <button class="icon-btn sm" data-sms="${x.s.id}" title="SMS" aria-label="SMS"><i class="fa-solid fa-comment-sms c-primary"></i></button>
              <button class="icon-btn sm" data-call="${x.s.id}" title="Appeler" aria-label="Appeler"><i class="fa-solid fa-phone"></i></button>` : ''}
              ${x.s.tuteur_telephone ? `<button class="icon-btn sm" data-tut="${x.s.id}" title="WhatsApp au tuteur" aria-label="Tuteur"><i class="fa-solid fa-user-group c-accent"></i></button>` : ''}
              <button class="icon-btn sm" data-hist="${x.s.id}" title="Historique" aria-label="Historique"><i class="fa-solid fa-clock-rotate-left"></i></button>
            </div></td></tr>`).join('')}</tbody></table></div>` : empty('Aucun impayé : tous les étudiants sont à jour 🎉', 'fa-face-smile')}
      </div>`;
  };
  draw();

  const find = id => base.find(x => x.s.id === id);
  const message = (x, modele = state.modele) => { const site = ctx.sites[x.s.site_id]; return MODELES[modele].text(x.s, x.b, echeances(x.s, x.b), { site: site?.nom || '', tel: site?.telephone || '' }); };
  const phone = t => String(t || '').replace(/\D/g, '');
  const log = async (x, canal, msg) => {
    if (!can('encaissements', 'r')) return;
    try { const r = await store.insert('relances', { site_id: x.s.site_id, student_id: x.s.id, canal, montant_du: x.b.arrears, message: msg, par: me().nom_complet }); R = [r, ...R]; x.last = r; x.nb++; } catch (e) { toast(e.message, 'error'); }
  };
  el.addEventListener('input', e => { if (e.target.id === 'q') { state.q = e.target.value; draw(); const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(state.q.length, state.q.length); } });
  el.addEventListener('change', e => {
    if (e.target.id === 'f-fil') { state.filiere = e.target.value; draw(); }
    if (e.target.id === 'f-niv') { state.niveau = e.target.value; draw(); }
    if (e.target.id === 'f-mod') { state.modele = e.target.value; }
    if (e.target.id === 'all') { el.querySelectorAll('[data-sel]').forEach(c => { c.checked = e.target.checked; e.target.checked ? state.sel.add(c.dataset.sel) : state.sel.delete(c.dataset.sel); }); draw(); }
    if (e.target.dataset.sel) { e.target.checked ? state.sel.add(e.target.dataset.sel) : state.sel.delete(e.target.dataset.sel); const b = el.querySelector('#serie'); b.disabled = !state.sel.size; b.innerHTML = `<i class="fa-brands fa-whatsapp"></i> Relancer la sélection (${state.sel.size})`; }
  });
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-wa],[data-sms],[data-call],[data-tut],[data-hist]'); if (b) {
      const id = b.dataset.wa || b.dataset.sms || b.dataset.call || b.dataset.tut || b.dataset.hist; const x = find(id);
      if (b.dataset.wa) { const m = message(x); window.open(`https://wa.me/${phone(x.s.telephone)}?text=${encodeURIComponent(m)}`, '_blank'); await log(x, 'whatsapp', m); }
      if (b.dataset.sms) { const m = message(x); location.href = `sms:+${phone(x.s.telephone)}?body=${encodeURIComponent(m)}`; await log(x, 'sms', m); }
      if (b.dataset.call) { location.href = `tel:+${phone(x.s.telephone)}`; await log(x, 'appel', 'Appel téléphonique'); }
      if (b.dataset.tut) { const m = message(x, 'tuteur'); window.open(`https://wa.me/${phone(x.s.tuteur_telephone)}?text=${encodeURIComponent(m)}`, '_blank'); await log(x, 'whatsapp (tuteur)', m); }
      if (b.dataset.hist) {
        const h = R.filter(r => r.student_id === id).sort((a, c) => c.created_at.localeCompare(a.created_at));
        modal({ title: `<i class="fa-solid fa-clock-rotate-left"></i> Relances — ${esc(fullName(x.s))}`, body: h.length ? `<div class="list">${h.map(r => `<div class="list-item"><span class="kpi-icon tone-primary"><i class="fa-solid ${/whatsapp/.test(r.canal) ? 'fa-brands fa-whatsapp' : r.canal === 'sms' ? 'fa-comment-sms' : 'fa-phone'}"></i></span><span class="grow"><b>${new Date(r.created_at).toLocaleString('fr-FR')} · ${esc(r.canal)} · ${num(r.montant_du)} FCFA</b><span>${esc(r.message || '')}</span><span class="tiny muted">par ${esc(r.par || '')}</span></span></div>`).join('')}</div>` : empty('Aucune relance', 'fa-bell-slash'), footer: '<button class="btn btn-primary" data-close>Fermer</button>' });
      }
      if (!b.dataset.hist) draw();
      return;
    }
    if (e.target.closest('#serie')) return serie([...state.sel].map(find).filter(x => x?.s.telephone));
    if (e.target.closest('#csv')) downloadCSV(`relances-impayes-${iso()}.csv`, base, [
      { label: 'Matricule', value: x => x.s.matricule }, { label: 'Nom', value: x => fullName(x.s) }, { label: 'Téléphone', value: x => x.s.telephone }, { label: 'Tuteur', value: x => x.s.tuteur_telephone },
      { label: 'Filière', value: x => ctx.filieres[x.s.filiere_id]?.nom }, { label: 'Impayé', value: x => x.b.arrears }, { label: 'Mois de retard', value: x => x.mois },
      { label: 'Échéances', value: x => echeances(x.s, x.b) }, { label: 'Dernière relance', value: x => x.last ? fdate(x.last.created_at) : '' }]);
  });

  /** Envoi en série : un message à la fois (les navigateurs bloquent l'ouverture simultanée de plusieurs fenêtres) */
  function serie(list) {
    if (!list.length) return toast('Aucun étudiant sélectionné avec un téléphone', 'info');
    let i = 0;
    const m = modal({ title: '<i class="fa-brands fa-whatsapp c-success"></i> Relance en série', body: '<div id="sr"></div>', footer: '<button class="btn btn-ghost" data-close>Terminer</button><button class="btn btn-ghost" id="skip">Passer</button><button class="btn btn-primary" id="go"><i class="fa-brands fa-whatsapp"></i> Envoyer et suivant</button>' });
    const show = () => {
      if (i >= list.length) { m.el.querySelector('#sr').innerHTML = `<div class="empty"><i class="fa-solid fa-circle-check c-success"></i><p>${list.length} relance(s) traitée(s).</p></div>`; m.el.querySelector('#go').disabled = true; m.el.querySelector('#skip').disabled = true; return; }
      const x = list[i];
      m.el.querySelector('#sr').innerHTML = `<p class="small muted">${i + 1} / ${list.length}</p><h3>${esc(fullName(x.s))} — <span class="c-danger">${num(x.b.arrears)} FCFA</span></h3><p class="small">${esc(x.s.telephone)}</p>
        <textarea class="input mt-1" id="msg" rows="5">${esc(message(x))}</textarea>`;
    };
    show();
    m.el.querySelector('#skip').onclick = () => { i++; show(); };
    m.el.querySelector('#go').onclick = async () => { const x = list[i]; const msg = m.el.querySelector('#msg').value; window.open(`https://wa.me/${phone(x.s.telephone)}?text=${encodeURIComponent(msg)}`, '_blank'); await log(x, 'whatsapp', msg); i++; show(); draw(); };
  }
}

function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value" style="font-size:1.45rem">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
