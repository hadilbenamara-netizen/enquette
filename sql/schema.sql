-- =============================================================================
-- BASE DE DONNÉES : Plateforme de Collecte des Enquêtes d'Entreprise
-- Conforme au Cahier des Charges (Section 7 - Conception de la base de données)
-- Compatible avec MySQL 8.0+ / MariaDB 10.4+ / phpMyAdmin / MySQL Workbench
-- =============================================================================

CREATE DATABASE IF NOT EXISTS `plateforme_enquetes` 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE `plateforme_enquetes`;

-- Désactiver temporairement les vérifications de clés étrangères pour les suppressions préalables
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `reponses_options`;
DROP TABLE IF EXISTS `reponses_questions`;
DROP TABLE IF EXISTS `reponses_enquetes`;
DROP TABLE IF EXISTS `options_question`;
DROP TABLE IF EXISTS `questions`;
DROP TABLE IF EXISTS `acces_enquetes`;
DROP TABLE IF EXISTS `enquetes`;
DROP TABLE IF EXISTS `utilisateurs`;
DROP TABLE IF EXISTS `entreprises`;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. Table : ENTREPRISES
-- Rôle : Informations des entreprises participantes (répondantes)
-- -----------------------------------------------------------------------------
CREATE TABLE `entreprises` (
  `id_entreprise` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `raison_sociale` VARCHAR(150) NOT NULL COMMENT 'Nom commercial ou raison sociale de la société',
  `matricule_fiscal` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Identifiant fiscal unique de l\'entreprise',
  `adresse` VARCHAR(255) DEFAULT NULL COMMENT 'Adresse physique du siège',
  `telephone` VARCHAR(30) DEFAULT NULL COMMENT 'Numéro de contact standard',
  `email` VARCHAR(120) DEFAULT NULL COMMENT 'Adresse e-mail générique ou contact',
  `date_creation` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Table des entreprises répondantes';

-- -----------------------------------------------------------------------------
-- 2. Table : UTILISATEURS
-- Rôle : Comptes administrateur et répondant. Un répondant est rattaché à une entreprise.
-- -----------------------------------------------------------------------------
CREATE TABLE `utilisateurs` (
  `id_utilisateur` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `id_entreprise` INT UNSIGNED NULL COMMENT 'Entreprise de rattachement (NULL pour les administrateurs)',
  `nom` VARCHAR(80) NOT NULL,
  `prenom` VARCHAR(80) NOT NULL,
  `email` VARCHAR(120) NOT NULL UNIQUE,
  `identifiant` VARCHAR(50) NOT NULL UNIQUE COMMENT 'Login unique de connexion',
  `mot_de_passe_hash` VARCHAR(255) NOT NULL COMMENT 'Hash sécurisé du mot de passe (ex: bcrypt/argon2)',
  `role` ENUM('admin', 'repondant') NOT NULL DEFAULT 'repondant',
  `actif` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = actif, 0 = désactivé',
  `date_creation` DATE NOT NULL,
  CONSTRAINT `fk_utilisateurs_entreprises`
    FOREIGN KEY (`id_entreprise`) REFERENCES `entreprises` (`id_entreprise`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Comptes utilisateurs et rôles';

-- -----------------------------------------------------------------------------
-- 3. Table : ENQUETES
-- Rôle : Catalogue des enquêtes publiées sur la plateforme
-- -----------------------------------------------------------------------------
CREATE TABLE `enquetes` (
  `id_enquete` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `titre` VARCHAR(200) NOT NULL COMMENT 'Titre officiel de l\'enquête',
  `description` TEXT NULL COMMENT 'Objectifs et instructions de remplissage',
  `date_debut` DATE NOT NULL COMMENT 'Date d\'ouverture de la collecte',
  `date_limite` DATE NOT NULL COMMENT 'Date d\'échéance au-delà de laquelle la saisie est verrouillée',
  `statut` ENUM('active', 'cloturee', 'archivee') NOT NULL DEFAULT 'active',
  `date_creation` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Catalogue des enquêtes';

-- -----------------------------------------------------------------------------
-- 4. Table : ACCES_ENQUETES (Table de liaison Many-to-Many)
-- Rôle : Associe les enquêtes aux entreprises autorisées
-- -----------------------------------------------------------------------------
CREATE TABLE `acces_enquetes` (
  `id_acces` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `id_entreprise` INT UNSIGNED NOT NULL,
  `id_enquete` INT UNSIGNED NOT NULL,
  `date_attribution` DATE NOT NULL,
  `actif` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 = accès accordé, 0 = accès révoqué',
  UNIQUE KEY `uk_entreprise_enquete` (`id_entreprise`, `id_enquete`),
  CONSTRAINT `fk_acces_entreprises`
    FOREIGN KEY (`id_entreprise`) REFERENCES `entreprises` (`id_entreprise`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_acces_enquetes`
    FOREIGN KEY (`id_enquete`) REFERENCES `enquetes` (`id_enquete`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Association Entreprises <-> Enquêtes attribuées';

-- -----------------------------------------------------------------------------
-- 5. Table : QUESTIONS
-- Rôle : Décrit les questions associées à une enquête
-- Types conformes à la Section 3.3 : texte_court, nombre, date, choix_unique, choix_multiple, texte_long
-- -----------------------------------------------------------------------------
CREATE TABLE `questions` (
  `id_question` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `id_enquete` INT UNSIGNED NOT NULL,
  `libelle` TEXT NOT NULL COMMENT 'Intitulé complet de la question',
  `type_question` ENUM('texte_court', 'nombre', 'date', 'choix_unique', 'choix_multiple', 'texte_long') NOT NULL,
  `obligatoire` TINYINT(1) NOT NULL DEFAULT 1 COMMENT '1 si obligatoire, 0 si facultatif',
  `ordre_affichage` INT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'Ordre de présentation dans le formulaire',
  `max_length` INT UNSIGNED NULL COMMENT 'Longueur maximale de texte autorisée',
  `valeur_min` DECIMAL(15,2) NULL COMMENT 'Valeur minimum autorisée pour les nombres',
  `valeur_max` DECIMAL(15,2) NULL COMMENT 'Valeur maximum autorisée pour les nombres',
  `texte_aide` VARCHAR(255) NULL COMMENT 'Indications d\'aide pour l\'utilisateur',
  CONSTRAINT `fk_questions_enquetes`
    FOREIGN KEY (`id_enquete`) REFERENCES `enquetes` (`id_enquete`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Questions des enquêtes';

-- -----------------------------------------------------------------------------
-- 6. Table : OPTIONS_QUESTION
-- Rôle : Choix possibles pour les questions de type choix_unique et choix_multiple
-- -----------------------------------------------------------------------------
CREATE TABLE `options_question` (
  `id_option` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `id_question` INT UNSIGNED NOT NULL,
  `libelle_option` VARCHAR(255) NOT NULL,
  `ordre_affichage` INT UNSIGNED NOT NULL DEFAULT 1,
  CONSTRAINT `fk_options_questions`
    FOREIGN KEY (`id_question`) REFERENCES `questions` (`id_question`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Options des questions à choix';

-- -----------------------------------------------------------------------------
-- 7. Table : REPONSES_ENQUETES
-- Rôle : En-tête d\'une réponse d\'un répondant à une enquête
-- -----------------------------------------------------------------------------
CREATE TABLE `reponses_enquetes` (
  `id_reponse` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `id_enquete` INT UNSIGNED NOT NULL,
  `id_utilisateur` INT UNSIGNED NOT NULL,
  `date_enregistrement` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `statut` ENUM('brouillon', 'soumise') NOT NULL DEFAULT 'brouillon' COMMENT 'brouillon = modifiable librement, soumise = finalisée',
  UNIQUE KEY `uk_utilisateur_enquete` (`id_enquete`, `id_utilisateur`),
  CONSTRAINT `fk_reponses_enquetes_enquete`
    FOREIGN KEY (`id_enquete`) REFERENCES `enquetes` (`id_enquete`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_reponses_enquetes_utilisateur`
    FOREIGN KEY (`id_utilisateur`) REFERENCES `utilisateurs` (`id_utilisateur`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='En-tête de soumission de réponse';

-- -----------------------------------------------------------------------------
-- 8. Table : REPONSES_QUESTIONS
-- Rôle : Valeur fournie pour chaque question (texte, nombre ou référence d\'option)
-- -----------------------------------------------------------------------------
CREATE TABLE `reponses_questions` (
  `id_reponse_question` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `id_reponse` INT UNSIGNED NOT NULL,
  `id_question` INT UNSIGNED NOT NULL,
  `valeur_texte` TEXT NULL COMMENT 'Réponse aux questions textes',
  `valeur_nombre` DECIMAL(15,2) NULL COMMENT 'Réponse aux questions numériques/montants',
  `valeur_date` DATE NULL COMMENT 'Réponse aux questions dates',
  `id_option` INT UNSIGNED NULL COMMENT 'Réponse pour questions à choix unique',
  CONSTRAINT `fk_repquest_reponse`
    FOREIGN KEY (`id_reponse`) REFERENCES `reponses_enquetes` (`id_reponse`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_repquest_question`
    FOREIGN KEY (`id_question`) REFERENCES `questions` (`id_question`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_repquest_option`
    FOREIGN KEY (`id_option`) REFERENCES `options_question` (`id_option`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Détail des réponses par question';

-- -----------------------------------------------------------------------------
-- 9. Table complémentaire : REPONSES_OPTIONS (Spécifiée en note page 7)
-- Rôle : Permet de gérer proprement les sélections multi-choix (Many-to-Many)
-- -----------------------------------------------------------------------------
CREATE TABLE `reponses_options` (
  `id_reponse_question` INT UNSIGNED NOT NULL,
  `id_option` INT UNSIGNED NOT NULL,
  PRIMARY KEY (`id_reponse_question`, `id_option`),
  CONSTRAINT `fk_repopt_reponse_question`
    FOREIGN KEY (`id_reponse_question`) REFERENCES `reponses_questions` (`id_reponse_question`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_repopt_option`
    FOREIGN KEY (`id_option`) REFERENCES `options_question` (`id_option`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Jointure pour questions à choix multiples';

-- =============================================================================
-- DONNÉES DE DÉMONSTRATION ET DE TEST (Conformes au jeu de données maquette)
-- =============================================================================

-- Insertion Entreprises
INSERT INTO `entreprises` (`id_entreprise`, `raison_sociale`, `matricule_fiscal`, `adresse`, `telephone`, `email`) VALUES
(1, 'TechSolutions SARL', '1234567/A/M/000', 'Zone Urbaine Nord, 1082 Tunis', '+216 71 123 456', 'contact@techsolutions.tn'),
(2, 'AgroPlus Industries', '7654321/B/C/000', 'Route de Gabès Km 3, 3000 Sfax', '+216 74 654 321', 'contact@agroplus.tn'),
(3, 'BatiConstruit SA', '9876543/C/D/000', 'Avenue Léopold Senghor, 4000 Sousse', '+216 73 987 654', 'info@baticonstruit.tn');

-- Insertion Utilisateurs
-- Mot de passe haché (ici hash factice documenté, à hasher via bcrypt côté backend)
INSERT INTO `utilisateurs` (`id_utilisateur`, `id_entreprise`, `nom`, `prenom`, `email`, `identifiant`, `mot_de_passe_hash`, `role`, `actif`, `date_creation`) VALUES
(1, NULL, 'Dupont', 'Marc', 'admin@plateforme.tn', 'admin', '$2y$10$e8wE...admin123', 'admin', 1, '2026-01-10'),
(2, 1, 'Trabelsi', 'Sami', 'sami.trabelsi@techsolutions.tn', 'sami.t', '$2y$10$k1wP...pass123', 'repondant', 1, '2026-01-15'),
(3, 2, 'Ben Salem', 'Leila', 'leila.bs@agroplus.tn', 'leila.b', '$2y$10$q9xL...pass123', 'repondant', 1, '2026-01-20'),
(4, 3, 'Mansour', 'Karim', 'karim.m@baticonstruit.tn', 'karim.m', '$2y$10$w4rK...pass123', 'repondant', 1, '2026-02-01');

-- Insertion Enquêtes
INSERT INTO `enquetes` (`id_enquete`, `titre`, `description`, `date_debut`, `date_limite`, `statut`) VALUES
(1, 'Enquête Annuelle sur la Transition Écologique 2026', 'Évaluation des démarches RSE, gestion des déchets industriels et transition énergétique dans les entreprises partenaires.', '2026-01-01', '2026-12-31', 'active'),
(2, 'Baromètre du Climat Social & RH 2026', 'Mesure de la satisfaction des collaborateurs, impact du télétravail, formations et fidélisation des talents.', '2026-02-01', '2026-11-30', 'active'),
(3, 'Bilan de Performance Énergétique 2025', 'Audit rétrospectif de la consommation électrique et d\'énergies fossiles pour l\'exercice 2025 (Échéance échue).', '2025-01-01', '2025-10-31', 'cloturee'),
(4, 'Enquête Digitale & Cybersécurité 2026', 'Maturité numérique, outils collaboratifs et politiques de sécurisation des données professionnelles.', '2026-03-01', '2026-12-15', 'active');

-- Droits d'Accès aux Enquêtes
INSERT INTO `acces_enquetes` (`id_acces`, `id_entreprise`, `id_enquete`, `date_attribution`, `actif`) VALUES
(1, 1, 1, '2026-01-10', 1),
(2, 1, 2, '2026-02-05', 1),
(3, 1, 3, '2025-01-15', 1),
(4, 2, 1, '2026-01-12', 1),
(5, 2, 3, '2025-01-20', 1),
(6, 2, 4, '2026-03-05', 1),
(7, 3, 2, '2026-02-10', 1);

-- Questions pour Enquête 1 (Transition Écologique 2026)
INSERT INTO `questions` (`id_question`, `id_enquete`, `libelle`, `type_question`, `obligatoire`, `ordre_affichage`, `max_length`, `valeur_min`, `valeur_max`, `texte_aide`) VALUES
(101, 1, 'Nom et prénom du responsable RSE / Environnement', 'texte_court', 1, 1, 100, NULL, NULL, 'Indiquer la personne de contact principal pour cette enquête.'),
(102, 1, 'Budget prévisionnel annuel alloué aux actions écologiques (en Dinars Tunisiens TND)', 'nombre', 1, 2, NULL, 0, 10000000, 'Entrez un montant numérique sans espace ni symbole.'),
(103, 1, 'Date de mise en œuvre de votre premier plan de transition écologique', 'date', 0, 3, NULL, NULL, NULL, 'Optionnel. Sélectionnez la date de début de vos actions.'),
(104, 1, 'Votre entreprise dispose-t-elle d\'une certification environnementale (ex: ISO 14001) ?', 'choix_unique', 1, 4, NULL, NULL, NULL, 'Sélectionnez une seule option.'),
(105, 1, 'Quelles actions sont concrètement déployées sur vos sites d\'exploitation ?', 'choix_multiple', 1, 5, NULL, NULL, NULL, 'Cochez au moins une option applicable.'),
(106, 1, 'Commentaires, initiatives remarquables ou difficultés rencontrées', 'texte_long', 0, 6, 500, NULL, NULL, 'Décrivez librement vos remarques (maximum 500 caractères).');

-- Options pour Question 104 (Choix unique)
INSERT INTO `options_question` (`id_option`, `id_question`, `libelle_option`, `ordre_affichage`) VALUES
(1, 104, 'Oui, certifiée', 1),
(2, 104, 'Démarche en cours', 2),
(3, 104, 'Non, pas envisagé pour le moment', 3);

-- Options pour Question 105 (Choix multiple)
INSERT INTO `options_question` (`id_option`, `id_question`, `libelle_option`, `ordre_affichage`) VALUES
(4, 105, 'Tri sélectif et recyclage des déchets', 1),
(5, 105, 'Éclairage LED à détection de présence', 2),
(6, 105, 'Installation de panneaux solaires / photovoltaïques', 3),
(7, 105, 'Flotte de véhicules hybrides ou électriques', 4),
(8, 105, 'Récupération des eaux pluviales', 5),
(9, 105, 'Politique zéro papier / zéro plastique jetable', 6);
