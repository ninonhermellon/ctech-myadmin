// QR codes (reçus vérifiables, présence des étudiants) — génération locale, sans service externe
import qrcode from 'qrcode-generator';

/** SVG d'un QR code pour un texte (URL) ; size = taille en px ou unité CSS */
export function qrSVG(text, { size = '100%', margin = 2, ec = 'M' } = {}) {
  const q = qrcode(0, ec);
  q.addData(text); q.make();
  return q.createSvgTag({ cellSize: 4, margin, scalable: true }).replace('<svg ', `<svg style="width:${size};height:${size};display:block" role="img" aria-label="QR code" `);
}

/** Adresse publique de l'application (sans le #) */
export const appURL = () => location.origin + location.pathname.replace(/index\.html$/, '');

/** Code de vérification d'un reçu (8 premiers caractères de son identifiant) */
export const recuCode = p => String(p.id || '').replace(/-/g, '').slice(0, 8).toUpperCase();
export const recuURL = p => `${appURL()}#/verifier/${encodeURIComponent(p.recu_no)}?c=${recuCode(p)}`;
