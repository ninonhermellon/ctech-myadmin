// Calendrier de formation professionnelle (phases d'une session) et jours fériés
import { esc, fdate, iso, parseDate } from './utils.js';
import { docHeader, docFooter, sessionTitle } from './print.js';

// Champs du calendrier d'une session (stockés dans sessions.calendrier)
export const CAL_FIELDS = [
  { key: 'lancement', label: 'Lancement de la formation', kind: 'date' },
  { key: 'debut_cours', label: 'Début des cours', kind: 'date', phase: 1 },
  { key: 'phase1_fin', label: 'Fin du déroulement des cours (1ʳᵉ phase)', kind: 'date', phase: 1 },
  { key: 'conge_mi', label: 'Congé de mi-parcours', kind: 'range', phase: 1, tone: 'conge' },
  { key: 'eval_mi', label: 'Évaluation à mi-parcours', kind: 'range', phase: 1, tone: 'eval' },
  { key: 'reprise', label: 'Reprise des cours', kind: 'date', phase: 2 },
  { key: 'fin_cours', label: 'Fin des cours', kind: 'date', phase: 2 },
  { key: 'conge_fin', label: 'Congé de fin de formation', kind: 'range', phase: 2, tone: 'conge' },
  { key: 'eval_fin', label: 'Évaluation de fin de formation', kind: 'range', phase: 2, tone: 'eval' },
  { key: 'expose', label: 'Exposé de fin de formation', kind: 'range', phase: 2, tone: 'expose' },
  { key: 'publication', label: 'Publication des résultats', kind: 'date', phase: 2 },
  { key: 'ceremonie', label: 'Cérémonie de remise des certificats', kind: 'date' },
];

export const PERIOD_TONES = {
  conge: { bg: '#c00000', fg: '#fff', screen: 'var(--danger)' },
  eval: { bg: '#00b050', fg: '#fff', screen: 'var(--success)' },
  expose: { bg: '#000000', fg: '#fff', screen: '#0f172a' },
  ferie: { bg: '#ffc000', fg: '#111', screen: '#f5a300' },
  evenement: { bg: '#8db3e2', fg: '#111', screen: 'var(--info)' },
  fermeture: { bg: '#7f7f7f', fg: '#fff', screen: '#64748b' },
};

/** Périodes particulières d'une session (congés, évaluations, exposés) */
export function sessionPeriods(ses) {
  const c = ses?.calendrier || {};
  const out = [];
  for (const f of CAL_FIELDS) {
    if (f.kind !== 'range' || !Array.isArray(c[f.key]) || !c[f.key][0]) continue;
    out.push({ from: c[f.key][0], to: c[f.key][1] || c[f.key][0], label: f.label, tone: f.tone });
  }
  if (c.lancement) out.push({ from: c.lancement, to: c.lancement, label: 'Lancement de la formation', tone: 'evenement' });
  return out;
}

/** Statut d'une journée : férié / période de session (prioritaire sur les cours) */
export function dayStatus(date, feries, periods, siteId) {
  const f = feries.find(j => j.date === date && (!j.site_id || j.site_id === siteId));
  if (f) return { label: f.type === 'ferie' ? `Férié\n${f.libelle}` : f.libelle, tone: f.type || 'ferie', blocking: f.type !== 'evenement' };
  const p = periods.find(x => date >= x.from && date <= x.to);
  if (p) return { label: p.label, tone: p.tone, blocking: p.tone === 'conge' };
  return null;
}

const d2 = s => fdate(s, { day: '2-digit', month: 'long', year: 'numeric' });
const rowValue = (f, v) => {
  if (f.kind === 'range') return Array.isArray(v) && v[0] ? `Du ${d2(v[0])} au ${d2(v[1] || v[0])}` : '';
  return v ? `Le ${d2(v)}` : '';
};

