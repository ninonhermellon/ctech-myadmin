// Documents officiels imprimables : carte d'étudiant, attestation d'inscription, certificat de scolarité,
// fiche d'inscription, relevé de notes individuel, situation financière, liste de classe, feuille de présence.
import { store } from './data/store.js';
import { esc, fdate, iso, num, fcfa, numberToFrench, parseDate, addMonths, MONTHS, byId } from './utils.js';
import { printHTML, dropdown, toast } from './ui.js';
import { qrSVG, appURL } from './qr.js';
import { docHeader, docFooter, sessionTitle } from './print.js';
import { makeCtx, studentBalance, studentAverage, fullName } from './domain.js';
import { TYPES_EVALUATION, MENTIONS, MODES_PAIEMENT, TYPES_ENCAISSEMENT, STATUTS_ETUDIANT, DIPLOMES, PIECES_DOSSIER } from './data/catalog.js';

const longDate = d => fdate(d, { day: '2-digit', month: 'long', year: 'numeric' });
const civ = s => (s.sexe === 'F' ? 'Mademoiselle / Madame' : 'Monsieur');
const born = s => `né${s.sexe === 'F' ? 'e' : ''} le ${s.date_naissance ? longDate(s.date_naissance) : '……………………'}${s.lieu_naissance ? ' à ' + esc(s.lieu_naissance) : ''}`;

async function context() {
  const [settings, sites, secteurs, filieres, sessions] = await Promise.all([store.settings(), store.all('sites'), store.all('secteurs'), store.all('filieres'), store.all('sessions')]);
  return { settings, sites, ctx: makeCtx({ sites, secteurs, filieres, sessions }) };
}

/** Page A4 officielle : en-tête, titre, contenu, pied de page */
export function officialPage({ settings, sites, title, body, band = '#002060' }) {
  return `<div class="od-page doc-page">
    ${docHeader(settings)}
    ${title ? `<div class="od-band" style="background:${band};color:#fff;letter-spacing:.06em">${esc(title)}</div>` : ''}
    <div class="doc-body">${body}</div>
    ${docFooter(sites)}
  </div>`;
}

const signatures = (left, right, ville) => `
  <p style="text-align:right;margin-top:8mm">Fait à ${esc(ville || 'Brazzaville')}, le ${longDate(iso())}</p>
  <div class="doc-signs"><div>${left ? `<b>${esc(left)}</b>` : ''}</div><div><b>${esc(right)}</b><div class="doc-stamp">Signature et cachet</div></div></div>`;

function idBlock(s, ctx) {
  const fil = ctx.filieres[s.filiere_id], sec = fil && ctx.secteurs[fil.secteur_id], ses = ctx.sessions[s.session_id], site = ctx.sites[s.site_id];
  return { fil, sec, ses, site };
}

