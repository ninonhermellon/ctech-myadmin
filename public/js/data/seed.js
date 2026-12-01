// Génère un jeu de données de démonstration réaliste (mode démo hors Supabase)
import { SITES, SECTEURS, FILIERES, INSTITUT } from './catalog.js';
import { iso, addMonths, monthsBetween } from '../utils.js';
import { MENTIONS } from './catalog.js';
import { DEFAULT_STANDARD_PERMS } from '../auth.js';

function rng(seed = 42) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
}

const PRENOMS_F = ['Grâce', 'Merveille', 'Divine', 'Exaucée', 'Prisca', 'Christelle', 'Ornella', 'Bénie', 'Rachelle', 'Dorcas', 'Emmanuella', 'Naomie', 'Sarah', 'Ruth', 'Plamedi', 'Daniela', 'Gloria', 'Josiane', 'Laetitia', 'Chancelvie', 'Nadège', 'Princesse', 'Fortunée', 'Rebecca', 'Sandrine', 'Michaëlla', 'Huguette', 'Belvie'];
const PRENOMS_H = ['Gloire', 'Destin', 'Jordy', 'Chancel', 'Fortuné', 'Hervé', 'Arnaud', 'Précieux', 'Josué', 'Stevie', 'Bienvenu', 'Gédéon', 'Christ', 'Dieuveil', 'Aymar', 'Ulrich', 'Brel', 'Rodrigue', 'Ghislain', 'Junior', 'Exaucé', 'Freddy'];
const NOMS = ['Mabiala', 'Nkounkou', 'Moukala', 'Bouanga', 'Malonga', 'Massamba', 'Ngoma', 'Loubaki', 'Mpika', 'Samba', 'Kimbembe', 'Bakala', 'Mbemba', 'Okemba', 'Ibara', 'Ondongo', 'Itoua', 'Obambi', 'Mavoungou', 'Tchicaya', 'Poaty', 'Makosso', 'Bilongo', 'Mampouya', 'Kiminou', 'Moussounda', 'Nzaba', 'Goma', 'Batantou', 'Kouka', 'Elenga', 'Ngakosso', 'Mouanda', 'Louzolo', 'Boukaka', 'Diatsouika'];
const QUARTIERS = { Brazzaville: ['Poto-Poto', 'Moungali', 'Ouenzé', 'Talangaï', 'Bacongo', 'Makélékélé', 'Mfilou', 'Plateau des 15 ans', 'OCH'], 'Pointe-Noire': ['Tié-Tié', 'Loandjili', 'Mvou-Mvou', 'Lumumba', 'Mongo-Mpoukou', 'Ngoyo', 'Tchimbamba', 'Centre-ville'] };
const MODULES_FIL = {
  'sec-tertiaire': ['Communication professionnelle', 'Bureautique (Word/Excel)', 'Droit du travail', 'Comptabilité générale', 'Techniques de vente', 'Gestion administrative'],
  'sec-informatique': ['Réseaux TCP/IP', 'Windows Server', 'Linux', 'SQL & bases de données', 'Sécurité informatique', 'Maintenance matérielle'],
  'sec-numerique': ['Photoshop', 'Illustrator', 'HTML/CSS', 'JavaScript', 'Premiere Pro', 'Prise de vue'],
  'sec-genie-civil': ['AutoCAD', 'Dessin technique', 'Topométrie', 'Résistance des matériaux', 'Mécanique des sols', 'Béton armé'],
};
const FORMATEURS = ['M. Okemba', 'Mme Bouanga', 'M. Ibara', 'Mme Malonga', 'M. Mpika', 'Mme Tchicaya', 'M. Ngoma', 'Mme Itoua', 'M. Poaty', 'Mme Elenga', 'M. Makosso', 'Mme Kouka'];

function firstMonday(d) {
  d = new Date(d.getFullYear(), d.getMonth(), 1);
  while (d.getDay() !== 1) d.setDate(d.getDate() + 1);
  return d;
}

