// Règles métier : tarifs, soldes étudiants, moyennes
import { monthsBetween, byId, sum } from './utils.js';
import { MENTIONS } from './data/catalog.js';
import { isSuper } from './auth.js';

export function makeCtx({ sites = [], secteurs = [], filieres = [], sessions = [] }) {
  return { sites: byId(sites), secteurs: byId(secteurs), filieres: byId(filieres), sessions: byId(sessions) };
}

export function feesFor(filiere, secteur) {
  const ins = filiere?.frais_inscription ?? secteur?.frais_inscription ?? 0;
  const men = filiere?.mensualite ?? secteur?.mensualite ?? 0;
  return { ins, men };
}

export function studentFees(st, ctx) {
  const fil = ctx.filieres[st.filiere_id];
  const sec = fil && ctx.secteurs[fil.secteur_id];
  const { ins, men } = feesFor(fil, sec);
  const duree = st.duree_mois || fil?.duree_mois || 6;
  return { ins, men, duree, total: ins + men * duree };
}

/** Situation financière d'un étudiant (scolarité = inscription + mensualités) */
export function studentBalance(st, payments, ctx, today = new Date()) {
  const f = studentFees(st, ctx);
  const mine = payments.filter(p => p.student_id === st.id);
  const scol = mine.filter(p => p.type === 'inscription' || p.type === 'mensualite');
  const paid = sum(scol, p => netMontant(p));
  const start = ctx.sessions[st.session_id]?.date_debut || st.date_inscription;
  let monthsDue = Math.min(f.duree, monthsBetween(start, today));
  if (['abandon', 'suspendu'].includes(st.statut)) monthsDue = Math.min(monthsDue, Math.ceil((paid - f.ins) / (f.men || 1)));
  const expected = f.ins + f.men * Math.max(0, monthsDue);
  const arrears = Math.max(0, expected - paid);
  const remaining = Math.max(0, f.total - paid);
  const monthsPaid = sum(scol.filter(p => p.type === 'mensualite'), p => p.montant) / (f.men || 1);
  let state = 'a_jour';
  if (remaining <= 0) state = 'solde';
  else if (arrears >= f.men && f.men > 0) state = 'retard';
  else if (arrears > 0) state = 'partiel';
  return { ...f, paid, expected, arrears, remaining, monthsDue, monthsPaid: Math.floor(monthsPaid), state, payments: mine, nextMonth: Math.min(f.duree, Math.floor(monthsPaid) + 1) };
}

export const BALANCE_STATES = {
  solde: { label: 'Soldé', tone: 'success', color: '#16a34a' },
  a_jour: { label: 'À jour', tone: 'primary', color: '#1e4fa1' },
  partiel: { label: 'Partiel', tone: 'warning', color: '#d99a06' },
  retard: { label: 'En retard', tone: 'danger', color: '#e5484d' },
};

/** Moyenne pondérée d'un étudiant */
export function studentAverage(studentId, grades, evaluationsById) {
  let w = 0, t = 0;
  for (const g of grades) {
    if (g.student_id !== studentId || g.note === null || g.note === undefined) continue;
    const e = evaluationsById[g.evaluation_id]; if (!e) continue;
    const c = Number(e.coefficient) || 1;
    t += (g.note / (e.bareme || 20)) * 20 * c; w += c;
  }
  if (!w) return null;
  const moy = Math.round(t / w * 100) / 100;
  return { moyenne: moy, mention: MENTIONS(moy), count: w };
}

export const fullName = s => `${s?.nom ?? ''} ${s?.prenom ?? ''}`.trim();

export function nextMatricule(site, students, date = new Date()) {
  const yy = String(date.getFullYear()).slice(2);
  const prefix = `CT-${site.code}-${yy}-`;
  const max = students.filter(s => s.matricule?.startsWith(`CT-${site.code}-`))
    .map(s => parseInt(s.matricule.split('-').pop(), 10) || 0).reduce((a, b) => Math.max(a, b), 0);
  return prefix + String(max + 1).padStart(4, '0');
}

export function nextNumber(rows, field, prefix) {
  const max = rows.map(r => parseInt(String(r[field] || '').replace(/\D/g, ''), 10) || 0).reduce((a, b) => Math.max(a, b), 0);
  return prefix + String(max + 1).padStart(6, '0');
}

/* ------------- Verrouillage des opérations financières (6 heures) ------------- */
export const LOCK_HOURS = 6;
/** État de verrouillage d'une opération : modifiable pendant 6 h après sa création */
export function lockInfo(row) {
  if (isSuper()) return { locked: false, label: 'Super Administrateur : non soumis au verrou de 6 h' };
  const t = row?.created_at ? new Date(row.created_at).getTime() : Date.now();
  const left = t + LOCK_HOURS * 3600000 - Date.now();
  if (left <= 0) return { locked: true, label: 'Verrouillé (enregistré il y a plus de 6 h)' };
  const h = Math.floor(left / 3600000), m = Math.ceil((left % 3600000) / 60000);
  return { locked: false, label: `Modifiable encore ${h ? h + ' h ' : ''}${m} min` };
}
/** Bouton « cadenas » affiché à la place des actions sur une opération verrouillée */
export const lockBadge = row => `<span class="icon-btn sm lock-ico" title="${lockInfo(row).label}" aria-label="${lockInfo(row).label}"><i class="fa-solid fa-lock"></i></span>`;

/* ------------- Remboursements d'encaissements ------------- */
export const netMontant = p => (Number(p?.montant) || 0) - (Number(p?.montant_rembourse) || 0);
/** Un encaissement peut être remboursé dans les 72 h (délai paramétrable) — Super Admin sans limite */
export function refundInfo(p, settings = {}) {
  const delai = Number(settings.delai_remboursement_h) || 72;
  const reste = netMontant(p);
  const left = new Date(p.created_at || Date.now()).getTime() + delai * 3600000 - Date.now();
  if (reste <= 0) return { ok: false, reste: 0, label: 'Entièrement remboursé' };
  if (left <= 0 && !isSuper()) return { ok: false, reste, label: `Délai de remboursement (${delai} h) dépassé` };
  const h = Math.max(0, Math.floor(left / 3600000));
  return { ok: true, reste, label: isSuper() && left <= 0 ? 'Remboursable (Super Administrateur)' : `Remboursable encore ${h} h` };
}

/* ------------- Fonds spécial DG (10 % des encaissements de chaque journée) ------------- */
/** Part d'un encaissement affectée au Fonds spécial DG (taux figé sur l'encaissement, net des remboursements) */
export const partDG = p => Math.round(netMontant(p) * (p?.taux_dg ?? 10) / 100);
