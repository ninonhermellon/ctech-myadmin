// Vérification publique de l'authenticité d'un reçu (QR code imprimé sur chaque reçu)
import { store } from '../data/store.js';
import { esc, num, fdate } from '../utils.js';
import { TYPES_ENCAISSEMENT, MODES_PAIEMENT } from '../data/catalog.js';

export async function render({ el, params, query }) {
  document.title = 'Vérification de reçu · Institut C-Tech';
  const recu = decodeURIComponent(params[0] || query.r || ''), code = query.c || '';
  const shell = inner => `<div class="public-wrap"><header class="public-head"><img src="assets/img/logo.png" alt="" width="44" height="44"><div><b>Institut C-Tech</b><span>Vérification de reçu</span></div></header>${inner}</div>`;
  const form = (msg = '') => {
    el.innerHTML = shell(`<div class="card solid public-card">${msg}
      <form id="vf" class="stack mt-1"><div class="field"><label for="vr">Numéro du reçu</label><input class="input" id="vr" name="r" required value="${esc(recu)}" placeholder="R000123" style="text-transform:uppercase"></div>
      <div class="field"><label for="vc">Code d'authenticité (8 caractères)</label><input class="input" id="vc" name="c" required value="${esc(code)}" maxlength="8" style="text-transform:uppercase"></div>
      <button class="btn btn-primary btn-block"><i class="fa-solid fa-magnifying-glass"></i> Vérifier</button></form></div>`);
    el.querySelector('#vf').onsubmit = e => { e.preventDefault(); location.hash = `#/verifier/${encodeURIComponent(e.target.r.value.trim().toUpperCase())}?c=${encodeURIComponent(e.target.c.value.trim().toUpperCase())}`; };
  };
  if (!recu || !code) return form('<h2>Vérifier un reçu</h2><p class="small muted">Scannez le QR code du reçu ou saisissez son numéro et son code d\'authenticité.</p>');
  el.innerHTML = shell('<div class="card solid public-card"><div class="spinner"></div></div>');
  let r;
  try { r = await store.rpc('verifier_recu', { p_recu: recu, p_code: code }); } catch (e) { return form(`<p class="c-danger">${esc(e.message)}</p>`); }
  if (!r?.valide) return form(`<div class="verify-ko"><i class="fa-solid fa-circle-xmark"></i><h2>Reçu non reconnu</h2><p>Aucun reçu <b>${esc(recu)}</b> ne correspond à ce code. Ce document n'est peut-être pas authentique : contactez l'administration de l'Institut C-Tech.</p></div>`);
  const net = r.montant - (r.montant_rembourse || 0);
  el.innerHTML = shell(`<div class="card solid public-card"><div class="verify-ok"><i class="fa-solid fa-circle-check"></i><h2>Reçu authentique</h2><p class="small">Émis par l'Institut C-Tech et enregistré dans sa comptabilité.</p></div>
    <div class="info-grid mt-2">
      <div><span>Reçu n°</span><b>${esc(r.recu_no)}</b></div><div><span>Date</span><b>${fdate(r.date, { day: '2-digit', month: 'long', year: 'numeric' })}</b></div>
      <div><span>Payeur</span><b>${esc(r.etudiant || '—')}</b></div><div><span>Matricule</span><b>${esc(r.matricule || '—')}</b></div>
      <div><span>Objet</span><b>${esc(TYPES_ENCAISSEMENT[r.type] || r.type)}${r.mois_index ? ' n°' + r.mois_index : ''}</b></div><div><span>Mode</span><b>${esc(MODES_PAIEMENT[r.mode]?.label || r.mode)}</b></div>
      <div><span>Montant</span><b style="font-size:1.2rem">${num(r.montant)} FCFA</b></div><div><span>Site</span><b>${esc(r.site || '')} · ${esc(r.ville || '')}</b></div>
    </div>
    ${r.montant_rembourse ? `<div class="list-item mt-2" style="background:var(--warning-100)"><i class="fa-solid fa-rotate-left c-warning"></i><span class="grow small">Ce reçu a fait l'objet d'un remboursement de <b>${num(r.montant_rembourse)} FCFA</b> — montant conservé : <b>${num(net)} FCFA</b>.</span></div>` : ''}
    <p class="tiny muted mt-2 text-center">Vérifié le ${new Date().toLocaleString('fr-FR')}</p></div>`);
}
