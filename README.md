# Plateforme de Collecte des Enquêtes d'Entreprise

> **Version pédagogique pour débutante**  
> Frontend HTML5, CSS3, JavaScript et Bootstrap 5 avec conception du schéma relationnel MySQL.  
> Conforme au **Cahier des charges (2026)** issu du rapport de stage de référence (*Université de la Manouba – ENSI*).

---

## 1. Présentation du Projet

La plateforme remplace les questionnaires papier par une solution web interactive permettant aux entreprises partenaires :
1. De s'authentifier dans leur espace dédié.
2. De consulter la liste de leurs enquêtes avec échéances et états d'avancement.
3. De remplir des questionnaires dynamiques (tous types de questions : textes, nombres, dates, choix uniques et multiples).
4. D'enregistrer des **brouillons** et de modifier leurs réponses **avant la date limite impérative**.
5. De verrouiller automatiquement la saisie en lecture seule dès que l'échéance est dépassée.
6. De fournir à l'administrateur un tableau de bord statistique complet, la gestion CRUD des utilisateurs et l'attribution des droits d'accès aux enquêtes par entreprise.

---

## 2. Structure des Fichiers

```text
plateforme-enquetes/
├── index.html              # Page de connexion (authentification démo, redirection par rôle)
├── admin.html              # Dashboard administrateur (KPIs, graphiques Chart.js, synthèses)
├── users.html              # Gestion des utilisateurs (table, recherche temps réel, filtres, suppression)
├── add-user.html           # Formulaire d'ajout et de modification d'utilisateur (validation regex e-mail)
├── user.html               # Fiche détaillée utilisateur & Attribution directe des droits d'accès aux enquêtes
├── profile.html            # Mon Profil (modification des coordonnées & simulation changement de mot de passe)
├── surveys.html            # Dashboard & Liste des enquêtes (filtres par statut : À remplir, En cours, Terminée, Expirée)
├── survey-form.html        # Formulaire dynamique du questionnaire (contrôle date limite, brouillon / soumission)
├── assets/
│   ├── css/
│   │   └── style.css       # Charte graphique officielle (#173B68, #2878C8, #F3F6FA, etc.)
│   └── js/
│       ├── storage.js      # Simulation BDD localStorage (initialisation, CRUD, sauvegarde des réponses)
│       ├── auth.js         # Gestion de session, contrôle d'accès aux pages et composant Navbar dynamique
│       ├── users.js        # Logique métier pour la gestion des utilisateurs et droits d'accès
│       └── surveys.js      # Logique de rendu dynamique des formulaires, validation et calcul des statuts
├── sql/
│   └── schema.sql          # Schéma relationnel MySQL complet (DDL, clés étrangères, index et inserts de test)
└── README.md               # Guide d'utilisation, comptes de test et scénarios d'évaluation
```

---

## 3. Charte Graphique et Technologies

Conformément à la **Section 5.1** du cahier des charges :
* **Bleu principal** (`#173B68`) : En-têtes, navigation principale et titres.
* **Bleu d’action** (`#2878C8`) : Boutons d'action prioritaires et liens.
* **Fond général** (`#F3F6FA`) : Arrière-plan aéré des tableaux de bord.
* **Blanc** (`#FFFFFF`) : Cartes, formulaires et conteneurs.
* **Vert** (`#198754`) : Statuts validés et soumissions terminées.
* **Orange** (`#F0A43A`) : Statuts en cours (brouillons) et alertes d'échéance.
* **Rouge** (`#DC3545`) : Clôture (date limite expirée) et suppressions.