/* ------------------------------- Carte d'étudiant ------------------------------- */
export function studentCardHTML(s, fil, site, ses, settings = {}) {
  const photo = s.photo ? `<img src="${esc(s.photo)}" alt="">` : esc((s.prenom?.[0] || '') + (s.nom?.[0] || ''));
  const recto = `<div class="student-card"><div class="sc-top"><img src="assets/img/logo.png" alt=""><div><b style="font-size:8.5pt">INSTITUT C-TECH</b><br>CARTE D'ÉTUDIANT · ${esc(ses?.nom?.replace(/^Session\s+/i, '') || '')}</div></div>
    <div class="sc-body"><div class="sc-photo">${photo}</div>
    <div class="sc-info"><b>${esc(s.nom)} ${esc(s.prenom)}</b>Matricule : ${esc(s.matricule)}<br>Filière : ${esc(fil?.nom || '')}${fil?.sigle ? ` (${esc(fil.sigle)})` : ''}<br>Site : ${esc(site?.nom || '')} — ${esc(site?.ville || '')}<br>Durée : ${s.duree_mois} mois</div></div>
    <div class="sc-foot"><span>Agrément ${esc(settings.agrement || 'N° 0360/METP-CAB/DGAS/DEPETP')}</span><span>${esc(site?.telephone || '')}</span></div></div>`;
  const verso = `<div class="student-card verso"><b style="font-size:8pt">CONDITIONS D'UTILISATION</b>
    <ol><li>Cette carte est strictement personnelle.</li><li>Elle doit être présentée à toute réquisition du personnel de l'Institut.</li>
    <li>L'accès à la salle est interdit 30 minutes après le début du cours.</li><li>En cas de perte, en informer immédiatement l'administration.</li></ol>
    ${s.code_acces ? `<div style="display:flex;gap:2mm;align-items:center;margin-top:1mm"><div style="width:13mm;height:13mm;flex:none">${qrSVG(`${appURL()}#/espace-etudiant?m=${encodeURIComponent(s.matricule)}`, { margin: 0 })}</div>
      <div style="font-size:6pt;line-height:1.25">Espace étudiant (notes, paiements, emploi du temps, présence) : scannez puis saisissez le code <b style="font-size:7.5pt">${esc(s.code_acces)}</b></div></div>` : ''}
    <div class="sc-foot"><span>Valable : ${esc(ses?.nom?.replace(/^Session\s+/i, '') || '')}${ses?.date_fin ? ' → ' + fdate(ses.date_fin, { month: 'short', year: 'numeric' }) : ''}</span><span>Signature du DG</span></div></div>`;
  return `<div class="sc-pair">${recto}${verso}</div>`;
}

/* ------------------------------- Documents ------------------------------- */
const DOCS = {
  carte: { label: 'Carte d\'étudiant', icon: 'fa-id-card' },
  fiche: { label: 'Formulaire d\'inscription (officiel)', icon: 'fa-file-lines' },
  attestation: { label: 'Attestation d\'inscription', icon: 'fa-file-signature' },
  certificat: { label: 'Certificat de scolarité', icon: 'fa-stamp' },
  releve: { label: 'Relevé de notes', icon: 'fa-list-ol' },
  finances: { label: 'Situation financière', icon: 'fa-wallet' },
};

