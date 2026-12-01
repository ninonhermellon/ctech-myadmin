// Audit (Super Administrateur uniquement) : journal infalsifiable des activités, traduit en langage humain.
// Qui ? Quoi ? Quand ? Où ? Pourquoi ? — alimenté par les déclencheurs de la base (table audit_log).
import { store } from '../data/store.js';
import { isSuper } from '../auth.js';
import { esc, iso, fdate, num, normalize, byId, DAYS, MONTHS, downloadCSV, parseDate } from '../utils.js';
import { toast, empty, printHTML } from '../ui.js';
import { officialPage } from '../docs.js';
import { dateRangePicker } from '../daterange.js';
import { ROLES } from '../auth.js';
import { TYPES_ENCAISSEMENT, MODES_PAIEMENT, CATEGORIES_DEPENSE, STATUTS_ETUDIANT, TYPES_EVALUATION } from '../data/catalog.js';

const CATS = {
  finances: { label: 'Finances', icon: 'fa-sack-dollar', tone: 'success', tables: ['payments', 'expenses', 'fonds_dg_transferts', 'pointages', 'rapports', 'clotures', 'demandes_decaissement', 'budgets', 'relances', 'rapprochements'] },
  inscriptions: { label: 'Inscriptions', icon: 'fa-user-graduate', tone: 'primary', tables: ['students', 'diplomas'] },
  scolarite: { label: 'Scolarité', icon: 'fa-book-open', tone: 'info', tables: ['schedules', 'emargements', 'evaluations', 'grades', 'cours', 'formateurs', 'filieres', 'secteurs', 'sessions', 'jours_feries', 'presence_sessions'] },
  communication: { label: 'Alertes & réunions', icon: 'fa-bullhorn', tone: 'accent', tables: ['alertes'] },
  securite: { label: 'Comptes & sécurité', icon: 'fa-user-shield', tone: 'danger', tables: ['profiles', 'auth'] },
  parametres: { label: 'Paramètres', icon: 'fa-gear', tone: 'violet', tables: ['settings', 'sites'] },
};
const catOf = t => Object.entries(CATS).find(([, c]) => c.tables.includes(t))?.[0] || 'parametres';
const OPS = { INSERT: ['Création', 'fa-circle-plus', 'success'], UPDATE: ['Modification', 'fa-pen', 'primary'], DELETE: ['Suppression', 'fa-trash-can', 'danger'], LOGIN: ['Connexion', 'fa-right-to-bracket', 'accent'] };

const money = v => `${num(v)} FCFA`;
const hhmm = t => String(t || '').slice(0, 5).replace(':', 'h');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/** « la Caissière Perside MAKAYA », « le Directeur Général Hermellon NINON », « l'Administrateur … » */
const isFem = a => /(ière|rice|esse|ienne|euse)$/i.test((a.actor_fonction || '').trim());
function actor(a) {
  if (!a.actor_id && (!a.actor_name || a.actor_name === 'Système')) return 'le système';
  const titre = a.actor_fonction || ROLES[a.actor_role]?.label || 'l\'utilisateur';
  const fem = /(ière|rice|esse|ienne|euse|aire de direction)$/i.test(titre.trim()) || /^(mme|madame)/i.test(titre);
  const art = /^l'/i.test(titre) ? '' : /^[aeiouéèh]/i.test(titre) ? 'l\'' : fem ? 'la ' : 'le ';
  return `${art}${titre} ${a.actor_name || ''}`.trim();
}

/** Appareil d'après le navigateur */
function device(ua = '') {
  if (!ua) return '';
  const os = /android/i.test(ua) ? 'téléphone Android' : /iphone/i.test(ua) ? 'iPhone' : /ipad/i.test(ua) ? 'iPad' : /windows/i.test(ua) ? 'ordinateur Windows'
    : /mac os/i.test(ua) ? 'Mac' : /smart-?tv|tizen|webos/i.test(ua) ? 'Smart TV' : /linux/i.test(ua) ? 'ordinateur Linux' : 'appareil';
  const br = /edg\//i.test(ua) ? 'Edge' : /opr\//i.test(ua) ? 'Opera' : /chrome\//i.test(ua) ? 'Chrome' : /firefox/i.test(ua) ? 'Firefox' : /safari/i.test(ua) ? 'Safari' : '';
  return `${os}${br ? ' · ' + br : ''}`;
}

