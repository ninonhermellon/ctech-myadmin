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
| **Inscription** | Liste filtrable (secteur, filière, session, état de paiement, statut), sélection multiple, export CSV, formulaire d'inscription avec photo, encaissement immédiat des frais, matricule automatique `CT-<SITE>-<AA>-0001`, dossier étudiant (échéancier mensuel, paiements, notes), carte d'étudiant et attestation d'inscription imprimables, relance WhatsApp |
| **Scolarité** | Secteurs & filières (tarifs, durées 6/10 mois, CQP/DQP), emploi du temps au format C-Tech (par groupe de filières, mois par mois, semaine par semaine du lundi au samedi, cours datés répétables, copie de semaine, jours fériés, impression officielle A4 avec en-tête et adresses des sites), calendrier de formation de la session (phases, congés, évaluations, exposé), devoirs, examens de mi-parcours et de fin de session, exposés, saisie des notes, relevés de notes avec classement |
| **Finances** | Encaissements (inscription, mensualités, examens, diplômes, autres ; espèces, MTN MoMo, Airtel Money, virement, chèque ; reçu imprimable en double exemplaire avec montant en lettres), impayés et relances, décaissements par catégorie (bon de décaissement), solde et trésorerie (mensuel, cumulé, comparatif par site) |
| **Utilisateurs** | Comptes, rôles, site d'affectation, matrice d'autorisations par module (voir / créer / modifier / supprimer) |
| **Diplômes** | Étudiants en fin de formation (moyenne, scolarité soldée), édition des CQP/DQP avec numérotation `CTECH/AAAA/0001`, impression du parchemin, suivi de remise |
| **Paramètres** | Institut, sites (ouverture de nouveaux sites/villes), sessions, apparence (clair/sombre), sauvegarde JSON |
| **Profil** | Prénom, nom, nom d'utilisateur (@unique), adresse, email (avec confirmation), téléphone, photo de profil (import ou appareil photo) ou avatar illustré (16 au choix), mot de passe |
| **Déconnexion** | |
| *Mode Smart TV* | `#/tv` : diaporama des cérémonies, chiffres clés, prochaines évaluations, bandeau d'annonce — pour l'écran de l'accueil |

Le menu latéral est déplié par défaut ; le bouton ☰ le réduit à ses icônes (PC, tablette) ou ouvre le tiroir (téléphone). Le choix est mémorisé.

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

### Mode démo
Videz les deux valeurs de `public/js/env.js` (ou cliquez « Ouvrir le mode démo » si le serveur est injoignable, ou *Paramètres > Données*) : un jeu de données réaliste (5 sites, 19 filières, environ 390 étudiants, paiements, notes, dépenses) est généré dans le navigateur. Comptes de démo (mot de passe **demo1234**) :

| Email | Rôle |
|---|---|
| dg@ctech.cg | Super Administrateur |
| chef.och@ctech.cg | Administrateur — Site OCH (Brazzaville) |
| chef.potopoto@ctech.cg | Administrateur — Site Poto-Poto |
| chef.pnr1@ctech.cg | Administrateur — Pointe-Noire 1 |
| secretariat.och@ctech.cg | Standard — Secrétaire OCH |
| caisse.pnr1@ctech.cg | Standard — Caissier PNR 1 |

> Le service worker exige HTTP(S) : n'ouvrez pas `index.html` directement depuis le disque.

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
│       ├── data/               ← store (Supabase | local), catalogue, données de démo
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