export async function studentDocument(kind, s) {
  const { settings, sites, ctx } = await context();
  const { fil, sec, ses, site } = idBlock(s, ctx);
  const page = (title, body) => officialPage({ settings, sites, title, body });
  let html = '';

  if (kind === 'carte') {
    html = `<div class="doc-cards">${studentCardHTML(s, fil, site, ses, settings)}<p class="tiny" style="color:#666;margin-top:4mm">Format carte bancaire (85,6 × 54 mm). Imprimer à 100 %, découper et plastifier.</p></div>`;
  }

  if (kind === 'attestation') {
    html = page('ATTESTATION D\'INSCRIPTION', `
      <p>Je soussigné(e), le Directeur Général de l'Institut Congo Technologie (C-Tech), agréé par le ${esc(settings.ministere || 'Ministère de l\'Enseignement Technique et Professionnel')} sous le ${esc(settings.agrement || 'N° 0360/METP-CAB/DGAS/DEPETP')}, atteste que :</p>
      <p class="doc-who"><b>${civ(s)} ${esc(s.nom)} ${esc(s.prenom)}</b><br>${born(s)}<br>Matricule : <b>${esc(s.matricule)}</b></p>
      <p>est régulièrement inscrit${s.sexe === 'F' ? 'e' : ''} à l'Institut C-Tech au titre de la <b>${esc(ses?.nom || '')}</b>, en <b>${esc(fil?.nom || '')}</b> (${esc(sec?.nom || '')}), pour une formation de <b>${s.duree_mois} mois</b> sanctionnée par un ${esc(DIPLOMES[s.duree_mois >= 10 ? 10 : 6])}, au ${esc(site?.nom || '')} de ${esc(site?.ville || '')}.</p>
      <p>En foi de quoi, la présente attestation lui est délivrée pour servir et valoir ce que de droit.</p>
      ${signatures('', 'Le Directeur Général', site?.ville)}`);
  }

  if (kind === 'certificat') {
    const debut = ses?.calendrier?.debut_cours || ses?.date_debut || s.date_inscription;
    html = page('CERTIFICAT DE SCOLARITÉ', `
      <p>Je soussigné(e), le Directeur Général de l'Institut Congo Technologie (C-Tech), certifie que :</p>
      <p class="doc-who"><b>${civ(s)} ${esc(s.nom)} ${esc(s.prenom)}</b><br>${born(s)}<br>Matricule : <b>${esc(s.matricule)}</b></p>
      <p>${s.statut === 'diplome' ? 'a suivi' : 'suit'} régulièrement les cours de la formation professionnelle en <b>${esc(fil?.nom || '')}</b> (${esc(sec?.nom || '')}) depuis le <b>${longDate(debut)}</b>, au titre de la <b>${esc(ses?.nom || '')}</b>${ses?.date_fin ? `, dont la fin est prévue le <b>${longDate(ses.date_fin)}</b>` : ''}.</p>
      <p>Statut actuel : <b>${esc(STATUTS_ETUDIANT[s.statut]?.label || s.statut)}</b>.</p>
      <p>Le présent certificat est délivré à l'intéressé${s.sexe === 'F' ? 'e' : ''} pour servir et valoir ce que de droit.</p>
      ${signatures('', 'Le Directeur Général', site?.ville)}`);
  }

  if (kind === 'fiche') {
    const payments = await store.all('payments');
    html = officialForm({ s, ctx, settings, sites, payments });
  }

  if (kind === 'releve') {
    const [evaluations, grades, students] = await Promise.all([store.all('evaluations'), store.all('grades'), store.all('students')]);
    const evById = byId(evaluations);
    const mine = grades.filter(g => g.student_id === s.id && evById[g.evaluation_id]).map(g => ({ ...g, e: evById[g.evaluation_id] })).sort((a, b) => a.e.date.localeCompare(b.e.date));
    const avg = studentAverage(s.id, grades, evById);
    const peers = students.filter(x => x.filiere_id === s.filiere_id && x.session_id === s.session_id && x.site_id === s.site_id && x.statut !== 'abandon');
    const ranked = peers.map(x => ({ id: x.id, m: studentAverage(x.id, grades, evById)?.moyenne })).filter(x => x.m != null).sort((a, b) => b.m - a.m);
    const rank = ranked.findIndex(x => x.id === s.id) + 1;
    const groups = Object.keys(TYPES_EVALUATION).map(t => [t, mine.filter(g => g.e.type === t)]).filter(([, l]) => l.length);
    html = page('RELEVÉ DE NOTES', `
      <table class="doc-table doc-id"><tr><th>Nom et prénom(s)</th><td><b>${esc(s.nom)} ${esc(s.prenom)}</b></td><th>Matricule</th><td>${esc(s.matricule)}</td></tr>
        <tr><th>Filière</th><td>${esc(fil?.nom || '')}${fil?.sigle ? ` (${esc(fil.sigle)})` : ''}</td><th>Session</th><td>${esc(ses?.nom || '')}</td></tr></table>
      ${mine.length ? `<table class="doc-grid"><thead><tr><th>Date</th><th>Évaluation</th><th>Module</th><th>Coef.</th><th>Note</th><th>Note /20</th><th>Appréciation</th></tr></thead><tbody>
        ${groups.map(([t, list]) => `<tr class="doc-grp"><td colspan="7">${esc(TYPES_EVALUATION[t].label)}</td></tr>` + list.map(g => `<tr><td>${fdate(g.e.date)}</td><td>${esc(g.e.titre)}</td><td>${esc(g.e.module)}</td><td class="c">${g.e.coefficient}</td><td class="c">${g.note} / ${g.e.bareme}</td><td class="c"><b>${(g.note / (g.e.bareme || 20) * 20).toFixed(2)}</b></td><td>${esc(g.appreciation || '')}</td></tr>`).join('')).join('')}
        </tbody></table>
        <table class="doc-table doc-total"><tr><th>Moyenne générale</th><td><b>${avg ? avg.moyenne.toFixed(2) + ' / 20' : '—'}</b></td><th>Mention</th><td><b>${avg ? esc(MENTIONS(avg.moyenne)) : '—'}</b></td><th>Rang</th><td><b>${rank ? `${rank}${rank === 1 ? 'er' : 'e'} / ${ranked.length}` : '—'}</b></td></tr></table>`
        : '<p style="text-align:center;margin:12mm 0;color:#666">Aucune note enregistrée pour le moment.</p>'}
      ${signatures('Le Responsable pédagogique', 'Le Directeur Général', site?.ville)}`);
  }

  if (kind === 'finances') {
    const payments = await store.all('payments');
    const b = studentBalance(s, payments, ctx);
    const start = parseDate(ses?.date_debut || s.date_inscription);
    let pool = b.paid - b.ins;
    const sched = Array.from({ length: b.duree }, (_, i) => { const m = addMonths(start, i); const c = Math.max(0, Math.min(b.men, pool)); pool -= b.men; return { n: i + 1, label: `${MONTHS[m.getMonth()]} ${m.getFullYear()}`, c, due: i < b.monthsDue }; });
    const list = [...b.payments].sort((x, y) => x.date_paiement.localeCompare(y.date_paiement));
    html = page('SITUATION FINANCIÈRE', `
      <table class="doc-table doc-id"><tr><th>Étudiant</th><td><b>${esc(s.nom)} ${esc(s.prenom)}</b> — ${esc(s.matricule)}</td></tr><tr><th>Formation</th><td>${esc(fil?.nom || '')} · ${esc(ses?.nom || '')} · ${s.duree_mois} mois</td></tr></table>
      <table class="doc-table doc-total"><tr><th>Coût total</th><td>${fcfa(b.total)}</td><th>Payé</th><td><b>${fcfa(b.paid)}</b></td><th>Reste à payer</th><td><b>${fcfa(b.remaining)}</b></td></tr><tr><th colspan="4">Impayé à ce jour</th><td colspan="2"><b style="color:${b.arrears ? '#c00000' : '#000'}">${fcfa(b.arrears)}</b></td></tr></table>
      <h4 class="doc-h">Échéancier</h4>
      <table class="doc-grid"><thead><tr><th>Échéance</th><th>Période</th><th>Montant dû</th><th>Réglé</th><th>État</th></tr></thead><tbody>
        <tr><td>Inscription</td><td>${longDate(s.date_inscription)}</td><td class="r">${num(b.ins)}</td><td class="r">${num(Math.min(b.ins, b.paid))}</td><td>${b.paid >= b.ins ? 'Payé' : 'Impayé'}</td></tr>
        ${sched.map(m => `<tr><td>Mois ${m.n}</td><td style="text-transform:capitalize">${m.label}</td><td class="r">${num(b.men)}</td><td class="r">${num(m.c)}</td><td>${m.c >= b.men ? 'Payé' : m.c > 0 ? 'Partiel' : m.due ? '<b style="color:#c00000">Impayé</b>' : 'À venir'}</td></tr>`).join('')}
      </tbody></table>
      <h4 class="doc-h">Paiements enregistrés</h4>
      ${list.length ? `<table class="doc-grid"><thead><tr><th>Reçu</th><th>Date</th><th>Objet</th><th>Mode</th><th>Montant</th></tr></thead><tbody>
        ${list.map(p => `<tr><td>${esc(p.recu_no)}</td><td>${fdate(p.date_paiement)}</td><td>${esc(TYPES_ENCAISSEMENT[p.type] || p.type)}${p.mois_index ? ' n°' + p.mois_index : ''}</td><td>${esc(MODES_PAIEMENT[p.mode]?.label || p.mode)}</td><td class="r">${num(p.montant)}</td></tr>`).join('')}
        <tr class="doc-grp"><td colspan="4">Total versé (${esc(numberToFrench(b.paid))} francs CFA)</td><td class="r">${num(b.paid)}</td></tr></tbody></table>` : '<p>Aucun paiement.</p>'}
      ${signatures('', 'Le Service financier', site?.ville)}`);
  }

  if (!html) return toast('Document inconnu', 'error');
  printHTML(html, { title: `${DOCS[kind].label} — ${fullName(s)}` });
}

