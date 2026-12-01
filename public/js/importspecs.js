// Import / export par module : boutons « Importer » et « Exporter » ajoutés automatiquement aux pages
import { store } from './data/store.js';
import { can, isSuper, isAdmin, me, ROLES } from './auth.js';
import { normalize, iso, parseDate, byId, fdate } from './utils.js';
import { toast } from './ui.js';
import { importDialog, exportDialog, saveChunks } from './exporter.js';
import { nextMatricule, nextNumber, fullName } from './domain.js';
import { MODES_PAIEMENT, CATEGORIES_DEPENSE, TYPES_ENCAISSEMENT, TYPES_EVALUATION, STATUTS_ETUDIANT } from './data/catalog.js';

/* ------------------------------ Aides de conversion ------------------------------ */
const N = v => normalize(String(v ?? '')).trim();
function finder(list, ...fields) {
  return v => { const n = N(v); if (!n) return null; return list.find(x => fields.some(f => N(x[f]) === n)) || list.find(x => fields.some(f => N(x[f]).includes(n) || (n.length > 3 && n.includes(N(x[f]))))) || null; };
}
const need = (x, what, v) => { if (!x) throw new Error(`${what} introuvable : « ${v} »`); return x; };
const toDate = v => {
  v = String(v ?? '').trim(); if (!v) return null; let m;
  if ((m = v.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = v.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/))) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  if (/^\d{5}$/.test(v)) return iso(new Date(Date.UTC(1899, 11, 30) + Number(v) * 864e5)); // date série Excel
  throw new Error(`Date invalide : « ${v} »`);
};
const toNum = (v, what = 'Montant') => { if (v === '' || v == null) return null; const n = Number(String(v).replace(/[\s  ]|FCFA|XAF/gi, '').replace(',', '.')); if (Number.isNaN(n)) throw new Error(`${what} invalide : « ${v} »`); return n; };
const toTime = v => { const m = String(v || '').match(/(\d{1,2})\s*[h:]\s*(\d{2})?/i); if (!m) throw new Error(`Heure invalide : « ${v} »`); return `${m[1].padStart(2, '0')}:${m[2] || '00'}`; };
const fromDict = (dict, v, what, labelOf = x => x) => { const n = N(v); const e = Object.entries(dict).find(([k, x]) => N(k) === n || N(labelOf(x)) === n || N(labelOf(x)).startsWith(n)); if (!e) throw new Error(`${what} inconnu(e) : « ${v} »`); return e[0]; };
const list = v => String(v || '').split(/[;,/&+]|\set\s/i).map(x => x.trim()).filter(Boolean);
const allowedSite = s => { if (!isSuper() && s.id !== me().site_id) throw new Error(`Site non autorisé : ${s.nom}`); return s; };

async function base() {
  const [sites, secteurs, filieres, sessions] = await store.many('sites', 'secteurs', 'filieres', 'sessions');
  const site = finder(sites, 'nom', 'code', 'id'); const fil = finder(filieres, 'sigle', 'nom', 'id'); const ses = finder(sessions, 'nom', 'id');
  const defSite = () => sites.find(s => s.id === (window.ctechApp?.site || me().site_id)) || null;
  return { sites, secteurs, filieres, sessions, site: v => (v ? allowedSite(need(site(v), 'Site', v)) : need(defSite(), 'Site', '(non précisé)')), fil: v => need(fil(v), 'Filière', v),
    ses: v => (v ? need(ses(v), 'Session', v) : [...sessions].sort((a, b) => (a.statut === 'en_cours' ? -1 : 1) - (b.statut === 'en_cours' ? -1 : 1) || b.date_debut.localeCompare(a.date_debut))[0]) };
}

/** Insère ligne par ligne (règles financières de la base : verrou, seuil, clôture) et rapporte les refus */
async function oneByOne(table, recs, label) {
  let ok = 0; const errs = [];
  for (const r of recs) { try { await store.insert(table, r, label?.(r)); ok++; } catch (e) { errs.push(e.message); } }
  if (errs.length) toast(`${errs.length} ligne(s) refusée(s) : ${[...new Set(errs)].slice(0, 2).join(' · ')}`, 'error', 9000);
  return ok;
}

