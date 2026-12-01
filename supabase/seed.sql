-- Données de référence de l'Institut C-Tech (à exécuter après schema.sql)

insert into public.settings (id, nom, nom_long, agrement, slogan, telephones, email, devise, directeur, annonce_tv) values
('institut','Institut C-Tech','Institut Congo Technologie','N° 0360/METP-CAB/DGAS/DEPETP','Former aujourd''hui les professionnels de demain','+242 06 497 03 01 · 05 079 57 58 · +242 05 557 58 32 · 05 020 74 94','contact@ctech.cg','FCFA','Directeur Général','Inscriptions ouvertes — Nouvelle session ! Formations de 6 et 10 mois. Contactez-nous : +242 06 497 03 01')
on conflict (id) do nothing;

insert into public.sites (id, code, nom, ville, adresse, telephone) values
('site-bzv-och','BZV-OCH','Site OCH','Brazzaville','233 rue de la Libération OCH (entre la poissonnerie du rail et le commissariat de l''OCH)','+242 06 497 03 01'),
('site-bzv-ptp','BZV-PTP','Site Poto-Poto','Brazzaville','22 rue Likouala, Immeuble Dabo, en face de la BCH Rond-Point Poto-Poto','+242 05 079 57 58'),
('site-pnr-1','PNR-1','Site Pointe-Noire 1','Pointe-Noire','Adresse à compléter','+242 05 557 58 32'),
('site-pnr-2','PNR-2','Site Pointe-Noire 2','Pointe-Noire','Adresse à compléter','+242 05 020 74 94'),
('site-pnr-3','PNR-3','Site Pointe-Noire 3','Pointe-Noire','Adresse à compléter','+242 05 020 74 94')
on conflict (id) do nothing;

insert into public.secteurs (id, nom, icone, couleur, frais_inscription, mensualite, ordre) values
('sec-tertiaire','Secteur Tertiaire','fa-briefcase','#f47a20',10000,20000,1),
('sec-informatique','Secteur Informatique','fa-server','#1e4fa1',15000,25000,2),
('sec-numerique','Secteur Numérique','fa-pen-nib','#7c3aed',15000,25000,3),
('sec-genie-civil','Secteur Génie Civil','fa-helmet-safety','#0891b2',15000,25000,4)
on conflict (id) do nothing;

insert into public.filieres (id, secteur_id, nom, duree_mois) values
('fil-assist-direction','sec-tertiaire','Assistanat de Direction',6),
('fil-assist-rh','sec-tertiaire','Assistanat des Ressources Humaines',6),
('fil-commerce-intl','sec-tertiaire','Commerce International et Transit',6),
('fil-secretariat','sec-tertiaire','Secrétariat Bureautique',6),
('fil-gestion-compta','sec-tertiaire','Gestion & Comptabilité',6),
('fil-caisse','sec-tertiaire','Organisation & Gestion de Caisse',6),
('fil-logistique','sec-tertiaire','Logistique et Gestion de Stocks',6),
('fil-pharmacie','sec-tertiaire','Vente en Pharmacie',10),
('fil-delegation-med','sec-tertiaire','Délégation Médicale',10),
('fil-reseaux-sys','sec-informatique','Administration Réseaux & Systèmes',6),
('fil-bdd','sec-informatique','Administration de Bases de Données',6),
('fil-maintenance','sec-informatique','Maintenance et Réseaux Informatiques',6),
('fil-design','sec-numerique','Design Graphique',6),
('fil-dev-web','sec-numerique','Développement Web',6),
('fil-video','sec-numerique','Cadrage et Montage Vidéo',6),
('fil-architecture','sec-genie-civil','Architecture',6),
('fil-topographie','sec-genie-civil','Topographie',6),
('fil-geotechnique','sec-genie-civil','Géotechnique',6),
('fil-structure','sec-genie-civil','Structure',6)
on conflict (id) do nothing;

insert into public.sessions (id, nom, date_debut, date_fin, statut) values
('ses-'||to_char(date_trunc('month', current_date),'YYYYMM'), 'Session '||initcap(to_char(date_trunc('month', current_date), 'TMMonth YYYY')), date_trunc('month', current_date)::date, (date_trunc('month', current_date) + interval '10 months')::date, 'en_cours')
on conflict (id) do nothing;
