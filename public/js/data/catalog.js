// Référentiel de l'Institut C-Tech (issu de l'affiche officielle)
export const INSTITUT = {
  nom: 'Institut C-Tech',
  nom_long: 'Institut Congo Technologie',
  agrement: 'N° 0360/METP-CAB/DGAS/DEPETP',
  slogan: 'Former aujourd\'hui les professionnels de demain',
  telephones: '+242 06 497 03 01 · 05 079 57 58 · +242 05 557 58 32 · 05 020 74 94',
  email: 'contact@ctech.cg',
  devise: 'FCFA',
  directeur: 'Directeur Général',
  ministere: 'Ministère de l\'Enseignement Technique et Professionnel',
  facebook: 'C-Tech',
  note_emploi_temps: 'Pour des raisons organisationnelles, cet emploi du temps peut être modifié.\nL\'accès à la salle est interdit 30 minutes après le début du cours.',
};

export const SITES = [
  { id: 'site-bzv-och', code: 'BZV-OCH', nom: 'Site OCH', ville: 'Brazzaville', adresse: '233, Rue de la Libération, Quartier OCH Moungali III, entre l\'école Pilote et la Poissonnerie du Rail', telephone: '+242 06 497 03 01', actif: true },
  { id: 'site-bzv-ptp', code: 'BZV-PTP', nom: 'Site Poto-Poto', ville: 'Brazzaville', adresse: 'Immeuble Dabo, n°22 rue Likouala, Réf. en face de la BCH Poto-Poto (côté à côté avec la Commune)', telephone: '+242 05 079 57 58', actif: true },
  { id: 'site-pnr-1', code: 'PNR-1', nom: 'Site Pointe-Noire 1', ville: 'Pointe-Noire', adresse: '82, Av Nelson MANDELA, Quartier SOCOPRISE, entre le rond-point ILAMA et la station PUMA (Arrêt OCI)', telephone: '+242 05 557 58 32', actif: true },
  { id: 'site-pnr-2', code: 'PNR-2', nom: 'Site Pointe-Noire 2', ville: 'Pointe-Noire', adresse: 'Av. Marien Ngouabi (bord-bord), Quartier OCH, entre les arrêts de bus 2 palmiers et la pharmacie La Grande', telephone: '+242 05 020 74 94', actif: true },
  { id: 'site-pnr-3', code: 'PNR-3', nom: 'Site Pointe-Noire 3', ville: 'Pointe-Noire', adresse: 'Adresse à compléter', telephone: '+242 05 020 74 94', actif: true },
];

export const SECTEURS = [
  { id: 'sec-tertiaire', nom: 'Secteur Tertiaire', icone: 'fa-briefcase', couleur: '#f47a20', frais_inscription: 10000, mensualite: 20000, ordre: 1 },
  { id: 'sec-informatique', nom: 'Secteur Informatique', icone: 'fa-server', couleur: '#1e4fa1', frais_inscription: 15000, mensualite: 25000, ordre: 2 },
  { id: 'sec-numerique', nom: 'Secteur Numérique', icone: 'fa-pen-nib', couleur: '#7c3aed', frais_inscription: 15000, mensualite: 25000, ordre: 3 },
  { id: 'sec-genie-civil', nom: 'Secteur Génie Civil', icone: 'fa-helmet-safety', couleur: '#0891b2', frais_inscription: 15000, mensualite: 25000, ordre: 4 },
];

const F = (id, secteur_id, nom, duree = 6) => ({ id, secteur_id, nom, sigle: SIGLES[id] || null, duree_mois: duree, actif: true });
const SIGLES = {
  'fil-assist-direction': 'AD', 'fil-secretariat': 'SB', 'fil-assist-rh': 'ARH', 'fil-commerce-intl': 'CIT', 'fil-gestion-compta': 'GC',
  'fil-caisse': 'OGC', 'fil-logistique': 'LGS', 'fil-pharmacie': 'VP', 'fil-delegation-med': 'DM', 'fil-reseaux-sys': 'ARS', 'fil-bdd': 'ABD',
  'fil-maintenance': 'MRI', 'fil-design': 'DG', 'fil-dev-web': 'DW', 'fil-video': 'CMV', 'fil-architecture': 'ARCH', 'fil-topographie': 'TOPO',
  'fil-geotechnique': 'GEO', 'fil-structure': 'STR',
};
export const FILIERES = [
  F('fil-assist-direction', 'sec-tertiaire', 'Assistanat de Direction'),
  F('fil-assist-rh', 'sec-tertiaire', 'Assistanat des Ressources Humaines'),
  F('fil-commerce-intl', 'sec-tertiaire', 'Commerce International et Transit'),
  F('fil-secretariat', 'sec-tertiaire', 'Secrétariat Bureautique'),
  F('fil-gestion-compta', 'sec-tertiaire', 'Gestion & Comptabilité'),
  F('fil-caisse', 'sec-tertiaire', 'Organisation & Gestion de Caisse'),
  F('fil-logistique', 'sec-tertiaire', 'Logistique et Gestion de Stocks'),
  F('fil-pharmacie', 'sec-tertiaire', 'Vente en Pharmacie', 10),
  F('fil-delegation-med', 'sec-tertiaire', 'Délégation Médicale', 10),
  F('fil-reseaux-sys', 'sec-informatique', 'Administration Réseaux & Systèmes'),
  F('fil-bdd', 'sec-informatique', 'Administration de Bases de Données'),
  F('fil-maintenance', 'sec-informatique', 'Maintenance et Réseaux Informatiques'),
  F('fil-design', 'sec-numerique', 'Design Graphique'),
  F('fil-dev-web', 'sec-numerique', 'Développement Web'),
  F('fil-video', 'sec-numerique', 'Cadrage et Montage Vidéo'),
  F('fil-architecture', 'sec-genie-civil', 'Architecture'),
  F('fil-topographie', 'sec-genie-civil', 'Topographie'),
  F('fil-geotechnique', 'sec-genie-civil', 'Géotechnique'),
  F('fil-structure', 'sec-genie-civil', 'Structure'),
];