/* ------------------------------------ Modules ------------------------------------ */
export const SPECS = {
  inscriptions: {
    title: 'Inscriptions (étudiants)', table: 'students', perm: () => can('inscriptions', 'c'),
    columns: [{ key: 'matricule', label: 'Matricule' }, { key: 'nom', label: 'Nom', required: true }, { key: 'prenom', label: 'Prénom', required: true, aliases: ['Prénom(s)', 'Prenoms'] },
      { key: 'sexe', label: 'Sexe' }, { key: 'date_naissance', label: 'Date de naissance' }, { key: 'lieu_naissance', label: 'Lieu de naissance' }, { key: 'nationalite', label: 'Nationalité' },
      { key: 'telephone', label: 'Téléphone', required: true }, { key: 'telephone2', label: 'Téléphone 2' }, { key: 'telephone3', label: 'Téléphone 3' }, { key: 'email', label: 'Email' },
      { key: 'adresse', label: 'Adresse' }, { key: 'quartier', label: 'Quartier' }, { key: 'arrondissement', label: 'Arrondissement', aliases: ['Arr', 'Arr. N°'] },
      { key: 'niveau_etude', label: 'Niveau d\'étude', aliases: ['Niveau d\'études', 'Niveau'] }, { key: 'dernier_diplome', label: 'Dernier diplôme obtenu', aliases: ['Dernier diplôme'] },
      { key: 'site', label: 'Site' }, { key: 'filiere', label: 'Filière', required: true, aliases: ['Formation', 'Motif d\'inscription'] }, { key: 'session', label: 'Session' },
      { key: 'duree', label: 'Durée (mois)', aliases: ['Durée'] }, { key: 'date_inscription', label: 'Date d\'inscription', aliases: ['Date inscription'] }, { key: 'statut', label: 'Statut' },
      { key: 'tuteur_nom', label: 'Tuteur', aliases: ['Nom du tuteur'] }, { key: 'tuteur_profession', label: 'Profession du tuteur' }, { key: 'tuteur_telephone', label: 'Tél. tuteur', aliases: ['Téléphone du tuteur'] }],
    sample: [{ nom: 'MABIALA', prenom: 'Grâce', sexe: 'F', date_naissance: '2004-05-12', lieu_naissance: 'Brazzaville', nationalite: 'Congolaise', telephone: '+242 06 000 00 00', quartier: 'Poto-Poto', arrondissement: '3', niveau_etude: 'BAC', dernier_diplome: 'BAC série G2', site: 'Site Poto-Poto', filiere: 'Assistanat de Direction', duree: 6, tuteur_nom: 'MABIALA Jean', tuteur_profession: 'Commerçant', tuteur_telephone: '+242 05 000 00 00' }],
    context: async () => ({ ...(await base()), students: await store.all('students') }),
    build(o, c) {
      const site = c.site(o.site), fil = c.fil(o.filiere), ses = c.ses(o.session);
      if (o.matricule && c.students.some(s => s.matricule === o.matricule.toUpperCase())) throw new Error(`Matricule déjà existant : ${o.matricule}`);
      const sexe = /^f/i.test(o.sexe) ? 'F' : /^m|^h/i.test(o.sexe) ? 'M' : 'F';
      const statut = o.statut ? fromDict(STATUTS_ETUDIANT, o.statut, 'Statut', x => x.label) : 'actif';
      return { matricule: o.matricule ? o.matricule.toUpperCase() : null, nom: o.nom.toUpperCase(), prenom: o.prenom, sexe, date_naissance: toDate(o.date_naissance), lieu_naissance: o.lieu_naissance || null,
        nationalite: o.nationalite || 'Congolaise', telephone: o.telephone, telephone2: o.telephone2 || null, telephone3: o.telephone3 || null, email: o.email || null, adresse: o.adresse || null,
        quartier: o.quartier || null, arrondissement: o.arrondissement || null, niveau_etude: o.niveau_etude || null, dernier_diplome: o.dernier_diplome || null,
        site_id: site.id, filiere_id: fil.id, session_id: ses?.id || null, duree_mois: toNum(o.duree, 'Durée') || fil.duree_mois || 6, date_inscription: toDate(o.date_inscription) || iso(), statut,
        tuteur_nom: o.tuteur_nom || null, tuteur_profession: o.tuteur_profession || null, tuteur_telephone: o.tuteur_telephone || null, dossier: {} };
    },
    async save(recs) {
      const [students, sites] = await Promise.all([store.all('students', { force: true }), store.all('sites')]); const S = byId(sites); const all = [...students];
      for (const r of recs) { if (!r.matricule) r.matricule = nextMatricule(S[r.site_id], all, parseDate(r.date_inscription)); all.push(r); }
      return saveChunks('students', recs);
    },
  },
  formateurs: {
    title: 'Formateurs', table: 'formateurs', perm: () => can('formateurs', 'c'),
    columns: [{ key: 'civilite', label: 'Civilité' }, { key: 'nom', label: 'Nom', required: true }, { key: 'prenom', label: 'Prénom' }, { key: 'telephone', label: 'Téléphone' }, { key: 'email', label: 'Email' },
      { key: 'adresse', label: 'Adresse' }, { key: 'specialites', label: 'Spécialités', aliases: ['Spécialité'] }, { key: 'sites', label: 'Sites', aliases: ['Sites d\'intervention', 'Site'] },
      { key: 'taux', label: 'Taux séance', aliases: ['Taux de la séance', 'Taux'] }, { key: 'mode', label: 'Mode de paiement', aliases: ['Mode'] }],
    sample: [{ civilite: 'M.', nom: 'KOUBA', prenom: 'Arsène', telephone: '+242 06 000 00 00', specialites: 'Bureautique, Secrétariat', sites: 'Site Poto-Poto', taux: 5000, mode: 'Espèces' }],
    context: base,
    build(o, c) {
      const sites = o.sites ? list(o.sites).map(v => c.site(v).id) : [c.site('').id];
      return { civilite: o.civilite || null, nom: o.nom.toUpperCase(), prenom: o.prenom || null, telephone: o.telephone || null, email: o.email || null, adresse: o.adresse || null, specialites: o.specialites || null,
        site_ids: sites, taux_seance: toNum(o.taux, 'Taux'), mode_paiement: o.mode ? fromDict(MODES_PAIEMENT, o.mode, 'Mode', x => x.label) : 'especes', actif: true };
    },
    save: recs => saveChunks('formateurs', recs),
  },
  filieres: {
    title: 'Secteurs et filières', table: 'filieres', perm: () => isSuper(),
    columns: [{ key: 'secteur', label: 'Secteur', required: true }, { key: 'nom', label: 'Filière', required: true, aliases: ['Nom'] }, { key: 'sigle', label: 'Sigle' },
      { key: 'duree', label: 'Durée (mois)', aliases: ['Durée'] }, { key: 'ins', label: 'Frais d\'inscription' }, { key: 'men', label: 'Mensualité' }],
    sample: [{ secteur: 'Secteur Tertiaire', nom: 'Gestion des ressources humaines', sigle: 'GRH', duree: 6, ins: 10000, men: 20000 }],
    context: base,
    build(o, c) {
      const sec = need(finder(c.secteurs, 'nom', 'id')(o.secteur), 'Secteur', o.secteur);
      if (c.filieres.some(f => N(f.nom) === N(o.nom))) throw new Error(`Filière déjà existante : ${o.nom}`);
      return { secteur_id: sec.id, nom: o.nom, sigle: o.sigle || null, duree_mois: toNum(o.duree, 'Durée') || 6, frais_inscription: toNum(o.ins, 'Frais d\'inscription'), mensualite: toNum(o.men, 'Mensualité'), actif: true };
    },
    save: recs => saveChunks('filieres', recs),
    exportData: async () => { const { filieres, secteurs } = await base(); const S = byId(secteurs);
      return { filename: `filieres-${iso()}.xlsx`, rows: [...filieres].sort((a, b) => (S[a.secteur_id]?.ordre || 0) - (S[b.secteur_id]?.ordre || 0) || a.nom.localeCompare(b.nom)), columns: [
        { label: 'Secteur', value: f => S[f.secteur_id]?.nom }, { label: 'Filière', value: 'nom' }, { label: 'Sigle', value: 'sigle' }, { label: 'Durée (mois)', value: 'duree_mois' },
        { label: 'Frais d\'inscription', value: f => f.frais_inscription ?? S[f.secteur_id]?.frais_inscription }, { label: 'Mensualité', value: f => f.mensualite ?? S[f.secteur_id]?.mensualite }, { label: 'Active', value: f => (f.actif === false ? 'non' : 'oui') }] }; },
  },
  cours: {
    title: 'Cours', table: 'cours', perm: () => can('cours', 'c'),
    columns: [{ key: 'intitule', label: 'Intitulé', required: true, aliases: ['Cours', 'Module'] }, { key: 'code', label: 'Code' }, { key: 'filieres', label: 'Filières', required: true, aliases: ['Filière'] },
      { key: 'volume', label: 'Volume horaire', aliases: ['Volume (h)', 'Volume prévu'] }, { key: 'formateur', label: 'Formateur' }, { key: 'description', label: 'Description' }],
    sample: [{ intitule: 'Bureautique — Word', code: 'BUR-01', filieres: 'AD, SEC', volume: 40, formateur: 'KOUBA' }],
    context: async () => ({ ...(await base()), formateurs: await store.all('formateurs') }),
    build(o, c) {
      const fm = o.formateur ? need(finder(c.formateurs, 'nom', 'id')(o.formateur.replace(/^(M\.|Mme|Mlle|Dr)\s*/i, '').split(' ')[0]), 'Formateur', o.formateur) : null;
      return { intitule: o.intitule, code: o.code || null, filiere_ids: list(o.filieres).map(v => c.fil(v).id), volume_horaire: toNum(o.volume, 'Volume'), formateur_id: fm?.id || null, description: o.description || null, actif: true };
    },
    save: recs => saveChunks('cours', recs),
  },
  emploi_temps: {
    title: 'Emploi du temps', table: 'schedules', perm: () => can('emploi_temps', 'c'),
    columns: [{ key: 'date', label: 'Date', required: true }, { key: 'debut', label: 'Heure de début', required: true, aliases: ['Début'] }, { key: 'fin', label: 'Heure de fin', required: true, aliases: ['Fin'] },
      { key: 'module', label: 'Cours', required: true, aliases: ['Module', 'Matière'] }, { key: 'filieres', label: 'Filières', required: true, aliases: ['Filière'] },
      { key: 'formateur', label: 'Formateur' }, { key: 'salle', label: 'Salle' }, { key: 'site', label: 'Site' }, { key: 'session', label: 'Session' }],
    sample: [{ date: iso(), debut: '08:00', fin: '10:00', module: 'Bureautique — Word', filieres: 'AD', formateur: 'M. KOUBA', salle: 'Salle 1', site: 'Site Poto-Poto' }],
    context: async () => ({ ...(await base()), cours: await store.all('cours'), formateurs: await store.all('formateurs') }),
    build(o, c) {
      const fil = list(o.filieres).map(v => c.fil(v).id); const site = c.site(o.site); const ses = c.ses(o.session);
      const co = finder(c.cours, 'intitule', 'code')(o.module); const fm = o.formateur ? finder(c.formateurs, 'nom')(o.formateur.replace(/^(M\.|Mme|Mlle|Dr)\s*/i, '').split(' ')[0]) : null;
      const d = toDate(o.date); const a = toTime(o.debut), b = toTime(o.fin); if (b <= a) throw new Error('L\'heure de fin doit suivre l\'heure de début');
      return { date: d, jour: parseDate(d).getDay(), heure_debut: a, heure_fin: b, module: co?.intitule || o.module, cours_id: co?.id || null, filiere_id: fil[0], filiere_ids: fil,
        formateur: o.formateur || null, formateur_id: fm?.id || null, salle: o.salle || null, site_id: site.id, session_id: ses?.id || null };
    },
    save: recs => saveChunks('schedules', recs),
    exportData: async app => { const [s, { filieres }] = await Promise.all([store.all('schedules'), base()]); const F = byId(filieres);
      return { filename: `emploi-du-temps-${iso()}.xlsx`, rows: app.bySite(s).sort((a, b) => (a.date + a.heure_debut).localeCompare(b.date + b.heure_debut)), columns: [
        { label: 'Date', value: x => x.date }, { label: 'Heure de début', value: 'heure_debut' }, { label: 'Heure de fin', value: 'heure_fin' }, { label: 'Cours', value: 'module' },
        { label: 'Filières', value: x => (x.filiere_ids?.length ? x.filiere_ids : [x.filiere_id]).map(id => F[id]?.sigle || F[id]?.nom).join(', ') }, { label: 'Formateur', value: 'formateur' }, { label: 'Salle', value: 'salle' }, { label: 'Site', value: x => app.siteName(x.site_id) }] }; },
  },
  evaluations: {
    title: 'Devoirs, examens et exposés', table: 'evaluations', perm: () => can('evaluations', 'c'),
    columns: [{ key: 'type', label: 'Type', required: true }, { key: 'titre', label: 'Titre', required: true }, { key: 'module', label: 'Module', required: true, aliases: ['Cours'] },
      { key: 'date', label: 'Date', required: true }, { key: 'filiere', label: 'Filière', required: true }, { key: 'site', label: 'Site' }, { key: 'session', label: 'Session' },
      { key: 'coef', label: 'Coefficient', aliases: ['Coef.'] }, { key: 'bareme', label: 'Barème' }],
    sample: [{ type: 'Devoir', titre: 'Devoir n°1', module: 'Bureautique', date: iso(), filiere: 'AD', site: 'Site Poto-Poto', coef: 1, bareme: 20 }],
    context: base,
    build(o, c) {
      const type = fromDict(TYPES_EVALUATION, o.type, 'Type', x => x.label);
      return { type, titre: o.titre, module: o.module, date: toDate(o.date), filiere_id: c.fil(o.filiere).id, site_id: c.site(o.site).id, session_id: c.ses(o.session)?.id || null,
        coefficient: toNum(o.coef, 'Coefficient') || { devoir: 1, expose: 1, mi_parcours: 2, fin_session: 3 }[type] || 1, bareme: toNum(o.bareme, 'Barème') || 20, statut: 'planifiee' };
    },
    save: recs => saveChunks('evaluations', recs),
  },
  budgets: {
    title: 'Budgets', table: 'budgets', perm: () => isSuper() || isAdmin(),
    columns: [{ key: 'site', label: 'Site' }, { key: 'mois', label: 'Mois', required: true, aliases: ['Mois (AAAA-MM)'] }, { key: 'categorie', label: 'Catégorie', required: true }, { key: 'montant', label: 'Budget', required: true, aliases: ['Montant'] }],
    sample: [{ site: 'Site Poto-Poto', mois: iso().slice(0, 7), categorie: 'Fournitures & consommables', montant: 150000 }],
    context: async () => ({ ...(await base()), budgets: await store.all('budgets', { force: true }) }),
    build(o, c) {
      const mois = String(o.mois).match(/^(\d{4})-(\d{1,2})/) ? String(o.mois).replace(/^(\d{4})-(\d{1,2}).*/, (m, y, mm) => `${y}-${mm.padStart(2, '0')}`) : (toDate(o.mois) || '').slice(0, 7);
      if (!/^\d{4}-\d{2}$/.test(mois)) throw new Error(`Mois invalide : « ${o.mois} » (format AAAA-MM)`);
      const r = { site_id: c.site(o.site).id, mois, categorie: fromDict(CATEGORIES_DEPENSE, o.categorie, 'Catégorie', x => x.label), montant: toNum(o.montant) };
      r._id = c.budgets.find(b => b.site_id === r.site_id && b.mois === r.mois && b.categorie === r.categorie)?.id; return r;
    },
    async save(recs) { let n = 0; for (const { _id, ...r } of recs) { if (_id) await store.update('budgets', _id, { montant: r.montant }); else await store.insert('budgets', r); n++; } return n; },
  },
  encaissements: {
    title: 'Encaissements', table: 'payments', perm: () => can('encaissements', 'c'),
    columns: [{ key: 'date', label: 'Date', required: true }, { key: 'matricule', label: 'Matricule' }, { key: 'payeur', label: 'Payeur', aliases: ['Étudiant', 'Nom'] },
      { key: 'type', label: 'Type', required: true, aliases: ['Objet', 'Type de recette'] }, { key: 'mois', label: 'Mois n°' }, { key: 'montant', label: 'Montant', required: true },
      { key: 'mode', label: 'Mode', aliases: ['Mode de paiement'] }, { key: 'reference', label: 'Référence' }, { key: 'site', label: 'Site' }],
    sample: [{ date: iso(), matricule: 'CT-BZV-PTP-26-0001', type: 'Mensualité', mois: 1, montant: 20000, mode: 'Espèces' }],
    context: async () => ({ ...(await base()), students: await store.all('students') }),
    build(o, c) {
      const st = o.matricule ? need(c.students.find(s => s.matricule === o.matricule.trim().toUpperCase()), 'Étudiant (matricule)', o.matricule) : null;
      if (!st && !o.payeur) throw new Error('Matricule ou payeur requis');
      const type = fromDict(TYPES_ENCAISSEMENT, o.type, 'Type');
      return { date_paiement: toDate(o.date), student_id: st?.id || null, payeur: st ? null : o.payeur, libelle: st ? null : (o.payeur || null), type, mois_index: type === 'mensualite' ? toNum(o.mois, 'Mois') : null,
        montant: toNum(o.montant), mode: o.mode ? fromDict(MODES_PAIEMENT, o.mode, 'Mode', x => x.label) : 'especes', reference: o.reference || null, site_id: st ? st.site_id : c.site(o.site).id, encaisse_par: me().nom_complet };
    },
    async save(recs) { const all = [...await store.all('payments', { force: true })]; for (const r of recs) { r.recu_no = nextNumber(all, 'recu_no', 'R'); all.push(r); } return oneByOne('payments', recs, r => `Reçu ${r.recu_no} (import)`); },
  },
  decaissements: {
    title: 'Décaissements', table: 'expenses', perm: () => can('decaissements', 'c'),
    columns: [{ key: 'date', label: 'Date', required: true }, { key: 'libelle', label: 'Libellé', required: true }, { key: 'categorie', label: 'Catégorie', required: true },
      { key: 'montant', label: 'Montant', required: true }, { key: 'mode', label: 'Mode' }, { key: 'beneficiaire', label: 'Bénéficiaire' }, { key: 'justificatif', label: 'Justificatif', aliases: ['Référence'] }, { key: 'site', label: 'Site' }],
    sample: [{ date: iso(), libelle: 'Achat de rames de papier', categorie: 'Fournitures & consommables', montant: 15000, mode: 'Espèces', beneficiaire: 'Librairie', site: 'Site Poto-Poto' }],
    context: base,
    build(o, c) {
      const cat = fromDict(CATEGORIES_DEPENSE, o.categorie, 'Catégorie', x => x.label); if (cat === 'remboursement') throw new Error('Les remboursements se font depuis les encaissements');
      return { date_depense: toDate(o.date), libelle: o.libelle, categorie: cat, montant: toNum(o.montant), mode: o.mode ? fromDict(MODES_PAIEMENT, o.mode, 'Mode', x => x.label) : 'especes',
        beneficiaire: o.beneficiaire || null, justificatif: o.justificatif || null, site_id: c.site(o.site).id, saisi_par: me().nom_complet };
    },
    async save(recs) { const all = [...await store.all('expenses', { force: true })]; for (const r of recs) { r.piece_no = nextNumber(all, 'piece_no', 'D'); all.push(r); } return oneByOne('expenses', recs, r => `Décaissement ${r.piece_no} (import)`); },
  },
  utilisateurs: {
    title: 'Utilisateurs', table: 'profiles', perm: () => can('utilisateurs', 'c'),
    columns: [{ key: 'nom_complet', label: 'Nom complet', required: true, aliases: ['Nom'] }, { key: 'email', label: 'Email', required: true }, { key: 'role', label: 'Rôle' },
      { key: 'site', label: 'Site' }, { key: 'fonction', label: 'Fonction' }, { key: 'telephone', label: 'Téléphone' }, { key: 'password', label: 'Mot de passe' }],
    sample: [{ nom_complet: 'Perside MPANDOU', email: 'perside@exemple.com', role: 'Standard', site: 'Site Poto-Poto', fonction: 'Caissière', telephone: '+242 06 000 00 00', password: '' }],
    context: async () => ({ ...(await base()), profiles: await store.all('profiles') }),
    build(o, c) {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(o.email)) throw new Error(`Email invalide : ${o.email}`);
      if (c.profiles.some(p => N(p.email) === N(o.email))) throw new Error(`Compte déjà existant : ${o.email}`);
      const role = o.role ? fromDict(ROLES, o.role, 'Rôle', x => x.label) : 'standard';
      if (!isSuper() && role !== 'standard') throw new Error('Seul le Super Administrateur peut créer ce rôle');
      if (o.password && o.password.length < 8) throw new Error('Mot de passe trop court (8 caractères minimum)');
      const [prenom, ...rest] = o.nom_complet.trim().split(/\s+/);
      return { nom_complet: o.nom_complet.trim(), prenom, nom: rest.join(' ') || null, email: o.email.trim().toLowerCase(), role, site_id: role === 'super_admin' ? null : c.site(o.site).id,
        fonction: o.fonction || null, telephone: o.telephone || null, actif: true, permissions: {}, password: o.password || `Ctech-${Math.random().toString(36).slice(2, 8)}${Math.floor(Math.random() * 90 + 10)}` };
    },
    async save(recs) {
      let n = 0; const created = [], errs = [];
      for (const r of recs) { try { await store.createUser(r); n++; created.push(r); } catch (e) { errs.push(`${r.email} : ${e.message}`); } }
      if (errs.length) toast(`${errs.length} compte(s) refusé(s) : ${errs.slice(0, 2).join(' · ')}`, 'error', 9000);
      if (created.length) (await import('./exporter.js')).exportDialog(`utilisateurs-identifiants-${iso()}.pdf`, created, [{ label: 'Nom complet', value: 'nom_complet' }, { label: 'Email (identifiant)', value: 'email' }, { label: 'Mot de passe provisoire', value: 'password' }, { label: 'Rôle', value: r => ROLES[r.role]?.label }], { title: 'Identifiants des comptes importés — à remettre en main propre' });
      return n;
    },
    exportData: async app => { const p = await store.all('profiles');
      return { filename: `utilisateurs-${iso()}.xlsx`, rows: p, columns: [{ label: 'Nom complet', value: 'nom_complet' }, { label: 'Nom d\'utilisateur', value: 'username' }, { label: 'Email', value: 'email' }, { label: 'Rôle', value: x => ROLES[x.role]?.label },
        { label: 'Site', value: x => (x.site_id ? app.siteName(x.site_id) : 'Tous les sites') }, { label: 'Fonction', value: 'fonction' }, { label: 'Téléphone', value: 'telephone' }, { label: 'Actif', value: x => (x.actif === false ? 'non' : 'oui') },
        { label: 'Autorisations', value: x => Object.entries(x.permissions || {}).filter(([, a]) => a).map(([m, a]) => `${m}:${a}`).join(' ') }, { label: 'Créé le', value: x => fdate(x.created_at) }] }; },
  },
  emargement: {
    exportData: async app => { const [e, fm, { filieres }] = await Promise.all([store.all('emargements'), store.all('formateurs'), base()]); const F = byId(filieres), FM = byId(fm);
      return { filename: `suivi-des-cours-${iso()}.xlsx`, rows: app.bySite(e).sort((a, b) => (b.date + b.heure_debut).localeCompare(a.date + a.heure_debut)), columns: [
        { label: 'Date', value: 'date' }, { label: 'Début', value: 'heure_debut' }, { label: 'Fin', value: 'heure_fin' }, { label: 'Cours', value: 'module' }, { label: 'Filières', value: x => (x.filiere_ids || []).map(id => F[id]?.sigle || F[id]?.nom).join(', ') },
        { label: 'Formateur', value: x => (FM[x.formateur_id] ? `${FM[x.formateur_id].civilite || ''} ${FM[x.formateur_id].nom}`.trim() : x.formateur) }, { label: 'Chapitre', value: 'chapitre' }, { label: 'Points abordés', value: 'points_abordes' },
        { label: 'Présents', value: 'nb_presents' }, { label: 'Observation', value: 'observation' }, { label: 'Site', value: x => app.siteName(x.site_id) }] }; },
  },
  rapports: {
    exportData: async app => { const r = await store.all('rapports');
      return { filename: `rapports-${iso()}.xlsx`, rows: app.bySite(r).sort((a, b) => (b.date_debut || '').localeCompare(a.date_debut || '')), columns: [
        { label: 'Numéro', value: 'numero' }, { label: 'Titre', value: 'titre' }, { label: 'Du', value: 'date_debut' }, { label: 'Au', value: 'date_fin' }, { label: 'Site', value: x => (x.site_id ? app.siteName(x.site_id) : 'Tous les sites') },
        { label: 'Encaissements', value: x => x.donnees?.encaissements ?? x.donnees?.total_encaissements ?? '' }, { label: 'Décaissements', value: x => x.donnees?.decaissements ?? x.donnees?.total_decaissements ?? '' },
        { label: 'Solde de clôture', value: x => x.donnees?.solde_cloture ?? '' }, { label: 'Écart de caisse', value: 'ecart' }, { label: 'Statut', value: 'statut' }, { label: 'Rédigé par', value: 'redige_par' }] }; },
  },
};