/** Menu « Documents » d'un étudiant */
export function studentDocsMenu(anchor, s) {
  const dd = dropdown(anchor, Object.entries(DOCS).map(([k, d]) => `<button data-doc="${k}"><i class="fa-solid ${d.icon}"></i> ${d.label}</button>`).join(''), { width: '17rem' });
  dd.addEventListener('click', e => { const k = e.target.closest('[data-doc]')?.dataset.doc; if (k) studentDocument(k, s); });
}

/* ------------------------- Listes (classe, présence) ------------------------- */
/** Liste de classe ou feuille de présence (avec colonnes de signature) */
export async function classListDocument(students, { title = 'LISTE DE CLASSE', subtitle = '', presence = false, dates = [] } = {}) {
  const { settings, sites, ctx } = await context();
  const list = [...students].sort((a, b) => fullName(a).localeCompare(fullName(b)));
  const cols = presence ? (dates.length ? dates : ['', '', '', '', '']) : [];
  const body = `${subtitle ? `<p style="text-align:center;font-weight:700;margin:-1mm 0 3mm">${esc(subtitle)}</p>` : ''}
    <table class="doc-grid"><thead><tr><th style="width:8mm">N°</th><th>Matricule</th><th>Nom et prénom(s)</th>${presence ? cols.map(d => `<th style="width:18mm">${d ? esc(fdate(d, { day: '2-digit', month: '2-digit' })) : 'Date : ……'}</th>`).join('') : '<th>Filière</th><th>Téléphone</th><th>Statut</th>'}</tr></thead><tbody>
    ${list.map((s, i) => `<tr><td class="c">${i + 1}</td><td>${esc(s.matricule)}</td><td><b>${esc(s.nom)}</b> ${esc(s.prenom)}</td>${presence ? cols.map(() => '<td style="height:7mm"></td>').join('') : `<td>${esc(ctx.filieres[s.filiere_id]?.sigle || ctx.filieres[s.filiere_id]?.nom || '')}</td><td>${esc(s.telephone || '')}</td><td>${esc(STATUTS_ETUDIANT[s.statut]?.label || '')}</td>`}</tr>`).join('')}
    </tbody></table><p class="small" style="margin-top:2mm">Effectif : <b>${list.length}</b></p>
    ${presence ? '<div class="doc-signs" style="margin-top:6mm"><div><b>Le formateur</b></div><div><b>Le surveillant / chef de centre</b></div></div>' : ''}`;
  printHTML(officialPage({ settings, sites, title, body }), { title: title.charAt(0) + title.slice(1).toLowerCase(), landscape: presence && cols.length > 5 });
}