// Diplômes délivrés selon la durée
export const DIPLOMES = {
  6: 'Certificat de Qualification Professionnelle (CQP)',
  10: 'Diplôme de Qualification Professionnelle (DQP)',
};

export const STATUTS_ETUDIANT = {
  preinscrit: { label: 'Pré-inscrit', tone: 'info' },
  actif: { label: 'Actif', tone: 'success' },
  suspendu: { label: 'Suspendu', tone: 'warning' },
  diplome: { label: 'Diplômé', tone: 'violet' },
  abandon: { label: 'Abandon', tone: 'danger' },
};

export const MODES_PAIEMENT = {
  especes: { label: 'Espèces', icon: 'fa-money-bill-wave' },
  mtn_momo: { label: 'MTN Mobile Money', icon: 'fa-mobile-screen' },
  airtel_money: { label: 'Airtel Money', icon: 'fa-mobile-screen-button' },
  virement: { label: 'Virement bancaire', icon: 'fa-building-columns' },
  cheque: { label: 'Chèque', icon: 'fa-money-check' },
};

export const TYPES_ENCAISSEMENT = {
  inscription: 'Frais d\'inscription',
  mensualite: 'Mensualité',
  examen: 'Frais d\'examen',
  diplome: 'Frais de diplôme',
  tenue: 'Tenue / Badge',
  polo: 'Frais de polo',
  autre: 'Autre recette',
};

export const CATEGORIES_DEPENSE = {
  salaires: { label: 'Salaires & honoraires', icon: 'fa-user-tie', color: '#1e4fa1' },
  loyer: { label: 'Loyer', icon: 'fa-house', color: '#f47a20' },
  energie: { label: 'Électricité / Eau / Carburant', icon: 'fa-bolt', color: '#d99a06' },
  internet: { label: 'Internet & Téléphonie', icon: 'fa-wifi', color: '#0891b2' },
  fournitures: { label: 'Fournitures & consommables', icon: 'fa-box-open', color: '#7c3aed' },
  equipement: { label: 'Équipement & maintenance', icon: 'fa-screwdriver-wrench', color: '#16a34a' },
  marketing: { label: 'Communication & marketing', icon: 'fa-bullhorn', color: '#e5484d' },
  evenement: { label: 'Cérémonies & événements', icon: 'fa-graduation-cap', color: '#db2777' },
  taxes: { label: 'Impôts & taxes', icon: 'fa-landmark', color: '#475569' },
  remboursement: { label: 'Remboursements d\'encaissements', icon: 'fa-rotate-left', color: '#db2777', auto: true },
  autre: { label: 'Autre dépense', icon: 'fa-receipt', color: '#64748b' },
};

export const TYPES_EVALUATION = {
  devoir: { label: 'Devoir', icon: 'fa-file-pen', tone: 'primary' },
  expose: { label: 'Exposé', icon: 'fa-person-chalkboard', tone: 'accent' },
  examen_mi: { label: 'Examen de mi-parcours', icon: 'fa-hourglass-half', tone: 'violet' },
  examen_fin: { label: 'Examen de fin de session', icon: 'fa-flag-checkered', tone: 'danger' },
};

export const MENTIONS = n => n >= 16 ? 'Très bien' : n >= 14 ? 'Bien' : n >= 12 ? 'Assez bien' : n >= 10 ? 'Passable' : 'Ajourné';

// Composition du dossier d'inscription (pièces et fournitures à déposer)
export const PIECES_DOSSIER = [
  { key: 'acte_naissance', label: 'Une (1) copie en couleur de l\'acte de naissance', icon: 'fa-file-image' },
  { key: 'diplome', label: 'Une (1) copie du dernier diplôme', icon: 'fa-scroll' },
  { key: 'photos', label: 'Deux (2) photos format d\'identité', icon: 'fa-camera-retro' },
  { key: 'chemise', label: 'Une (1) chemise cartonnée', icon: 'fa-folder' },
  { key: 'markers', label: 'Un (1) paquet de markers non permanents', icon: 'fa-marker' },
  { key: 'rame', label: 'Un (1) paquet de Rame', icon: 'fa-copy' },
  { key: 'enveloppe', label: 'Une (1) enveloppe kaki format A4', icon: 'fa-envelope' },
  { key: 'polo', label: 'Frais de polo', icon: 'fa-shirt', frais: true },
];
