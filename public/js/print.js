// Gabarits des documents officiels de l'Institut C-Tech (en-tête, pied de page, bandeaux)
import { esc, MONTHS } from './utils.js';

/** En-tête officiel : République, Ministère, Institut, agrément, contacts */
export function docHeader(s = {}) {
  const tel = (s.telephones || '').replace(/\s*·\s*/g, ' / ');
  return `<div class="od-head">
    <img src="assets/img/logo.png" alt="" class="od-logo">
    <div class="od-head-txt">
      <div class="od-rep">RÉPUBLIQUE DU CONGO</div>
      <div class="od-min">${esc((s.ministere || 'Ministère de l\'Enseignement Supérieur').toUpperCase())}</div>
      <div class="od-inst"><span>I</span>NSTITUT <span>C</span>ONGO-<span>T</span>ECHNOLOGIE</div>
      ${s.agrement_ouverture ? `<div class="od-agr">Agrément de Création <u>${esc(s.agrement || '')}</u></div><div class="od-agr">Agrément d'Ouverture <u>${esc(s.agrement_ouverture)}</u></div>`
        : `<div class="od-agr">AGRÉMENT ${esc(s.agrement || '')}</div>`}
      <div class="od-contact">Tél : ${esc(tel)}${s.facebook ? ` – Facebook : ${esc(s.facebook)}` : ''}</div>
      ${s.email ? `<div class="od-contact">Mail : <u>${esc(s.email)}</u></div>` : ''}
    </div>
  </div><div class="od-rule"></div>`;
}

/** Pied de page : adresses des sites, groupées par ville */
export function docFooter(sites = []) {
  const byCity = {};
  sites.filter(s => s.actif !== false && s.adresse && !/à compléter/i.test(s.adresse))
    .sort((a, b) => a.ville.localeCompare(b.ville) || a.code.localeCompare(b.code))
    .forEach(s => (byCity[s.ville] ||= []).push(s));
  return `<div class="od-foot">${Object.entries(byCity).map(([v, list]) =>
    list.map((s, i) => `<div>${i === 0 ? `<u>${esc(v)}</u> : ` : ''}<b>Site ${i + 1}</b> : ${esc(s.adresse)}</div>`).join('')).join('')}
    <div><u>République du Congo</u></div></div>`;
}

/** « Session Octobre 2026 » → « SESSION D'OCTOBRE 2026 » */
export function sessionTitle(nom = '') {
  const rest = nom.replace(/^session\s+/i, '').trim();
  if (!rest) return 'SESSION';
  const elide = /^[aeiouyàâéèêîôûh]/i.test(rest);
  return `SESSION ${elide ? 'D\'' : 'DE '}${rest}`.toUpperCase();
}

export const monthLabel = d => `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