const FIELD_LABELS = {
  montant: 'montant', mode: 'mode de paiement', date_paiement: 'date', date_depense: 'date', libelle: 'libellé', beneficiaire: 'bénéficiaire', categorie: 'catégorie',
  type: 'type', mois_index: 'mois', reference: 'référence', motif: 'motif', statut: 'statut', nom: 'nom', prenom: 'prénom', telephone: 'téléphone', email: 'email',
  adresse: 'adresse', filiere_id: 'filière', session_id: 'session', site_id: 'site', duree_mois: 'durée', role: 'rôle', actif: 'compte actif', permissions: 'autorisations',
  fonction: 'fonction', note: 'note', heure_debut: 'heure de début', heure_fin: 'heure de fin', module: 'cours', formateur_id: 'formateur', salle: 'salle', date: 'date',
  nb_seances: 'séances', taux: 'taux', taux_seance: 'taux de séance', taux_fonds_dg: 'taux du Fonds DG', delai_remboursement_h: 'délai de remboursement', observation: 'observation',
  observations: 'observations', chapitre: 'chapitre', points_abordes: 'points abordés', intitule: 'intitulé', frais_inscription: 'frais d\'inscription', mensualite: 'mensualité',
  username: 'nom d\'utilisateur', avatar: 'avatar', photo: 'photo', date_naissance: 'date de naissance', tuteur_nom: 'tuteur', tuteur_telephone: 'téléphone du tuteur',
  agrement: 'agrément', telephones: 'téléphones', compte_dg: 'compte du DG', date_transfert: 'date du transfert', especes_comptees: 'espèces comptées',
};
const SKIP = new Set(['id', 'created_at', 'updated_at', 'jour', 'filiere_ids', 'donnees', 'redige_par_id', 'montant_rembourse', 'taux_dg', 'nom_complet', 'calendrier', 'filiere_id']);

