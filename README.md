# C-Tech MyAdmin — Institut C-Tech

**C-Tech MyAdmin** (https://ctech-myadmin.vercel.app) est l'application web progressive de gestion de l'**Institut Congo Technologie (C-Tech)**,
agrément définitif N° 0360/METP-CAB/DGAS/DEPETP — sites de **Brazzaville** et **Pointe-Noire**,
extensible à d'autres sites et d'autres villes.

**Technologies :** HTML5 · CSS3 · JavaScript (modules ES, sans framework) · Font Awesome 6 · Supabase (Auth, PostgreSQL + RLS, Storage, Edge Functions, Realtime) · PWA · Vercel.

**Écrans :** smartphone, tablette, PC et Smart TV (mise à l'échelle 1080p/4K + mode affichage plein écran).

---

## Modules

| Menu | Contenu |
|---|---|
| **Tableau de bord** | Indicateurs (aujourd'hui / semaine / mois / année), encaissements vs décaissements sur 12 mois, étudiants par secteur, situation des paiements, effectifs par site, retards, prochaines évaluations |
| **Inscription** | Liste filtrable (secteur, filière, session, état de paiement, statut), sélection multiple, export CSV, formulaire d'inscription avec photo, encaissement immédiat des frais, matricule automatique `CT-<SITE>-<AA>-0001`, dossier étudiant (échéancier mensuel, paiements, notes), documents imprimables (carte d'étudiant recto-verso, fiche d'inscription, attestation d'inscription, certificat de scolarité, relevé de notes, situation financière), liste de classe et feuille de présence, relance WhatsApp |
| **Scolarité** | Secteurs & filières (tarifs, durées 6/10 mois, CQP/DQP), emploi du temps au format C-Tech (par groupe de filières, mois par mois, semaine par semaine du lundi au samedi, cours datés répétables, copie de semaine, jours fériés, impression officielle A4 avec en-tête et adresses des sites), calendrier de formation de la session (phases, congés, évaluations, exposé), devoirs, examens de mi-parcours et de fin de session, exposés, saisie des notes, relevés de notes avec classement |
| **Finances** | Encaissements (inscription, mensualités, examens, diplômes, autres ; espèces, MTN MoMo, Airtel Money, virement, chèque ; reçu imprimable en double exemplaire avec montant en lettres), impayés et relances, décaissements par catégorie (bon de décaissement), solde et trésorerie (mensuel, cumulé, comparatif par site) |
| **Rapports financiers** | Rapports quotidiens, hebdomadaires, mensuels, annuels ou personnalisés, par site ou consolidés : solde d'ouverture, encaissements (par nature et par mode), décaissements (par catégorie et par mode), solde de clôture, arrêté de caisse (espèces attendues / comptées / écart), évolution, indicateurs, détail des opérations, observations. Brouillon modifiable → validé (figé). Document imprimable avec signatures caissier(ère), comptable et chef de centre |
| **Fonds spécial DG** | Deuxième caisse alimentée automatiquement par **10 %** (taux modifiable dans Paramètres, figé sur chaque reçu) des encaissements nets de chaque journée ; solde par site, relevé mensuel jour par jour, transferts (jour J ou plus tard) vers le compte personnel du DG avec bordereau imprimable |
| **Audit** *(Super Administrateur uniquement)* | Journal infalsifiable rédigé en langage courant : quoi, quand, qui, où et pourquoi (ex. « Lundi 12 Décembre 2026 à 12:01:06, la Caissière Perside a initié un décaissement de 10 000 FCFA pour « Achat de l'huile de moteur », sur le site de Poto-Poto. Bénéficiaire : NINON Hermellon. ») ; connexions avec appareil, détail avant → après de chaque modification, filtres (période, utilisateur, site, domaine, opération), recherche, CSV et impression |
| **Notifications** | Cloche avec compteur en temps réel, panneau Non lues / Lues / Toutes, « Tout marquer comme lu », lecture au clic dans une fenêtre, centre complet (filtres par catégorie, recherche, suppression des lues), envoi de notifications par la Direction ou un chef de centre, résumé du jour pour le DG (WhatsApp, SMS, e-mail). Notifications automatiques : remboursements, gros décaissements, demandes de validation, clôtures, budgets à 80 % / dépassés, caisses non clôturées, réunions |
| **Centre d'alertes** | Convocations de réunion et annonces (tous les sites ou sites choisis) : notification immédiate, pop-up instantané sur l'écran des utilisateurs connectés, puis rappel en pop-up **à chaque ouverture / rafraîchissement / connexion** tant que la réunion n'est pas passée ; rappel automatique la veille ; report, annulation, accusés de lecture (vu / confirmé) |
| **Clôture de caisse** | Comptage des espèces par billetage, espèces attendues calculées (encaissements espèces − part Fonds DG − décaissements espèces), écart justifié, validation ou rejet par le chef de centre ; une journée validée n'accepte plus d'opération ; procès-verbal imprimable ; alerte des journées non clôturées |
| **Budgets** | Budget mensuel par site et par catégorie, réalisé, reste, alertes à 80 % et en cas de dépassement, reprise du mois précédent, vue consolidée |
| **Relances impayés** | Liste automatique des étudiants en retard avec échéances dues, messages WhatsApp / SMS (4 modèles), appel, message au tuteur, envoi en série, historique |
| **Rapprochement Mobile Money** | Import du relevé MTN MoMo / Airtel Money (CSV), rapprochement automatique (référence, puis montant + date), association manuelle, reçus sans transaction |
| **Comparatif des sites** *(DG)* | Classement des sites, encaissements / dépenses / résultat, taux de recouvrement, impayés, recettes par étudiant, écarts de caisse, rentabilité par filière |
| **Espace étudiant** `#/espace-etudiant` | Accès public par matricule + code d'accès (verso de la carte) : situation financière, paiements, notes, emploi du temps, présences, documents |
| **Présence par QR code** | Depuis « Suivi des cours » : QR projeté en salle, l'étudiant scanne et se déclare présent (`#/presence/…`), liste en direct, pointage manuel, taux d'assiduité par filière |
| **Utilisateurs** | Comptes, rôles, site d'affectation, matrice d'autorisations par module (voir / créer / modifier / supprimer) |
| **Diplômes** | Étudiants en fin de formation (moyenne, scolarité soldée), édition des CQP/DQP avec numérotation `CTECH/AAAA/0001`, impression du parchemin, suivi de remise |
| **Paramètres** | Institut, sites (ouverture de nouveaux sites/villes), sessions, apparence (clair/sombre), sauvegarde JSON |
| **Cours** | Catalogue des modules ; un cours peut être suivi par une ou plusieurs filières (cours commun) ; volume prévu, heures programmées et réalisées |
| **Formateurs** | Fiches (sites d'intervention, taux personnalisé de la séance, mode de paiement), salaire cumulé et reste à payer |
| **Suivi des cours** | Cahier d'émargement : heure de début et de fin, filière(s), chapitre, points abordés, observation, présents ; émargement en un clic depuis l'emploi du temps ; pointage automatique du formateur ; cahier mensuel, fiche de séance et feuille de présence imprimables |
| **Pointage formateurs** | 1 séance = 2 h = 5 000 FCFA (tarif et durée modifiables dans Paramètres, taux modifiable par formateur et par séance) ; pointage depuis l'emploi du temps ; salaire par formateur ; paiement → décaissement automatique (« Salaires & honoraires ») ; état de pointage / de paiement imprimable |
| **Profil** | Prénom, nom, nom d'utilisateur (@unique), adresse, email (avec confirmation), téléphone, photo de profil (import ou appareil photo) ou avatar illustré (16 au choix), mot de passe |
| **Déconnexion** | |
| **Import / export** | Bouton « Exporter » (PDF, Word DOCX, Excel XLSX, CSV) sur : formateurs, inscriptions, secteurs & filières, cours, emplois du temps, suivi des cours, pointage, devoirs/examens/exposés, encaissements, décaissements, solde, Fonds spécial DG, clôtures, rapports, budgets, utilisateurs, diplômes, comparatif des sites, audit, relances, rapprochement. Bouton « Importer » (XLSX, DOCX, CSV et PDF exportés par l'application) avec modèle Excel téléchargeable, contrôle ligne par ligne et aperçu avant import, sur : inscriptions, formateurs, secteurs & filières, cours, emplois du temps, devoirs/examens/exposés, budgets, encaissements, décaissements, utilisateurs |

En pied de menu, une carte de bienvenue affiche la photo, le nom complet et le nom d'utilisateur de la personne connectée, avec un message d'encouragement qui change chaque jour.

Le menu latéral est déplié par défaut ; le bouton ☰ le réduit à ses icônes (PC, tablette) ou ouvre le tiroir (téléphone). Le choix est mémorisé.

Tous les documents s'ouvrent dans un **aperçu avant impression** (cadre isolé) : impression ou enregistrement en PDF depuis PC, tablette ou téléphone.

### Verrouillage des opérations financières
Un **encaissement**, un **décaissement**, un **pointage** ou un **transfert du Fonds DG** ne peut plus être modifié ni supprimé **6 heures** après son enregistrement (règle appliquée dans la base Supabase ; la date d'enregistrement ne peut pas être modifiée). Le **Super Administrateur n'est pas soumis à ce verrou**. Le paiement d'un pointage reste possible.

### Formulaire officiel d'inscription
Le document « Formulaire d'inscription (officiel) » reproduit le modèle papier de l'Institut (en-tête République du Congo / Ministère de l'Enseignement Supérieur / agréments de création et d'ouverture, cadres Inscription, Photo, Identité, Composition du dossier OUI/NON, Modalité de paiement, signatures) pré-rempli avec le dossier de l'étudiant ; un **formulaire vierge** s'imprime depuis la page Inscription. Le formulaire de saisie comprend tous les champs : nationalité, âge calculé, quartier, arrondissement, trois téléphones, dernier diplôme obtenu, profession du tuteur.

### Dossier d'inscription
Le formulaire d'inscription comprend la composition du dossier : copie couleur de l'acte de naissance, copie du dernier diplôme, deux photos d'identité, chemise cartonnée, paquet de markers non permanents, paquet de rame, enveloppe kaki A4 et frais de polo (5 000 FCFA, modifiable dans Paramètres, encaissés avec l'inscription). Suivi dans l'onglet « Dossier » de chaque étudiant et sur la fiche d'inscription imprimée.

### Sécurité et continuité
- **Reçus vérifiables** : chaque reçu porte un QR code ; `#/verifier/<reçu>?c=<code>` confirme son authenticité.
- **Validation des décaissements** : au-delà du seuil (100 000 FCFA par défaut), une demande est envoyée à la Direction Générale qui approuve ou rejette.
- **Double authentification (2FA)** : activable dans Profil → Sécurité (application d'authentification).
- **Hors-ligne** : les données consultées restent disponibles sans réseau ; les saisies (inscriptions, encaissements, décaissements, émargements…) sont mises en file d'attente et envoyées au retour de la connexion.
- **Sauvegarde automatique quotidienne** sur le serveur (30 dernières conservées), téléchargeable dans Paramètres → Données.

### Remboursements
Au lieu de supprimer un encaissement, la caissière ou le comptable **initie un remboursement** (total ou partiel, motif obligatoire) dans les **72 heures** suivant l'encaissement (délai modifiable dans Paramètres ; au-delà, plus rien n'est possible, sauf pour le Super Administrateur). Le remboursement est enregistré comme un décaissement « Remboursements d'encaissements » lié au reçu d'origine, avec bon de remboursement imprimable ; le reçu affiche le montant remboursé.

### Caisse principale et Fonds spécial DG
Caisse principale = encaissements nets (après remboursements) − part du Fonds DG − décaissements. Fonds DG = Σ part DG des encaissements − transferts au DG.

## Rôles

| Rôle | Qui | Droits |
|---|---|---|
| **Super Administrateur** | Directeur Général, administrateur de l'application | Tous les droits (CRUD) sur toute l'application, tous les sites. Seul à gérer le référentiel commun : sites, secteurs/filières/tarifs, sessions, paramètres de l'institut |
| **Administrateur** | Chef de centre, superviseur | Tous les droits (CRUD) sur tous les modules **de son site** ; crée et gère les comptes Standard de son site ; peut modifier la fiche de son site |
| **Standard** | Personnel administratif | Uniquement les modules et actions cochés par le Super Admin ou l'Administrateur, limités à son site |

Le cloisonnement est appliqué deux fois : dans l'interface (`public/js/auth.js`) **et** dans la base par les politiques RLS de Supabase (`supabase/schema.sql`). Un membre du personnel peut lire les données de son site (nécessaire au calcul des soldes, par exemple), mais il ne peut écrire que dans les modules autorisés.

---

## 1. Lancer l'application

- **Double-clic** sur `index.html` (à la racine du dossier) ou `public/index.html` : l'application s'ouvre directement dans le navigateur. Une connexion Internet est nécessaire (Supabase, icônes, polices).
- **Ou** via un petit serveur local (nécessaire pour l'installation PWA et le mode hors-ligne) :
  ```bash
  npm run dev            # ou : python3 -m http.server -d public 5173
  ```

La configuration Supabase est dans `public/js/env.js` (déjà renseignée pour le projet `puraqxkrlqfgpugcmckc`).

### Développement local (tests uniquement)
Pour tester sans Supabase, servez `public/` en HTTP et définissez dans `js/env.js` : `window.CTECH_ENV = { DEV_LOCAL: true, DEV_EMAIL: 'dev@local', DEV_PASSWORD: '…' }`. La base locale ne contient que le référentiel de l'institut (aucune donnée fictive). **Ne jamais déployer cette configuration.**

## 2. Mise en production avec Supabase

1. Créez un projet sur https://supabase.com.
2. **SQL Editor** : exécutez `supabase/schema.sql`, puis `supabase/seed.sql` (institut, 5 sites, secteurs, filières et tarifs de l'affiche, une session).
3. **Premier Super Admin** : *Authentication > Users > Add user* (email + mot de passe, « Auto confirm »). Le profil est créé **désactivé** par sécurité ; activez-le :
   ```sql
   update public.profiles set role = 'super_admin', actif = true, nom_complet = 'Directeur Général'
   where email = 'votre@email.cg';
   ```
4. **Edge Function** (création des comptes depuis l'application) :
   ```bash
   npm i -g supabase
   supabase login
   supabase link --project-ref <ref-du-projet>
   supabase functions deploy admin-users
   ```
   (ou via le tableau de bord : *Edge Functions > Deploy*, avec « Verify JWT » désactivé — la fonction vérifie elle-même l'utilisateur).
5. Renseignez `public/js/env.js` (ou les variables Vercel ci-dessous) avec l'URL du projet et la clé **publishable** (`sb_publishable_…`) ou **anon** (Settings > API Keys).
6. Complétez les adresses des sites de Pointe-Noire dans *Paramètres > Sites*.

## 3. Déploiement Vercel

1. Dépôt : https://github.com/ninonhermellon/ctech-myadmin (branche `main`). Sur Vercel, *Add New Project* ou *Settings > Git* pour relier ce dépôt (Root Directory : racine du dépôt).
2. Le fichier `vercel.json` définit déjà le build (`node scripts/build-env.mjs`) et le dossier publié (`public`).
3. *Settings > Environment Variables* : `SUPABASE_URL` et `SUPABASE_ANON_KEY`. Le build génère `public/js/env.js`.
4. Déployez. L'application est installable (bouton « Installer » du navigateur, ou invite intégrée).

Smart TV : ouvrez l'URL dans le navigateur de la TV, connectez-vous, puis lancez **Mode affichage** (menu latéral) ; la touche Retour de la télécommande permet de quitter.

---

## Modifier le code

Le navigateur charge `public/js/app.bundle.js`, un fichier unique généré à partir des modules de `public/js/` (cela permet d'ouvrir l'application par double-clic). Après toute modification d'un fichier `.js`, régénérez-le :

```bash
npm run bundle
```

## Structure

```
ctech-app/
├── public/                     ← racine publiée (Vercel)
│   ├── index.html              ← coquille SPA
│   ├── manifest.webmanifest    ← PWA (icônes, raccourcis)
│   ├── sw.js                   ← service worker (hors-ligne)
│   ├── css/app.css             ← design system (clair/sombre, responsive, TV, impression)
│   ├── assets/                 ← logo, icônes PWA, photos des cérémonies, affiche
│   └── js/
│       ├── app.js              ← routeur, menu, barre supérieure, PWA
│       ├── auth.js             ← rôles & permissions
│       ├── env.js              ← configuration Supabase
│       ├── domain.js           ← règles métier (tarifs, soldes, moyennes)
│       ├── ui.js, charts.js, daterange.js, utils.js
│       ├── data/               ← store Supabase, catalogue de référence, base de développement
│       └── pages/              ← un module par écran
├── supabase/
│   ├── schema.sql              ← tables, RLS, triggers, stockage, temps réel
│   ├── seed.sql                ← référentiel C-Tech
│   └── functions/admin-users/  ← Edge Function de gestion des comptes
├── scripts/build-env.mjs       ← génère env.js à partir des variables Vercel
└── vercel.json
```

## Règles de calcul

- **Coût de la formation** = frais d'inscription + mensualité × durée (6 ou 10 mois). Les tarifs viennent du secteur et peuvent être modifiés pour une filière donnée.
  - Tertiaire : 10 000 FCFA d'inscription, puis 20 000 FCFA par mois
  - Informatique, Numérique, Génie civil : 15 000 FCFA d'inscription, puis 25 000 FCFA par mois
- **Dû à date** = inscription + mensualités des mois entamés depuis le début de la session.
- **État de paiement** : *Soldé* · *À jour* · *Partiel* (moins d'une mensualité de retard) · *En retard* (au moins une mensualité de retard).
- **Moyenne** = moyenne pondérée par les coefficients (devoir et exposé : 1 ; examen de mi-parcours : 2 ; examen de fin de session : 3). Mention : Passable ≥ 10, Assez bien ≥ 12, Bien ≥ 14, Très bien ≥ 16.