export { DOCS, sessionTitle };

/* ------------------------- Formulaire officiel d'inscription ------------------------- */
const line = (v, min = '') => `<span class="of-line" style="${min ? `min-width:${min}` : ''}">${v ? esc(v) : '&nbsp;'}</span>`;
const box = on => `<span class="of-box">${on ? '✔' : ''}</span>`;
const ageOf = d => { const b = parseDate(d); if (!b) return ''; const n = new Date(); let a = n.getFullYear() - b.getFullYear(); if (n.getMonth() < b.getMonth() || (n.getMonth() === b.getMonth() && n.getDate() < b.getDate())) a--; return String(a); };
const tel = t => String(t || '').replace(/^\+?242\s*/, '');

/** Formulaire d'inscription conforme au modèle papier de l'Institut ; s = null → formulaire vierge */
export function officialForm({ s = null, ctx = null, settings = {}, sites = [], payments = [] }) {
  const fil = s && ctx?.filieres[s.filiere_id], ses = s && ctx?.sessions[s.session_id];
  const fees = s && fil ? studentBalance(s, payments, ctx) : null;
  const dn = s?.date_naissance ? parseDate(s.date_naissance) : null;
  const polo = s && payments.some(p => p.student_id === s.id && p.type === 'polo' && p.montant > (p.montant_rembourse || 0));
  const has = k => (k === 'polo' ? polo : !!s?.dossier?.[k]);
  const piece = x => `<tr><td>${esc(x.label)}${x.frais ? ` (${num(settings.frais_polo || 5000)} FCFA)` : ''}</td><td class="of-yn">OUI ${box(s && has(x.key))}</td><td class="of-yn">NON ${box(s && !has(x.key))}</td></tr>`;
  const half = Math.ceil(PIECES_DOSSIER.length / 2);
  return `<div class="od-page doc-page of-page">
    ${docHeader(settings)}
    <div class="od-band of-title">FORMULAIRE D'INSCRIPTION</div>
    <div class="of-top">
      <div class="of-card"><h5>INSCRIPTION <span>(Réservé à l'administration)</span> :</h5>
        <p>Date de l'inscription : ${line(s ? fdate(s.date_inscription, { day: '2-digit', month: '2-digit', year: 'numeric' }) : '')}</p>
        <p>Motif d'inscription (formation choisie) : ${line(fil ? `${fil.nom}${s.duree_mois ? ` — ${s.duree_mois} mois` : ''}` : '')}</p>
        <p>Session de : ${line(ses?.nom?.replace(/^Session\s+(de\s+)?/i, '') || '')}</p>
        <p>Frais d'inscription : ${line(fees ? num(fees.ins) : '', '30mm')} FCFA${s?.matricule ? ` &nbsp; · &nbsp; Matricule : <b>${esc(s.matricule)}</b>` : ''}</p></div>
      <div class="of-photo">${s?.photo ? `<img src="${esc(s.photo)}" alt="">` : 'PHOTO'}</div>
    </div>
    <div class="of-card"><h5>IDENTITÉ :</h5>
      <p>Nom(s) : ${line(s?.nom)}</p>
      <p>Prénom(s) : ${line(s?.prenom)}</p>
      <p>Âge : ${line(s ? ageOf(s.date_naissance) : '', '12mm')} ans &nbsp; Lieu de naissance : ${line(s?.lieu_naissance, '45mm')} Date de naissance : ${line(dn ? `${String(dn.getDate()).padStart(2, '0')} / ${String(dn.getMonth() + 1).padStart(2, '0')} / ${dn.getFullYear()}` : '&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;/', '30mm')}</p>
      <p>Sexe : M ${box(s?.sexe === 'M')} &nbsp; F ${box(s?.sexe === 'F')} (cocher) &nbsp;&nbsp; Nationalité : ${line(s?.nationalite)}</p>
      <p>Adresse : ${line(s?.adresse, '55mm')} Quartier : ${line(s?.quartier, '30mm')} Arr. N° ${line(s?.arrondissement, '12mm')}</p>
      <p>Téléphone : +242 ${line(tel(s?.telephone), '32mm')} / ${line(tel(s?.telephone2), '32mm')} / ${line(tel(s?.telephone3), '32mm')}</p>
      <p>Niveau d'étude : ${line(s?.niveau_etude, '40mm')} Dernier diplôme obtenu : ${line(s?.dernier_diplome)}</p>
      <p>Nom du Tuteur : ${line(s?.tuteur_nom, '55mm')} Profession : ${line(s?.tuteur_profession)}</p>
      <p>Téléphone du Tuteur : +242 ${line(tel(s?.tuteur_telephone))}</p></div>
    <div class="of-card"><h5>COMPOSITION DU DOSSIER DE L'ÉTUDIANT(E) :</h5>
      <div class="of-pieces"><table>${PIECES_DOSSIER.slice(0, half).map(piece).join('')}</table><table>${PIECES_DOSSIER.slice(half).map(piece).join('')}</table></div></div>
    <div class="of-card"><h5>MODALITÉ DE PAIEMENT DES FRAIS D'ÉCOLAGE :</h5>
      <p class="of-rule">Les frais d'écolage sont payables <u>au plus tard</u> le <u>05 de chaque mois en espèces</u>.<br>Aucun remboursement n'est possible après encaissement des frais d'inscription !!!</p></div>
    <div class="of-card of-signs"><div><u>Signature apprenant(e)</u></div><div><u>Cachet et visa du Secrétariat</u></div></div>
    ${docFooter(sites)}
  </div>`;
}

export async function printBlankForm() {
  const { settings, sites } = await context();
  printHTML(officialForm({ settings, sites }), { title: 'Formulaire d\'inscription vierge' });
}