/** Document « Calendrier de formation professionnelle » (format officiel) */
export function calendarHTML(ses, settings, sites) {
  const c = ses.calendrier || {};
  const colors = { conge: ['#c00000', '#fff'], eval: ['#00b050', '#000'], expose: ['#000', '#fff'] };
  const row = (f, shade) => {
    const v = c[f.key];
    let val = rowValue(f, v);
    if (f.key === 'phase1_fin' && c.debut_cours && v) val = `Du ${d2(c.debut_cours)} au ${d2(v)}`;
    if (f.key === 'fin_cours' && v) val = `Le ${d2(v)}`;
    const [bg, fg] = colors[f.tone] || [shade, '#000'];
    const label = f.key === 'phase1_fin' ? 'Déroulement des cours' : f.label;
    return `<tr style="background:${bg};color:${fg}"><td style="padding:2.2mm 3mm;border:1px solid #fff">${esc(label)}</td><td style="padding:2.2mm 3mm;border:1px solid #fff">${esc(val || '—')}</td></tr>`;
  };
  const p1 = CAL_FIELDS.filter(f => f.phase === 1), p2 = CAL_FIELDS.filter(f => f.phase === 2);
  const extra2 = c.reprise && c.fin_cours ? `<tr style="background:#bfbfbf"><td style="padding:2.2mm 3mm;border:1px solid #fff">Déroulement des cours</td><td style="padding:2.2mm 3mm;border:1px solid #fff">Du ${esc(d2(c.reprise))} au ${esc(d2(c.fin_cours))}</td></tr>` : '';
  const phaseRows = (list, n) => list.map((f, i) => {
    let html = row(f, i % 2 ? '#bfbfbf' : '#ddd9c4');
    if (n === 2 && f.key === 'reprise') html += extra2;
    if (n === 2 && f.key === 'fin_cours') html = html.replace(/background:[^;]+;color:[^"]+/, 'background:#000;color:#fff');
    return html;
  });
  const block = (n, list) => {
    const rows = phaseRows(list, n);
    const span = rows.length + (n === 2 && extra2 ? 1 : 0);
    return rows.map((r, i) => i === 0
      ? r.replace('<td', `<td rowspan="${span}" style="width:13mm;background:#002060;color:#fff;text-align:center;font-weight:800;font-size:13pt;border:1px solid #fff"><div style="writing-mode:vertical-rl;transform:rotate(180deg);margin:auto">${n}<sup>${n === 1 ? 'ère' : 'ème'}</sup> PHASE</div></td><td`)
      : r).join('');
  };
  return `<div class="od-page">
    ${docHeader(settings)}
    <div class="od-band" style="background:#002060;color:#fff;font-style:italic">CALENDRIER DE FORMATION PROFESSIONNELLE</div>
    <table style="width:100%;border-collapse:collapse;margin:3mm 0 6mm;font-size:11pt">
      <tr><td style="background:#7f7f7f;color:#fff;font-weight:700;padding:1.5mm 3mm;width:45mm">Session :</td><td style="background:#dce6f1;font-weight:700;padding:1.5mm 3mm">${esc(ses.nom.replace(/^Session\s+/i, ''))}</td></tr>
      <tr><td style="background:#7f7f7f;color:#fff;font-weight:700;padding:1.5mm 3mm">Période :</td><td style="background:#dce6f1;font-weight:700;padding:1.5mm 3mm">Du ${esc(d2(ses.date_debut))} au ${esc(d2(ses.date_fin || ses.date_debut))}</td></tr>
    </table>
    <table style="width:100%;border-collapse:collapse;font-size:10.5pt;border:2px solid #002060">
      <tr style="background:#002060;color:#fff;font-weight:700;font-size:12pt"><td colspan="2" style="padding:4mm;text-align:center;border:1px solid #fff">Lancement de la formation</td><td style="padding:4mm;text-align:center;border:1px solid #fff">${esc(c.lancement ? `Le ${d2(c.lancement)}` : '—')}</td></tr>
      ${block(1, p1)}${block(2, p2)}
      <tr style="background:#002060;color:#fff;font-weight:700"><td colspan="2" style="padding:4mm;border:1px solid #fff">Cérémonie de remise des certificats</td><td style="padding:4mm;text-align:center;border:1px solid #fff">${esc(c.ceremonie ? `Le ${d2(c.ceremonie)}` : '----------------------------------------')}</td></tr>
    </table>
    ${docFooter(sites)}
  </div>`;
}

export const isoWeekday = date => { const d = parseDate(date).getDay(); return d === 0 ? 7 : d; };
export { iso };
