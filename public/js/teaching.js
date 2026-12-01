// Outils communs : formateurs, cours, filières, séances et pointage
import { esc } from './utils.js';

export const DEFAULT_TAUX = 5000;        // FCFA par séance
export const DEFAULT_DUREE = 120;        // minutes par séance (2 h)

export const toMin = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
export const hhmm = t => String(t || '').slice(0, 5).replace(':', 'H');
export const dureeMin = (hd, hf) => Math.max(0, toMin(hf) - toMin(hd));
export const fmtDuree = min => `${Math.floor(min / 60)}h${String(min % 60).padStart(2, '0')}`;

/** Nombre de séances lisible : 1,5 */
export const nbS = n => (Number(n) || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 });

export const formateurName = f => (f ? [f.civilite, f.nom, f.prenom].filter(Boolean).join(' ') : '');
export const formateurShort = f => (f ? `${f.civilite || ''} ${f.nom || ''}`.trim() : '');

/** Tarif d'une séance pour ce formateur (taux personnalisé sinon taux de l'institut) */
export const tauxFor = (f, settings = {}) => Number(f?.taux_seance) || Number(settings.taux_seance) || DEFAULT_TAUX;
export const dureeSeance = (settings = {}) => Number(settings.duree_seance_min) || DEFAULT_DUREE;

/** Nombre de séances d'un cours (arrondi au demi) : 2 h = 1 séance */
export function nbSeances(hd, hf, settings) {
  const n = dureeMin(hd, hf) / dureeSeance(settings);
  return Math.max(0.5, Math.round(n * 2) / 2);
}

/** « AD & SB » (sigles) ou noms */
export function filieresSigles(ids, F) {
  return (ids || []).map(id => F[id]?.sigle || F[id]?.nom || '?').join(' & ');
}
export function filieresChips(ids, F) {
  return (ids || []).map(id => `<span class="tag" title="${esc(F[id]?.nom || '')}">${esc(F[id]?.sigle || F[id]?.nom || '?')}</span>`).join(' ');
}

/** Sélecteur de filières (cases à cocher, groupées par secteur) */
export function filierePicker(filieres, secteurs, selected = [], name = 'fil') {
  const S = Object.fromEntries(secteurs.map(s => [s.id, s]));
  const bySec = {};
  filieres.filter(f => f.actif !== false || selected.includes(f.id)).forEach(f => (bySec[f.secteur_id] ||= []).push(f));
  return `<div class="fil-picker-wrap">${Object.entries(bySec).sort((a, b) => (S[a[0]]?.ordre || 9) - (S[b[0]]?.ordre || 9)).map(([sid, list]) => `
    <div class="fil-sec"><span class="fil-sec-name" style="color:${S[sid]?.couleur || 'inherit'}">${esc(S[sid]?.nom?.replace(/^Secteur\s+/i, '') || '')}</span>
    <div class="fil-picker">${list.sort((a, b) => a.nom.localeCompare(b.nom)).map(f => `<label class="chip-check ${selected.includes(f.id) ? 'on' : ''}" title="${esc(f.nom)}"><input type="checkbox" name="${name}" value="${f.id}" ${selected.includes(f.id) ? 'checked' : ''}> ${esc(f.sigle || f.nom)}</label>`).join('')}</div></div>`).join('')}</div>`;
}
export function bindPicker(root, name = 'fil') {
  root.querySelectorAll(`[name="${name}"]`).forEach(c => c.addEventListener('change', () => c.parentElement.classList.toggle('on', c.checked)));
}
export const pickedIds = (form, name = 'fil') => [...form.querySelectorAll(`[name="${name}"]:checked`)].map(c => c.value);