export function buildSeed() {
  const r = rng(2026);
  const pick = a => a[Math.floor(r() * a.length)];
  const between = (a, b) => Math.floor(a + r() * (b - a + 1));
  const today = new Date();
  const now = new Date().toISOString();
  const db = {};

  db.settings = [{ id: 'institut', ...INSTITUT, theme_couleur: '#1e4fa1', annonce_tv: 'Inscriptions ouvertes — Nouvelle session ! Formations de 6 et 10 mois. Contactez-nous : +242 06 497 03 01', updated_at: now }];
  db.sites = SITES.map(s => ({ ...s, created_at: now }));
  db.secteurs = SECTEURS.map(s => ({ ...s, created_at: now }));
  db.filieres = FILIERES.map(f => ({ ...f, frais_inscription: null, mensualite: null, created_at: now }));

  // Sessions : passée (terminée), en cours, récente
  const s1 = firstMonday(addMonths(today, -13));
  const s2 = firstMonday(addMonths(today, -7));
  const s3 = firstMonday(addMonths(today, -2));
  const s4 = firstMonday(addMonths(today, 1));
  const label = d => d.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase());
  db.sessions = [s1, s2, s3, s4].map((d, i) => ({
    id: `ses-${i + 1}`, nom: `Session ${label(d)}`, date_debut: iso(d), date_fin: iso(addMonths(d, 10)),
    statut: i === 0 ? 'cloturee' : i === 3 ? 'planifiee' : 'en_cours', created_at: now,
  }));

  // Utilisateurs de démonstration
  const perm = (site) => ({ ...DEFAULT_STANDARD_PERMS });
  db.profiles = [
    { id: 'u-super', email: 'dg@ctech.cg', password: 'demo1234', nom_complet: 'Directeur Général', telephone: '+242 06 497 03 01', role: 'super_admin', site_id: null, fonction: 'Directeur Général', actif: true },
    { id: 'u-admin-och', email: 'chef.och@ctech.cg', password: 'demo1234', nom_complet: 'Ornella Massamba', telephone: '+242 05 079 57 58', role: 'admin', site_id: 'site-bzv-och', fonction: 'Chef de centre', actif: true },
    { id: 'u-admin-ptp', email: 'chef.potopoto@ctech.cg', password: 'demo1234', nom_complet: 'Hervé Nkounkou', telephone: '+242 06 111 22 33', role: 'admin', site_id: 'site-bzv-ptp', fonction: 'Chef de centre', actif: true },
    { id: 'u-admin-pnr1', email: 'chef.pnr1@ctech.cg', password: 'demo1234', nom_complet: 'Christelle Tchicaya', telephone: '+242 05 557 58 32', role: 'admin', site_id: 'site-pnr-1', fonction: 'Superviseur', actif: true },
    { id: 'u-std-och', email: 'secretariat.och@ctech.cg', password: 'demo1234', nom_complet: 'Divine Loubaki', telephone: '+242 06 222 33 44', role: 'standard', site_id: 'site-bzv-och', fonction: 'Secrétaire', actif: true, permissions: perm() },
    { id: 'u-std-pnr1', email: 'caisse.pnr1@ctech.cg', password: 'demo1234', nom_complet: 'Gloire Makosso', telephone: '+242 05 333 44 55', role: 'standard', site_id: 'site-pnr-1', fonction: 'Caissier', actif: true, permissions: { dashboard: 'r', encaissements: 'rcu', decaissements: 'rc', solde: 'r', inscriptions: 'r' } },
  ].map(p => {
    const extra = {
      'u-super': { prenom: 'Directeur', nom: 'GÉNÉRAL', username: 'dg', adresse: 'Brazzaville', avatar: 'av-16' },
      'u-admin-och': { prenom: 'Ornella', nom: 'MASSAMBA', username: 'ornella.massamba', adresse: 'OCH, Brazzaville', avatar: 'av-8' },
      'u-admin-ptp': { prenom: 'Hervé', nom: 'NKOUNKOU', username: 'herve.nkounkou', adresse: 'Poto-Poto, Brazzaville', avatar: 'av-14' },
      'u-admin-pnr1': { prenom: 'Christelle', nom: 'TCHICAYA', username: 'christelle.tchicaya', adresse: 'Tié-Tié, Pointe-Noire', avatar: 'av-10' },
      'u-std-och': { prenom: 'Divine', nom: 'LOUBAKI', username: 'divine.loubaki', adresse: 'Moungali, Brazzaville', avatar: 'av-2' },
      'u-std-pnr1': { prenom: 'Gloire', nom: 'MAKOSSO', username: 'gloire.makosso', adresse: 'Loandjili, Pointe-Noire', avatar: 'av-5' },
    }[p.id] || {};
    return { ...p, ...extra, created_at: now };
  });

  // Étudiants
  const fees = f => { const s = db.secteurs.find(x => x.id === f.secteur_id); return { ins: s.frais_inscription, men: s.mensualite }; };
  const weights = { 'site-bzv-och': 1.4, 'site-bzv-ptp': 1.1, 'site-pnr-1': 1, 'site-pnr-2': .7, 'site-pnr-3': .5 };
  db.students = []; db.payments = []; db.diplomas = [];
  const counters = {};
  let receipt = 1;
  const pay = (st, type, montant, date, mois_index = null) => {
    db.payments.push({
      id: `pay-${receipt}`, recu_no: `R${String(receipt).padStart(6, '0')}`, student_id: st.id, site_id: st.site_id, type, montant, mois_index,
      mode: pick(['especes', 'especes', 'especes', 'mtn_momo', 'mtn_momo', 'airtel_money']), reference: null,
      date_paiement: iso(date), libelle: null, encaisse_par: 'Caisse', created_at: new Date(date).toISOString(),
    });
    receipt++;
  };

  for (const site of db.sites) {
    for (const ses of db.sessions.slice(0, 3)) {
      const n = Math.round(between(22, 32) * weights[site.id]);
      for (let i = 0; i < n; i++) {
        const fil = pick(db.filieres.filter(f => f.secteur_id === pick(['sec-tertiaire', 'sec-tertiaire', 'sec-tertiaire', 'sec-informatique', 'sec-numerique', 'sec-numerique', 'sec-genie-civil'])));
        const female = r() < .72;
        const start = new Date(ses.date_debut);
        const insDate = new Date(start); insDate.setDate(insDate.getDate() - between(0, 25));
        const yy = String(start.getFullYear()).slice(2);
        counters[site.code] = (counters[site.code] || 0) + 1;
        const ended = monthsBetween(ses.date_debut, today) > fil.duree_mois;
        let statut = 'actif';
        const roll = r();
        if (roll < .05) statut = 'abandon'; else if (roll < .09) statut = 'suspendu';
        if (ended && statut === 'actif') statut = r() < .9 ? 'diplome' : 'actif';
        const st = {
          id: `stu-${site.code}-${counters[site.code]}`,
          matricule: `CT-${site.code}-${yy}-${String(counters[site.code]).padStart(4, '0')}`,
          nom: pick(NOMS).toUpperCase(), prenom: female ? pick(PRENOMS_F) : pick(PRENOMS_H), sexe: female ? 'F' : 'M',
          date_naissance: iso(new Date(today.getFullYear() - between(18, 32), between(0, 11), between(1, 28))),
          lieu_naissance: site.ville, telephone: `+242 0${pick([5, 6])} ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}`,
          email: null, adresse: pick(QUARTIERS[site.ville]) + ', ' + site.ville, niveau_etude: pick(['BEPC', 'BAC', 'BAC', 'BAC+2', 'Licence']),
          tuteur_nom: pick(NOMS).toUpperCase() + ' ' + pick([...PRENOMS_H, ...PRENOMS_F]), tuteur_telephone: `+242 06 ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}`,
          site_id: site.id, filiere_id: fil.id, session_id: ses.id, duree_mois: fil.duree_mois, date_inscription: iso(insDate),
          statut, photo: null, observations: null, created_at: insDate.toISOString(),
        };
        db.students.push(st);

        const f = fees(fil);
        pay(st, 'inscription', f.ins, insDate);
        const due = Math.min(fil.duree_mois, monthsBetween(ses.date_debut, today));
        const reliability = r();
        const stopAt = statut === 'abandon' ? between(1, 3) : 99;
        for (let m = 1; m <= due && m <= stopAt; m++) {
          const late = m >= due - 1;
          if (r() < (late ? .45 + reliability * .5 : .7 + reliability * .3)) {
            const d = addMonths(start, m - 1); d.setDate(between(1, 12));
            if (d <= today) pay(st, 'mensualite', f.men, d, m);
          }
        }
        if (statut === 'diplome') {
          const dd = addMonths(start, fil.duree_mois + 1);
          pay(st, 'diplome', 10000, addMonths(start, fil.duree_mois));
        }
      }
    }
  }

  // Pré-inscriptions du mois pour la prochaine session
  const nextSes = db.sessions[3];
  for (const site of db.sites) {
    for (let i = 0; i < Math.round(between(3, 7) * weights[site.id]); i++) {
      const fil = pick(db.filieres); const female = r() < .7;
      const d = new Date(today.getFullYear(), today.getMonth(), between(1, Math.max(1, today.getDate())));
      counters[site.code] = (counters[site.code] || 0) + 1;
      const st = {
        id: `stu-${site.code}-${counters[site.code]}`, matricule: `CT-${site.code}-${String(d.getFullYear()).slice(2)}-${String(counters[site.code]).padStart(4, '0')}`,
        nom: pick(NOMS).toUpperCase(), prenom: female ? pick(PRENOMS_F) : pick(PRENOMS_H), sexe: female ? 'F' : 'M',
        date_naissance: iso(new Date(today.getFullYear() - between(18, 28), between(0, 11), between(1, 28))), lieu_naissance: site.ville,
        telephone: `+242 0${pick([5, 6])} ${between(100, 999)} ${between(10, 99)} ${between(10, 99)}`, email: null, adresse: pick(QUARTIERS[site.ville]) + ', ' + site.ville,
        niveau_etude: pick(['BAC', 'BAC', 'BAC+2', 'BEPC']), tuteur_nom: null, tuteur_telephone: null,
        site_id: site.id, filiere_id: fil.id, session_id: nextSes.id, duree_mois: fil.duree_mois, date_inscription: iso(d),
        statut: 'preinscrit', photo: null, observations: null, created_at: d.toISOString(),
      };
      db.students.push(st);
      if (r() < .8) pay(st, 'inscription', fees(fil).ins, d);
    }
  }

  // Évaluations (devoirs, exposés, examens) + notes
  db.evaluations = []; db.grades = []; db.schedules = [];
  let ev = 1, gr = 1, sc = 1;
  const groups = {};
  for (const st of db.students) (groups[`${st.site_id}|${st.filiere_id}|${st.session_id}`] ||= []).push(st);
  for (const [key, list] of Object.entries(groups)) {
    const [site_id, filiere_id, session_id] = key.split('|');
    const ses = db.sessions.find(s => s.id === session_id);
    const fil = db.filieres.find(f => f.id === filiere_id);
    const mods = MODULES_FIL[fil.secteur_id];
    const elapsed = monthsBetween(ses.date_debut, today);
    const plan = [
      { type: 'devoir', m: 1, titre: 'Devoir n°1' },
      { type: 'expose', m: 2, titre: 'Exposé de groupe' },
      { type: 'devoir', m: 2, titre: 'Devoir n°2' },
      { type: 'examen_mi', m: Math.ceil(fil.duree_mois / 2), titre: 'Examen de mi-parcours' },
      { type: 'devoir', m: Math.ceil(fil.duree_mois / 2) + 1, titre: 'Devoir n°3' },
      { type: 'examen_fin', m: fil.duree_mois, titre: 'Examen de fin de session' },
    ];
    for (const p of plan) {
      const date = addMonths(new Date(ses.date_debut), p.m - 1); date.setDate(date.getDate() + between(10, 24));
      const done = p.m < elapsed || (p.m === elapsed && date <= today);
      if (p.m > elapsed + 1) continue;
      const e = {
        id: `eva-${ev++}`, site_id, filiere_id, session_id, type: p.type, titre: p.titre, module: pick(mods), date: iso(date),
        coefficient: p.type.startsWith('examen') ? (p.type === 'examen_fin' ? 3 : 2) : 1, bareme: 20,
        statut: done ? 'corrige' : 'planifie', description: null, created_at: now,
      };
      db.evaluations.push(e);
      if (done) for (const st of list) {
        if (st.statut === 'abandon' && r() < .7) continue;
        const base = 8 + r() * 10;
        db.grades.push({ id: `gr-${gr++}`, evaluation_id: e.id, student_id: st.id, site_id, note: Math.min(20, Math.round((base + (r() - .4) * 4) * 4) / 4), appreciation: null, created_at: now });
      }
    }
    // Emploi du temps : uniquement sessions en cours
    if (ses.statut === 'en_cours' && elapsed <= fil.duree_mois) {
      const days = [1, 2, 3, 4, 5, 6].sort(() => r() - .5).slice(0, between(2, 3));
      const morning = r() < .5;
      for (const jour of days) {
        db.schedules.push({
          id: `sch-${sc++}`, site_id, filiere_id, session_id, jour, heure_debut: morning ? '08:00' : '14:00', heure_fin: morning ? '11:00' : '17:00',
          module: pick(mods), formateur: pick(FORMATEURS), salle: `Salle ${between(1, 6)}`, created_at: now,
        });
      }
    }
  }

  // Diplômes délivrés pour les diplômés
  let dn = 1;
  for (const st of db.students.filter(s => s.statut === 'diplome')) {
    const ses = db.sessions.find(s => s.id === st.session_id);
    const notes = db.grades.filter(g => g.student_id === st.id);
    const evs = Object.fromEntries(db.evaluations.map(e => [e.id, e]));
    let tw = 0, tn = 0; notes.forEach(g => { const c = evs[g.evaluation_id].coefficient; tw += c; tn += g.note * c; });
    const moy = tw ? Math.round(tn / tw * 100) / 100 : 12;
    const d = addMonths(new Date(ses.date_debut), st.duree_mois + 1);
    db.diplomas.push({
      id: `dip-${dn}`, numero: `CTECH/${d.getFullYear()}/${String(dn).padStart(4, '0')}`, student_id: st.id, site_id: st.site_id,
      type: st.duree_mois >= 10 ? 'DQP' : 'CQP', moyenne: Math.max(10, moy), mention: MENTIONS(Math.max(10, moy)),
      date_delivrance: iso(d), statut: d <= today ? 'remis' : 'edite', created_at: now,
    });
    dn++;
  }

  // Décaissements par site et par mois
  db.expenses = []; let ex = 1;
  for (const site of db.sites) {
    const w = weights[site.id];
    for (let m = 13; m >= 0; m--) {
      const base = addMonths(new Date(today.getFullYear(), today.getMonth(), 1), -m);
      const items = [
        ['loyer', 'Loyer du local', Math.round(80000 * w / 5000) * 5000, 3],
        ['salaires', 'Honoraires formateurs', Math.round((150000 + r() * 60000) * w / 5000) * 5000, 28],
        ['salaires', 'Salaires personnel administratif', Math.round(70000 * w / 5000) * 5000, 28],
        ['energie', 'Facture électricité (E²C)', Math.round((20000 + r() * 15000) / 500) * 500, 15],
        ['energie', 'Carburant groupe électrogène', Math.round((10000 + r() * 15000) / 500) * 500, 10],
        ['internet', 'Abonnement Internet', 20000, 5],
      ];
      if (r() < .6) items.push(['fournitures', 'Fournitures de bureau & rames', Math.round((15000 + r() * 50000) / 500) * 500, between(1, 27)]);
      if (r() < .25) items.push(['equipement', 'Maintenance ordinateurs', Math.round((30000 + r() * 120000) / 1000) * 1000, between(1, 27)]);
      if (r() < .3) items.push(['marketing', 'Affiches & sponsoring Facebook', Math.round((20000 + r() * 60000) / 1000) * 1000, between(1, 27)]);
      for (const [categorie, libelle, montant, day] of items) {
        const d = new Date(base.getFullYear(), base.getMonth(), Math.min(day, 28));
        if (d > today) continue;
        db.expenses.push({
          id: `exp-${ex}`, piece_no: `D${String(ex).padStart(6, '0')}`, site_id: site.id, categorie, libelle, montant,
          beneficiaire: categorie === 'loyer' ? 'Bailleur' : categorie === 'internet' ? 'Fournisseur Internet' : null,
          mode: pick(['especes', 'especes', 'virement', 'mtn_momo']), date_depense: iso(d), justificatif: null, created_at: d.toISOString(),
        });
        ex++;
      }
    }
  }
  // Cérémonie de remise des diplômes
  db.expenses.push({ id: `exp-${ex++}`, piece_no: `D${String(ex).padStart(6, '0')}`, site_id: 'site-bzv-och', categorie: 'evenement', libelle: 'Cérémonie de remise des diplômes — location salle & écharpes', montant: 850000, beneficiaire: 'Prestataire événementiel', mode: 'virement', date_depense: iso(addMonths(today, -2)), justificatif: null, created_at: now });

  db.activity = [];
  return db;
}