/** Ajoute les boutons Importer / Exporter dans l'en-tête d'une page (et les maintient si la page se redessine) */
export function attachIO(key, page, app) {
  const spec = SPECS[key]; if (!spec) return;
  const ensure = () => {
    const bar = page.querySelector('.page-head .page-actions'); if (!bar) return;
    if (spec.build && spec.perm?.() && !bar.querySelector('[data-io=import]')) {
      const b = document.createElement('button'); b.className = 'btn btn-ghost'; b.dataset.io = 'import'; b.innerHTML = '<i class="fa-solid fa-file-import"></i> Importer';
      b.onclick = () => importDialog({ ...spec, onDone: () => { store.invalidate(spec.table); app.refresh(); } }); bar.prepend(b);
    }
    if (spec.exportData && !bar.querySelector('[data-io=export]')) {
      const b = document.createElement('button'); b.className = 'btn btn-ghost'; b.dataset.io = 'export'; b.innerHTML = '<i class="fa-solid fa-file-export"></i> Exporter';
      b.onclick = async () => { try { const d = await spec.exportData(app); exportDialog(d.filename, d.rows, d.columns); } catch (e) { toast(e.message, 'error'); } }; bar.prepend(b);
    }
  };
  ensure();
  const obs = new MutationObserver(() => { if (!page.isConnected) return obs.disconnect(); ensure(); });
  obs.observe(page, { childList: true, subtree: true });
}