export async function render({ el, app }) {
  if (!isSuper()) { el.innerHTML = `<div class="card">${empty('Réservé au Super Administrateur', 'fa-lock')}</div>`; return; }
  const today = new Date();
  const state = { range: [iso(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6)), iso(today)], actor: '', site: '', cat: '', op: '', q: '' };
  const [sites, filieres, students, formateurs, cours, evaluations, profiles, sessions] = await store.many('sites', 'filieres', 'students', 'formateurs', 'cours', 'evaluations', 'profiles', 'sessions');
  const R = { S: byId(sites), F: byId(filieres), ST: byId(students), FM: byId(formateurs), C: byId(cours), EV: byId(evaluations), P: byId(profiles), SE: byId(sessions) };
  let logs = [];

  const siteName = id => (id ? R.S[id]?.nom || 'site supprimé' : '');
  const where = id => { if (!id) return ''; const n = (R.S[id]?.nom || 'site supprimé').replace(/^Site\s+/i, ''); return `, sur le site ${/^[aeiouyéèh]/i.test(n) ? 'd\'' : 'de '}${n}${R.S[id] ? ` (${R.S[id].ville})` : ''}`; };
  const stName = (id, d) => { const s = R.ST[id] || (d?.nom ? d : null); return s ? `${s.prenom || ''} ${s.nom || ''}`.trim() + (s.matricule ? ` (${s.matricule})` : '') : 'un étudiant'; };
  const fmName = id => { const f = R.FM[id]; return f ? `${f.civilite || ''} ${f.nom}`.trim() : 'un formateur'; };
  const fils = ids => (ids || []).map(id => R.F[id]?.sigle || R.F[id]?.nom).filter(Boolean).join(' & ');
  const val = (k, v) => {
    if (v == null || v === '') return '—';
    if (['montant', 'taux', 'taux_seance', 'frais_inscription', 'mensualite', 'especes_comptees'].includes(k)) return money(v);
    if (k === 'mode') return MODES_PAIEMENT[v]?.label || v;
    if (k === 'categorie') return CATEGORIES_DEPENSE[v]?.label || v;
    if (k === 'type') return TYPES_ENCAISSEMENT[v] || TYPES_EVALUATION[v]?.label || v;
    if (k === 'statut') return STATUTS_ETUDIANT[v]?.label || { a_payer: 'à payer', paye: 'payé', brouillon: 'brouillon', valide: 'validé', en_cours: 'en cours', cloturee: 'clôturée', planifiee: 'planifiée' }[v] || v;
    if (k === 'site_id') return siteName(v);
    if (k === 'filiere_id') return R.F[v]?.nom || v;
    if (k === 'session_id') return R.SE[v]?.nom || v;
    if (k === 'formateur_id') return fmName(v);
    if (k === 'role') return ROLES[v]?.label || v;
    if (k === 'actif') return v ? 'oui' : 'non';
    if (k === 'permissions') return Object.entries(v || {}).filter(([, a]) => a).map(([m, a]) => `${m} (${a})`).join(', ') || 'aucune';
    if (k === 'photo' || k === 'avatar') return 'image';
    if (/^date/.test(k) && /^\d{4}-\d{2}-\d{2}/.test(v)) return fdate(v);
    if (k === 'taux_fonds_dg') return `${v} %`;
    if (k === 'delai_remboursement_h') return `${v} h`;
    return typeof v === 'object' ? JSON.stringify(v) : String(v);
  };
  /** Liste des champs modifiés : [[libellé, avant, après]] */
  const changes = a => {
    if (a.operation !== 'UPDATE') return [];
    const o = a.old_data || {}, n = a.new_data || {};
    return Object.keys({ ...o, ...n }).filter(k => !SKIP.has(k) && JSON.stringify(o[k]) !== JSON.stringify(n[k]) && !(k === 'password'))
      .map(k => [FIELD_LABELS[k] || k.replace(/_/g, ' '), val(k, o[k]), val(k, n[k]), k]);
  };
  const changeText = a => {
    const ch = changes(a).filter(c => !['photo', 'avatar'].includes(c[3]));
    if (!ch.length) return '';
    return ' : ' + ch.slice(0, 4).map(([l, b, c]) => `${l} ${b} → ${c}`).join(' ; ') + (ch.length > 4 ? ` (et ${ch.length - 4} autre(s) modification(s))` : '');
  };

  /** Traduction d'une ligne du journal en phrase ; renvoie { quoi, pourquoi } */
  function describe(a, count = 1) {
    const d = a.new_data || a.old_data || {};
    const op = a.operation, t = a.table_name;
    const ins = op === 'INSERT', del = op === 'DELETE';
    const many = count > 1 ? ` (${count} fois)` : '';
    let q = '', why = '';
    switch (t) {
      case 'auth': q = `s'est ${isFem(a) ? 'connectée' : 'connecté'} à l'application`; break;
      case 'payments':
        if (ins) q = `a encaissé ${money(d.montant)} (${TYPES_ENCAISSEMENT[d.type] || d.type}${d.mois_index ? ' n°' + d.mois_index : ''}) de ${d.student_id ? stName(d.student_id) : (d.payeur || d.libelle || 'un tiers')}, par ${MODES_PAIEMENT[d.mode]?.label || d.mode}, reçu n° ${d.recu_no}`;
        else if (del) q = `a supprimé l'encaissement n° ${d.recu_no} de ${money(d.montant)} (${d.student_id ? stName(d.student_id) : d.payeur || ''})`;
        else if (changes(a).length === 0 && a.old_data?.montant_rembourse !== a.new_data?.montant_rembourse) q = `a enregistré un remboursement sur le reçu n° ${d.recu_no} : total remboursé ${money(a.old_data.montant_rembourse)} → ${money(a.new_data.montant_rembourse)}`;
        else q = `a modifié l'encaissement n° ${d.recu_no}${changeText(a)}`;
        break;
      case 'expenses':
        if (ins && d.payment_id) { q = `a initié un remboursement de ${money(d.montant)} (${d.libelle})`; why = d.motif ? `Motif : ${d.motif}` : ''; if (d.beneficiaire) why += `${why ? ' · ' : ''}Bénéficiaire : ${d.beneficiaire}`; }
        else if (ins) { q = `a initié un décaissement de ${money(d.montant)} pour « ${d.libelle} » (${CATEGORIES_DEPENSE[d.categorie]?.label || d.categorie}), payé par ${MODES_PAIEMENT[d.mode]?.label || d.mode}`; why = [d.beneficiaire && `Bénéficiaire : ${d.beneficiaire}`, d.justificatif && `Justificatif : ${d.justificatif}`].filter(Boolean).join(' · '); }
        else if (del) q = `a supprimé le ${d.payment_id ? 'remboursement' : 'décaissement'} n° ${d.piece_no} de ${money(d.montant)} (« ${d.libelle} »)`;
        else q = `a modifié le décaissement n° ${d.piece_no}${changeText(a)}`;
        break;
      case 'fonds_dg_transferts':
        if (ins) { q = `a transféré ${money(d.montant)} du Fonds spécial DG vers le compte du DG (${MODES_PAIEMENT[d.mode]?.label || d.mode}${d.reference ? ', réf. ' + d.reference : ''})`; why = d.observation || ''; }
        else if (del) q = `a supprimé le transfert n° ${d.numero} de ${money(d.montant)} du Fonds spécial DG`;
        else q = `a modifié le transfert n° ${d.numero} du Fonds spécial DG${changeText(a)}`;
        break;
      case 'pointages':
        if (ins) q = `a pointé ${num(d.nb_seances)} séance(s) de ${fmName(d.formateur_id)} pour ${money(d.montant)}${d.module ? ` (${d.module} du ${fdate(d.date)})` : ''}`;
        else if (del) q = `a supprimé le pointage de ${fmName(d.formateur_id)} du ${fdate(d.date)} (${money(d.montant)})`;
        else if (a.old_data?.statut !== 'paye' && a.new_data?.statut === 'paye') q = `a payé ${money(d.montant)} à ${fmName(d.formateur_id)} (séance du ${fdate(d.date)})`;
        else q = `a modifié le pointage de ${fmName(d.formateur_id)}${changeText(a)}`;
        break;
      case 'rapports':
        if (ins) q = `a créé le ${d.titre?.replace(/^Rapport/, 'rapport') || 'rapport'} (${d.numero || ''})${d.statut === 'valide' ? ' et l\'a validé' : ''}`;
        else if (del) q = `a supprimé le ${d.titre?.replace(/^Rapport/, 'rapport') || 'rapport'}`;
        else if (a.old_data?.statut !== 'valide' && a.new_data?.statut === 'valide') q = `a validé le ${d.titre?.replace(/^Rapport/, 'rapport')}`;
        else if (a.old_data?.statut === 'valide' && a.new_data?.statut !== 'valide') q = `a rouvert le ${d.titre?.replace(/^Rapport/, 'rapport')}`;
        else q = `a modifié le ${d.titre?.replace(/^Rapport/, 'rapport') || 'rapport'}${changeText(a)}`;
        if (d.ecart && d.especes_comptees != null) why = `Écart de caisse : ${money(d.ecart)}`;
        if (d.observations) why += `${why ? ' · ' : ''}Observations : ${d.observations}`;
        break;
      case 'students':
        if (ins) q = `a inscrit ${d.sexe === 'F' ? 'l\'étudiante' : 'l\'étudiant'} ${stName(null, d)} en ${R.F[d.filiere_id]?.nom || 'filière'} (${R.SE[d.session_id]?.nom || ''})`;
        else if (del) q = `a supprimé le dossier de ${stName(null, d)}`;
        else if (a.old_data?.statut !== a.new_data?.statut) q = `a changé le statut de ${stName(null, d)} : ${val('statut', a.old_data.statut)} → ${val('statut', a.new_data.statut)}`;
        else q = `a modifié le dossier de ${stName(null, d)}${changeText(a)}`;
        why = d.observations && !ins ? `Observations : ${d.observations}` : '';
        break;
      case 'profiles': {
        const who = `${d.nom_complet || d.email}`;
        if (ins) q = `a créé le compte de ${who} (${ROLES[d.role]?.label || d.role}${d.site_id ? ', ' + siteName(d.site_id) : ''})`;
        else if (del) q = `a supprimé le compte de ${who}`;
        else if (a.actor_id && a.actor_id === a.row_id) q = `a mis à jour son profil${changeText(a)}`;
        else q = `a modifié le compte de ${who}${changeText(a)}`;
        break;
      }
      case 'schedules':
        if (ins) q = `a programmé ${count > 1 ? count + ' cours' : 'le cours'} « ${d.module} »${count > 1 ? ` à partir du ${fdate(d.date)}` : ` le ${fdate(d.date)}`} de ${hhmm(d.heure_debut)} à ${hhmm(d.heure_fin)} pour ${fils(d.filiere_ids || [d.filiere_id])}${d.formateur ? ', avec ' + d.formateur : ''}`;
        else if (del) q = `a retiré de l'emploi du temps ${count > 1 ? count + ' cours' : 'le cours'} « ${d.module} » du ${fdate(d.date)} (${fils(d.filiere_ids || [d.filiere_id])})`;
        else q = `a modifié ${count > 1 ? count + ' cours' : 'le cours'} « ${d.module} » du ${fdate(d.date)}${changeText(a)}`;
        return { q, why, grouped: true };
      case 'emargements':
        if (ins) { q = `a émargé la séance « ${d.module} » du ${fdate(d.date)} (${hhmm(d.heure_debut)}–${hhmm(d.heure_fin)}, ${fils(d.filiere_ids)}) donnée par ${fmName(d.formateur_id)}`; why = [d.chapitre && `Chapitre : ${d.chapitre}`, d.observation && `Observation : ${d.observation}`].filter(Boolean).join(' · '); }
        else if (del) q = `a supprimé l'émargement de la séance « ${d.module} » du ${fdate(d.date)}`;
        else q = `a modifié l'émargement de la séance « ${d.module} » du ${fdate(d.date)}${changeText(a)}`;
        break;
      case 'grades': {
        const ev = R.EV[d.evaluation_id];
        if (ins) q = count > 1 ? `a saisi ${count} notes pour « ${ev?.titre || 'une évaluation'} »${ev ? ` (${ev.module})` : ''}` : `a saisi la note ${d.note} de ${stName(d.student_id)} pour « ${ev?.titre || 'une évaluation'} »`;
        else if (del) q = `a supprimé ${count > 1 ? count + ' notes' : 'la note de ' + stName(d.student_id)} pour « ${ev?.titre || 'une évaluation'} »`;
        else q = count > 1 ? `a modifié ${count} notes pour « ${ev?.titre || 'une évaluation'} »` : `a modifié la note de ${stName(d.student_id)} pour « ${ev?.titre || 'une évaluation'} »${changeText(a)}`;
        return { q, why, grouped: true };
      }
      case 'evaluations': q = `${ins ? 'a programmé' : del ? 'a supprimé' : 'a modifié'} ${TYPES_EVALUATION[d.type]?.label?.toLowerCase() || 'l\'évaluation'} « ${d.titre} » (${d.module}, ${fdate(d.date)}, ${R.F[d.filiere_id]?.nom || ''})${ins || del ? '' : changeText(a)}`; break;
      case 'diplomas': q = `${ins ? 'a édité' : del ? 'a annulé' : 'a modifié'} le diplôme n° ${d.numero} (${d.type}) de ${stName(d.student_id)}${ins ? `, mention ${d.mention}` : del ? '' : changeText(a)}`; break;
      case 'formateurs': q = `${ins ? 'a ajouté le formateur' : del ? 'a supprimé le formateur' : 'a modifié la fiche du formateur'} ${d.civilite || ''} ${d.nom} ${d.prenom || ''}${ins || del ? '' : changeText(a)}`; break;
      case 'cours': q = `${ins ? 'a ajouté le cours' : del ? 'a supprimé le cours' : 'a modifié le cours'} « ${d.intitule} »${ins ? ` (${fils(d.filiere_ids)})` : del ? '' : changeText(a)}`; break;
      case 'filieres': q = `${ins ? 'a créé la filière' : del ? 'a supprimé la filière' : 'a modifié la filière'} « ${d.nom} »${ins || del ? '' : changeText(a)}`; break;
      case 'secteurs': q = `${ins ? 'a créé le secteur' : del ? 'a supprimé le secteur' : 'a modifié le secteur'} « ${d.nom} »${ins || del ? '' : changeText(a)}`; break;
      case 'sessions': q = `${ins ? 'a créé la session' : del ? 'a supprimé la session' : 'a modifié la session'} « ${d.nom} »${ins || del ? '' : changeText(a)}`; break;
      case 'sites': q = `${ins ? 'a ouvert le site' : del ? 'a supprimé le site' : 'a modifié le site'} « ${d.nom} » (${d.ville})${ins || del ? '' : changeText(a)}`; break;
      case 'settings': q = `a modifié les paramètres de l'institut${changeText(a)}`; break;
      case 'jours_feries': q = `${ins ? 'a ajouté' : del ? 'a supprimé' : 'a modifié'} la journée « ${d.libelle} » du ${fdate(d.date)} (${d.type === 'ferie' ? 'jour férié' : d.type})`; break;
      case 'clotures':
        if (ins) { q = `a clôturé la caisse du ${fdate(d.date)} : ${money(d.especes_comptees)} comptés pour ${money(d.especes_attendues)} attendus${d.ecart ? `, écart de ${money(d.ecart)}` : ', sans écart'}`; why = d.observation ? `Observation : ${d.observation}` : ''; }
        else if (a.old_data?.statut !== a.new_data?.statut && d.statut === 'validee') q = `a validé la clôture de caisse du ${fdate(d.date)}${d.ecart ? ` (écart de ${money(d.ecart)})` : ''}`;
        else if (a.old_data?.statut !== a.new_data?.statut && d.statut === 'rejetee') { q = `a rejeté la clôture de caisse du ${fdate(d.date)}`; why = d.motif_rejet ? `Motif : ${d.motif_rejet}` : ''; }
        else if (del) q = `a supprimé la clôture de caisse du ${fdate(d.date)}`;
        else q = `a corrigé la clôture de caisse du ${fdate(d.date)}${changeText(a)}`;
        break;
      case 'demandes_decaissement':
        if (ins) { q = `a demandé la validation d'un décaissement de ${money(d.montant)} pour « ${d.libelle} »`; why = [d.beneficiaire && `Bénéficiaire : ${d.beneficiaire}`, d.motif && `Motif : ${d.motif}`].filter(Boolean).join(' · '); }
        else if (d.statut === 'approuvee' && a.old_data?.statut !== 'approuvee') q = `a approuvé le décaissement ${d.numero || ''} de ${money(d.montant)} (« ${d.libelle} »)`;
        else if (d.statut === 'rejetee' && a.old_data?.statut !== 'rejetee') { q = `a rejeté la demande de décaissement ${d.numero || ''} de ${money(d.montant)} (« ${d.libelle} »)`; why = d.decision_motif ? `Motif : ${d.decision_motif}` : ''; }
        else if (d.statut === 'annulee') q = `a annulé sa demande de décaissement ${d.numero || ''}`;
        else q = `a modifié la demande de décaissement ${d.numero || ''}${changeText(a)}`;
        break;
      case 'budgets': q = `${ins ? 'a fixé' : del ? 'a supprimé' : 'a modifié'} le budget « ${CATEGORIES_DEPENSE[d.categorie]?.label || d.categorie} » de ${d.mois} à ${money(d.montant)}${!ins && !del ? ` (au lieu de ${money(a.old_data?.montant)})` : ''}`; break;
      case 'relances': q = `a relancé ${stName(d.student_id)} par ${d.canal} pour un impayé de ${money(d.montant_du)}`; break;
      case 'rapprochements': q = ins ? `a importé la transaction ${d.operateur === 'airtel_money' ? 'Airtel Money' : 'MTN MoMo'} ${d.transaction_id} de ${money(d.montant)} (${d.statut === 'rapproche' ? 'rapprochée' : 'à traiter'})` : `a mis à jour le rapprochement de la transaction ${d.transaction_id}${changeText(a)}`; break;
      case 'presence_sessions': q = ins ? `a ouvert la prise de présence par QR code pour « ${d.module || 'séance'} » (${fils(d.filiere_ids)})` : `a fermé ou modifié la prise de présence « ${d.module || ''} »`; break;
      case 'alertes':
        if (ins) { q = `a diffusé ${d.type === 'reunion' ? 'une convocation de réunion' : 'une alerte'} « ${d.titre} » pour le ${new Date(d.date_reunion).toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' })}${d.lieu ? ' (' + d.lieu + ')' : ''} à ${d.site_ids ? d.site_ids.map(siteName).join(', ') : 'tout le personnel'}`; why = d.message || ''; }
        else if (d.annulee && !a.old_data?.annulee) q = `a annulé la réunion « ${d.titre} »`;
        else q = `a modifié l'alerte « ${d.titre} »${changeText(a)}`;
        break;
      default: q = `${OPS[op][0].toLowerCase()} dans ${t}`;
    }
    return { q: q + many, why };
  }

  /** La mise à jour automatique de « montant remboursé » sur l'encaissement double le remboursement déjà journalisé */
  const isRefundEcho = a => a.table_name === 'payments' && a.operation === 'UPDATE' && changes(a).length === 0;

  /** Regroupe les actions identiques et consécutives (ex. 17 cours programmés en une fois) */
  function grouped(list) {
    const out = [];
    for (const a of list) {
      const last = out[out.length - 1];
      const key = ['schedules', 'grades'].includes(a.table_name) ? `${a.actor_id}|${a.table_name}|${a.operation}|${(a.new_data || a.old_data || {}).module || (a.new_data || a.old_data || {}).evaluation_id || ''}` : null;
      if (key && last && last._key === key && Math.abs(new Date(last.created_at) - new Date(a.created_at)) < 120000) { last._count++; last._items.push(a); continue; }
      out.push({ ...a, _key: key, _count: 1, _items: [a] });
    }
    return out;
  }

  function whenText(ts) {
    const d = new Date(ts);
    return `${cap(DAYS[d.getDay()])} ${d.getDate()} ${cap(MONTHS[d.getMonth()])} ${d.getFullYear()} à ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
  }
  const sentence = (a, r) => `${whenText(a.created_at)}, ${actor(a)} ${r.q}${where(a.site_id)}.${r.why ? ' ' + r.why + '.' : ''}`;

  async function load() {
    const [from, to] = state.range;
    const end = new Date(parseDate(to)); end.setDate(end.getDate() + 1);
    try { logs = await store.auditRange(new Date(parseDate(from)).toISOString(), end.toISOString()); }
    catch (e) { logs = []; toast('Journal indisponible : ' + e.message, 'error', 6000); }
  }

  function filtered() {
    const q = normalize(state.q);
    return grouped(logs.filter(a => !isRefundEcho(a) && (!state.actor || a.actor_id === state.actor || (!a.actor_id && state.actor === 'systeme'))
      && (!state.site || a.site_id === state.site) && (!state.cat || catOf(a.table_name) === state.cat) && (!state.op || a.operation === state.op)))
      .map(a => ({ a, r: describe(a, a._count) }))
      .filter(x => !q || normalize(sentence(x.a, x.r)).includes(q));
  }

  function draw() {
    const rows = filtered();
    const actors = [...new Map(logs.map(a => [a.actor_id || 'systeme', a.actor_name || 'Système'])).entries()].sort((x, y) => x[1].localeCompare(y[1]));
    const byDay = {};
    rows.forEach(x => (byDay[x.a.created_at.slice(0, 10)] ||= []).push(x));
    const finOps = logs.filter(a => CATS.finances.tables.includes(a.table_name) && a.operation !== 'LOGIN').length;

    el.innerHTML = `
      <div class="page-head"><div><p class="eyebrow"><i class="fa-solid fa-lock"></i> Réservé au Super Administrateur · journal infalsifiable</p><h1>Audit</h1></div>
        <div class="page-actions"><span id="drp"></span>
          <button class="btn btn-ghost" id="csv"><i class="fa-solid fa-file-export"></i> Exporter</button>
          <button class="btn btn-ghost" id="print"><i class="fa-solid fa-print"></i> Imprimer</button></div></div>
      <div class="grid grid-4 kpi-grid" style="margin-bottom:1.25rem">
        ${kpi('Actions enregistrées', num(logs.length), 'fa-list-check', 'primary', 'sur la période')}
        ${kpi('Utilisateurs actifs', num(actors.filter(([id]) => id !== 'systeme').length), 'fa-users', 'info', `${logs.filter(a => a.operation === 'LOGIN').length} connexion(s)`)}
        ${kpi('Opérations financières', num(finOps), 'fa-sack-dollar', 'success', 'encaissements, décaissements…')}
        ${kpi('Suppressions', num(logs.filter(a => a.operation === 'DELETE').length), 'fa-trash-can', 'danger', 'à surveiller')}
      </div>
      <div class="card solid">
        <div class="filters mb-2">
          <div class="search"><i class="fa-solid fa-magnifying-glass"></i><input class="input" id="q" type="search" placeholder="Rechercher : nom, montant, reçu, motif…" value="${esc(state.q)}" aria-label="Rechercher"></div>
          <select class="select" id="f-actor" aria-label="Utilisateur"><option value="">Tous les utilisateurs</option>${actors.map(([id, n]) => `<option value="${esc(id)}" ${state.actor === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
          <select class="select" id="f-site" aria-label="Site"><option value="">Tous les sites</option>${sites.map(s => `<option value="${s.id}" ${state.site === s.id ? 'selected' : ''}>${esc(s.nom)}</option>`).join('')}</select>
          <select class="select" id="f-cat" aria-label="Domaine"><option value="">Tous les domaines</option>${Object.entries(CATS).map(([k, c]) => `<option value="${k}" ${state.cat === k ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
          <select class="select" id="f-op" aria-label="Opération"><option value="">Toutes les opérations</option>${Object.entries(OPS).map(([k, o]) => `<option value="${k}" ${state.op === k ? 'selected' : ''}>${o[0]}</option>`).join('')}</select>
        </div>
        ${rows.length ? Object.entries(byDay).map(([day, list]) => `
          <div class="audit-day"><div class="audit-day-head">${cap(DAYS[parseDate(day).getDay()])} ${fdate(day, { day: 'numeric', month: 'long', year: 'numeric' })} <span class="tag">${list.length}</span></div>
          ${list.map(({ a, r }, i) => { const c = CATS[catOf(a.table_name)], o = OPS[a.operation]; const ch = changes(a);
            return `<details class="audit-item"><summary>
              <span class="kpi-icon tone-${o[2]}" title="${o[0]}"><i class="fa-solid ${a.table_name === 'auth' ? 'fa-right-to-bracket' : c.icon}"></i></span>
              <span class="grow"><span class="audit-text">${esc(sentence(a, r))}</span>
                <span class="audit-meta"><b>${new Date(a.created_at).toLocaleTimeString('fr-FR')}</b> · ${badgeLite(o[0], o[2])} ${badgeLite(c.label, c.tone)}${a.site_id ? ` · <i class="fa-solid fa-location-dot"></i> ${esc(siteName(a.site_id))}` : ''}${a.user_agent ? ` · <i class="fa-solid fa-display"></i> ${esc(device(a.user_agent))}` : ''}${a.ip ? ` · IP ${esc(a.ip)}` : ''}</span></span>
              <i class="fa-solid fa-chevron-down muted audit-chev"></i></summary>
              <div class="audit-detail">
                ${ch.length ? `<table class="table"><thead><tr><th>Élément</th><th>Avant</th><th>Après</th></tr></thead><tbody>${ch.map(([l, b, c2]) => `<tr><td>${esc(cap(l))}</td><td class="c-danger">${esc(b)}</td><td class="c-success">${esc(c2)}</td></tr>`).join('')}</tbody></table>` : ''}
                ${a._count > 1 ? `<p class="small muted">${a._count} actions regroupées (${new Date(a._items[a._items.length - 1].created_at).toLocaleTimeString('fr-FR')} → ${new Date(a._items[0].created_at).toLocaleTimeString('fr-FR')}).</p>` : ''}
                <p class="tiny muted">Réf. journal n° ${esc(String(a.id))} · table ${esc(a.table_name)} · enregistrement ${esc(a.row_id || '—')}${a.user_agent ? ` · ${esc(a.user_agent)}` : ''}</p>
              </div></details>`; }).join('')}</div>`).join('')
        : empty('Aucune activité pour ces critères', 'fa-user-shield')}
      </div>`;

    dateRangePicker(el.querySelector('#drp'), state.range, async r => { state.range = r; await load(); draw(); });
    el.querySelector('#q').addEventListener('input', e => { state.q = e.target.value; draw(); const i = el.querySelector('#q'); i.focus(); i.setSelectionRange(state.q.length, state.q.length); });
    [['#f-actor', 'actor'], ['#f-site', 'site'], ['#f-cat', 'cat'], ['#f-op', 'op']].forEach(([s, k]) => { el.querySelector(s).onchange = e => { state[k] = e.target.value; draw(); }; });
    el.querySelector('#csv').onclick = () => downloadCSV(`audit-${state.range[0]}_${state.range[1]}.csv`, rows, [
      { label: 'Date et heure', value: x => new Date(x.a.created_at).toLocaleString('fr-FR') }, { label: 'Utilisateur', value: x => x.a.actor_name || 'Système' },
      { label: 'Fonction / rôle', value: x => x.a.actor_fonction || ROLES[x.a.actor_role]?.label || '' }, { label: 'Opération', value: x => OPS[x.a.operation][0] },
      { label: 'Domaine', value: x => CATS[catOf(x.a.table_name)].label }, { label: 'Site', value: x => siteName(x.a.site_id) },
      { label: 'Description', value: x => sentence(x.a, x.r) }, { label: 'Appareil', value: x => device(x.a.user_agent) }, { label: 'IP', value: x => x.a.ip || '' },
    ]);
    el.querySelector('#print').onclick = async () => {
      const settings = await store.settings();
      const body = `<p style="text-align:center;font-weight:700">Du ${fdate(state.range[0], { day: '2-digit', month: 'long', year: 'numeric' })} au ${fdate(state.range[1], { day: '2-digit', month: 'long', year: 'numeric' })} · ${rows.length} entrée(s)</p>
        <table class="doc-grid"><thead><tr><th style="width:26mm">Date</th><th>Activité</th><th style="width:26mm">Appareil</th></tr></thead><tbody>
        ${rows.map(({ a, r }) => `<tr><td class="nowrap">${new Date(a.created_at).toLocaleString('fr-FR')}</td><td>${esc(sentence(a, r))}</td><td>${esc(device(a.user_agent))}</td></tr>`).join('')}</tbody></table>`;
      printHTML(officialPage({ settings, sites, title: 'JOURNAL D\'AUDIT', body }), { title: 'Journal d\'audit' });
    };
  }

  await load();
  draw();
}

const badgeLite = (l, tone) => `<span class="badge tone-${tone} plain" style="padding:.05rem .45rem;font-size:.68rem">${esc(l)}</span>`;
function kpi(label, value, icon, tone, foot) {
  return `<div class="card kpi"><div class="kpi-top"><span class="kpi-label">${esc(label)}</span><span class="kpi-icon tone-${tone}"><i class="fa-solid ${icon}"></i></span></div><div class="kpi-value">${value}</div><div class="kpi-foot">${esc(foot)}</div></div>`;
}