**Bibliothèques utilisées (via CDN sans installation complexe) :**
- [Bootstrap 5.3](https://getbootstrap.com/) : Système de grille responsive et composants.
- [Bootstrap Icons](https://icons.getbootstrap.com/) : Icônes sémantiques.
- [Chart.js 4](https://www.chartjs.org/) : Graphiques statistiques du tableau de bord administrateur.
- [SweetAlert2](https://sweetalert2.github.io/) : Boîtes de dialogue de confirmation et notifications modernes.

---

## 4. Comptes de Démonstration

Pour faciliter les tests immédiats, 4 comptes pré-configurés sont disponibles (des boutons de connexion en un clic sont présents sur la page d'accueil) :

| Rôle | Identifiant | Mot de passe | Nom complet | Entreprise rattachée | Enquêtes visibles |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Administrateur** | `admin` | `admin123` | Marc Dupont | *Superviseur Plateforme* | **Toutes (vue globale)** |
| **Répondant** | `sami.t` | `pass123` | Sami Trabelsi | TechSolutions SARL | Enquêtes 1, 2, 3 |
| **Répondant** | `leila.b` | `pass123` | Leila Ben Salem | AgroPlus Industries | Enquêtes 1, 3, 4 |
| **Répondant** | `karim.m` | `pass123` | Karim Mansour | BatiConstruit SA | Enquête 2 |

---

## 5. Comment Lancer et Tester le Projet

### Méthode 1 : Ouverture directe dans le navigateur
Double-cliquez simplement sur le fichier `index.html` ou ouvrez-le avec votre navigateur préféré (Chrome, Firefox, Edge).

### Méthode 2 : Avec l'extension VS Code "Live Server"
1. Ouvrez le dossier `plateforme-enquetes/` dans VS Code.
2. Faites un clic droit sur `index.html` puis choisissez **"Open with Live Server"**.
3. La plateforme s'ouvre à l'adresse locale `http://127.0.0.1:5500/index.html`.

---

## 6. Validation des Scénarios de Test (Section 10 du CDC)

| Test du Cahier des charges | Manipulation à effectuer | Résultat attendu & validé |
| :--- | :--- | :--- |
| **Connexion avec champs vides** | Cliquer sur "Se connecter" sur `index.html` sans rien saisir. | Le formulaire affiche une alerte signalant les champs obligatoires. |
| **Connexion mauvais identifiants** | Saisir `faux.user` et `mauvais_pass`. | Un message d'erreur clair "Identifiant ou mot de passe incorrect" s'affiche. |
| **Connexion démo administrateur** | Cliquer sur le raccourci "Admin : Marc Dupont". | Redirection instantanée vers `admin.html` avec les KPIs et graphiques. |
| **Connexion démo répondant** | Cliquer sur le raccourci "Répondant : TechSolutions". | Redirection vers `surveys.html` affichant uniquement les enquêtes de son entreprise. |
| **Ajout d'un utilisateur** | Aller sur `users.html` > "Ajouter un Utilisateur", remplir le formulaire avec un e-mail valide. | L'utilisateur est sauvegardé dans la liste et consultable immédiatement. |
| **Recherche utilisateur** | Sur `users.html`, taper "Sami" ou "AgroPlus" dans la barre de recherche. | Le tableau se filtre en temps réel dès la première frappe. |
| **Accès enquête cloisonné** | Se connecter avec `karim.m` (BatiConstruit). | Seule l'enquête "Baromètre du Climat Social" lui est accessible. |
| **Enregistrement de réponse** | Remplir quelques questions de l'Enquête 1 et cliquer sur "Enregistrer comme brouillon". | Actualiser la page (`F5`) : les réponses restent saisies et le statut passe à "En cours". |
| **Date limite dépassée** | Ouvrir l'enquête 3 ("Bilan de Performance Énergétique 2025" dont la date est le 31/10/2025). | Une alerte rouge s'affiche et **tous les champs du formulaire sont désactivés (lecture seule)**. |
| **Affichage mobile** | Réduire la largeur de la fenêtre ou inspecter en mode mobile. | Navbar responsive (menu burger), tableaux avec défilement horizontal et cartes empilées. |

---

## 7. Conception de la Base de Données MySQL (`sql/schema.sql`)

Le schéma SQL est documenté dans le fichier [`sql/schema.sql`](file:///C:/Users/hadil/.gemini/antigravity/scratch/plateforme-enquetes/sql/schema.sql) :
- **`entreprises`** : Raison sociale, matricule fiscal unique, adresse, contact.
- **`utilisateurs`** : Identifiant unique, e-mail unique, hash de mot de passe, rôle (`admin` ou `repondant`), statut actif.
- **`enquetes`** : Titre, description, dates d'ouverture et d'échéance, statut global.
- **`acces_enquetes`** : Table d'association N:N reliant chaque entreprise aux enquêtes qui lui sont attribuées.
- **`questions`** : Intitulé, type (`texte_court`, `nombre`, `date`, `choix_unique`, `choix_multiple`, `texte_long`), ordre, contrainte d'obligation.
- **`options_question`** : Choix possibles pour les questions de type sélection/radio/checkbox.
- **`reponses_enquetes`** : En-tête de réponse par utilisateur et enquête, avec statut (`brouillon` ou `soumise`).
- **`reponses_questions`** : Valeurs unitaires enregistrées pour chaque question.
- **`reponses_options`** : Table de liaison gérant les réponses à choix multiples (Page 7 du CDC).

---

## 8. Perspectives d'Intégration Backend (API REST)

Pour relier cette maquette Frontend à un serveur applicatif (Spring Boot ou PHP/Laravel) :
- `POST /api/auth/login` : Authentification et délivrance d'un token JWT ou d'une session HTTP.
- `GET /api/users` & `POST /api/users` : Gestion des comptes utilisateurs.
- `GET /api/surveys` : Enquêtes filtrées selon le rôle du porteur du token.
- `GET /api/surveys/{id}/questions` : Questions et options d'une enquête.
- `POST /api/surveys/{id}/answers` : Enregistrement ou mise à jour avec vérification côté serveur que `date_limite >= NOW()`.
