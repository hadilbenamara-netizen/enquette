/**
 * Module de stockage local (localStorage)
 * Simule la base de données MySQL pour le mode démonstration
 * Conforme aux tables définies dans la section 7.1 du cahier des charges
 */

const STORAGE_KEYS = {
  ENTREPRISES: 'app_entreprises',
  UTILISATEURS: 'app_utilisateurs',
  ENQUETES: 'app_enquetes',
  QUESTIONS: 'app_questions',
  ACCES_ENQUETES: 'app_acces_enquetes',
  REPONSES_ENQUETES: 'app_reponses_enquetes',
  SESSION_USER: 'app_current_user'
};

const DEFAULT_DATA = {
  entreprises: [
    {
      id_entreprise: 1,
      raison_sociale: "TechSolutions SARL",
      matricule_fiscal: "1234567/A/M/000",
      adresse: "Zone Urbaine Nord, 1082 Tunis",
      telephone: "+216 71 123 456",
      email: "contact@techsolutions.tn"
    },
    {
      id_entreprise: 2,
      raison_sociale: "AgroPlus Industries",
      matricule_fiscal: "7654321/B/C/000",
      adresse: "Route de Gabès Km 3, 3000 Sfax",
      telephone: "+216 74 654 321",
      email: "contact@agroplus.tn"
    },
    {
      id_entreprise: 3,
      raison_sociale: "BatiConstruit SA",
      matricule_fiscal: "9876543/C/D/000",
      adresse: "Avenue Léopold Senghor, 4000 Sousse",
      telephone: "+216 73 987 654",
      email: "info@baticonstruit.tn"
    }
  ],

  utilisateurs: [
    {
      id_utilisateur: 1,
      id_entreprise: null,
      nom: "Dupont",
      prenom: "Marc",
      email: "admin@plateforme.tn",
      identifiant: "admin",
      mot_de_passe: "admin123",
      role: "admin",
      actif: 1,
      date_creation: "2026-01-10"
    },
    {
      id_utilisateur: 2,
      id_entreprise: 1,
      nom: "Trabelsi",
      prenom: "Sami",
      email: "sami.trabelsi@techsolutions.tn",
      identifiant: "sami.t",
      mot_de_passe: "pass123",
      role: "repondant",
      actif: 1,
      date_creation: "2026-01-15"
    },
    {
      id_utilisateur: 3,
      id_entreprise: 2,
      nom: "Ben Salem",
      prenom: "Leila",
      email: "leila.bs@agroplus.tn",
      identifiant: "leila.b",
      mot_de_passe: "pass123",
      role: "repondant",
      actif: 1,
      date_creation: "2026-01-20"
    },
    {
      id_utilisateur: 4,
      id_entreprise: 3,
      nom: "Mansour",
      prenom: "Karim",
      email: "karim.m@baticonstruit.tn",
      identifiant: "karim.m",
      mot_de_passe: "pass123",
      role: "repondant",
      actif: 1,
      date_creation: "2026-02-01"
    }
  ],

  enquetes: [
    {
      id_enquete: 1,
      titre: "Enquête Annuelle sur la Transition Écologique 2026",
      description: "Évaluation des démarches RSE, gestion des déchets industriels et transition énergétique dans les entreprises partenaires.",
      date_debut: "2026-01-01",
      date_limite: "2026-12-31",
      statut: "active"
    },
    {
      id_enquete: 2,
      titre: "Baromètre du Climat Social & RH 2026",
      description: "Mesure de la satisfaction des collaborateurs, impact du télétravail, formations et fidélisation des talents.",
      date_debut: "2026-02-01",
      date_limite: "2026-11-30",
      statut: "active"
    },
    {
      id_enquete: 3,
      titre: "Bilan de Performance Énergétique 2025",
      description: "Audit rétrospectif de la consommation électrique et d'énergies fossiles pour l'exercice 2025 (Échéance échue).",
      date_debut: "2025-01-01",
      date_limite: "2025-10-31",
      statut: "cloturee"
    },
    {
      id_enquete: 4,
      titre: "Enquête Digitale & Cybersécurité 2026",
      description: "Maturité numérique, outils collaboratifs et politiques de sécurisation des données professionnelles.",
      date_debut: "2026-03-01",
      date_limite: "2026-12-15",
      statut: "active"
    }
  ],

  acces_enquetes: [
    // TechSolutions (id 1) a accès aux enquêtes 1, 2, 3
    { id_acces: 1, id_entreprise: 1, id_enquete: 1, date_attribution: "2026-01-10", actif: 1 },
    { id_acces: 2, id_entreprise: 1, id_enquete: 2, date_attribution: "2026-02-05", actif: 1 },
    { id_acces: 3, id_entreprise: 1, id_enquete: 3, date_attribution: "2025-01-15", actif: 1 },
    // AgroPlus (id 2) a accès aux enquêtes 1, 3, 4
    { id_acces: 4, id_entreprise: 2, id_enquete: 1, date_attribution: "2026-01-12", actif: 1 },
    { id_acces: 5, id_entreprise: 2, id_enquete: 3, date_attribution: "2025-01-20", actif: 1 },
    { id_acces: 6, id_entreprise: 2, id_enquete: 4, date_attribution: "2026-03-05", actif: 1 },
    // BatiConstruit (id 3) a accès à l'enquête 2
    { id_acces: 7, id_entreprise: 3, id_enquete: 2, date_attribution: "2026-02-10", actif: 1 }
  ],

  questions: [
    // Enquête 1 : Transition Écologique 2026 (Tous les 6 types représentés)
    {
      id_question: 101,
      id_enquete: 1,
      libelle: "Nom et prénom du responsable RSE / Environnement",
      type_question: "texte_court",
      obligatoire: 1,
      ordre_affichage: 1,
      max_length: 100,
      aide: "Indiquer la personne de contact principal pour cette enquête."
    },
    {
      id_question: 102,
      id_enquete: 1,
      libelle: "Budget prévisionnel annuel alloué aux actions écologiques (en Dinars Tunisiens TND)",
      type_question: "nombre",
      obligatoire: 1,
      ordre_affichage: 2,
      min: 0,
      max: 10000000,
      aide: "Entrez un montant numérique sans espace ni symbole."
    },
    {
      id_question: 103,
      id_enquete: 1,
      libelle: "Date de mise en œuvre de votre premier plan de transition écologique",
      type_question: "date",
      obligatoire: 0,
      ordre_affichage: 3,
      aide: "Optionnel. Sélectionnez la date de début de vos actions."
    },
    {
      id_question: 104,
      id_enquete: 1,
      libelle: "Votre entreprise dispose-t-elle d'une certification environnementale (ex: ISO 14001) ?",
      type_question: "choix_unique",
      obligatoire: 1,
      ordre_affichage: 4,
      options: ["Oui, certifiée", "Démarche en cours", "Non, pas envisagé pour le moment"],
      aide: "Sélectionnez une seule option."
    },
    {
      id_question: 105,
      id_enquete: 1,
      libelle: "Quelles actions sont concrètement déployées sur vos sites d'exploitation ?",
      type_question: "choix_multiple",
      obligatoire: 1,
      ordre_affichage: 5,
      options: [
        "Tri sélectif et recyclage des déchets",
        "Éclairage LED à détection de présence",
        "Installation de panneaux solaires / photovoltaïques",
        "Flotte de véhicules hybrides ou électriques",
        "Récupération des eaux pluviales",
        "Politique zéro papier / zéro plastique jetable"
      ],
      aide: "Cochez au moins une option applicable."
    },
    {
      id_question: 106,
      id_enquete: 1,
      libelle: "Commentaires, initiatives remarquables ou difficultés rencontrées",
      type_question: "texte_long",
      obligatoire: 0,
      ordre_affichage: 6,
      max_length: 500,
      aide: "Décrivez librement vos remarques (maximum 500 caractères)."
    },

    // Enquête 2 : Climat Social & RH 2026
    {
      id_question: 201,
      id_enquete: 2,
      libelle: "Effectif total de l'entreprise (salariés déclarés)",
      type_question: "nombre",
      obligatoire: 1,
      ordre_affichage: 1,
      min: 1,
      max: 50000,
      aide: "Nombre entier de collaborateurs."
    },
    {
      id_question: 202,
      id_enquete: 2,
      libelle: "Quel est le mode d'organisation du travail prédominant ?",
      type_question: "choix_unique",
      obligatoire: 1,
      ordre_affichage: 2,
      options: [
        "100% en présentiel",
        "Hybride (1 à 2 jours de télétravail)",
        "Hybride étendu (3 jours ou plus de télétravail)",
        "Full remote / télétravail complet"
      ]
    },
    {
      id_question: 203,
      id_enquete: 2,
      libelle: "Quels avantages sociaux sont mis à disposition des salariés ?",
      type_question: "choix_multiple",
      obligatoire: 0,
      ordre_affichage: 3,
      options: [
        "Assurance groupe maladie",
        "Tickets restaurant / cantine d'entreprise",
        "Budget formation professionnelle annuel",
        "Abonnements sport ou loisirs",
        "Transport du personnel pris en charge"
      ]
    },
    {
      id_question: 204,
      id_enquete: 2,
      libelle: "Principaux défis RH anticipés pour l'année en cours",
      type_question: "texte_long",
      obligatoire: 0,
      ordre_affichage: 4,
      max_length: 500
    },

    // Enquête 3 : Performance Énergétique 2025 (Expirée)
    {
      id_question: 301,
      id_enquete: 3,
      libelle: "Consommation électrique totale sur l'année 2025 (en kWh)",
      type_question: "nombre",
      obligatoire: 1,
      ordre_affichage: 1,
      min: 0
    },
    {
      id_question: 302,
      id_enquete: 3,
      libelle: "Un diagnostic de performance énergétique a-t-il été certifié ?",
      type_question: "choix_unique",
      obligatoire: 1,
      ordre_affichage: 2,
      options: ["Oui", "Non", "En cours de réalisation"]
    },

    // Enquête 4 : Digitale & Cybersécurité 2026
    {
      id_question: 401,
      id_enquete: 4,
      libelle: "Responsable de la sécurité des systèmes d'information (RSSI)",
      type_question: "texte_court",
      obligatoire: 1,
      ordre_affichage: 1
    },
    {
      id_question: 402,
      id_enquete: 4,
      libelle: "Fréquence des sauvegardes informatiques externalisées",
      type_question: "choix_unique",
      obligatoire: 1,
      ordre_affichage: 2,
      options: ["Quotidienne", "Hebdomadaire", "Mensuelle", "Irrégulière"]
    },
    {
      id_question: 403,
      id_enquete: 4,
      libelle: "Solutions de protection déployées",
      type_question: "choix_multiple",
      obligatoire: 1,
      ordre_affichage: 3,
      options: [
        "Antivirus centralisé avec mise à jour automatique",
        "Double authentification (2FA / MFA)",
        "Pare-feu matériel nouvelle génération",
        "Formation de sensibilisation des employés au phishing"
      ]
    }
  ],

  reponses_enquetes: [
    // Réponse de démonstration : Sami Trabelsi (id_user 2) sur Enquête 1 (statut: brouillon)
    {
      id_reponse: 1,
      id_enquete: 1,
      id_utilisateur: 2,
      date_enregistrement: "2026-02-14 10:30:00",
      statut: "brouillon",
      reponses: {
        "101": "Sami Trabelsi",
        "102": 45000,
        "103": "2024-03-15",
        "104": "Démarche en cours",
        "105": [
          "Tri sélectif et recyclage des déchets",
          "Éclairage LED à détection de présence"
        ],
        "106": "Nous étudions l'installation de panneaux solaires pour le second semestre."
      }
    },
    // Réponse de démonstration : Leila Ben Salem (id_user 3) sur Enquête 4 (statut: soumise)
    {
      id_reponse: 2,
      id_enquete: 4,
      id_utilisateur: 3,
      date_enregistrement: "2026-03-10 16:45:00",
      statut: "soumise",
      reponses: {
        "401": "Leila Ben Salem",
        "402": "Quotidienne",
        "403": [
          "Antivirus centralisé avec mise à jour automatique",
          "Double authentification (2FA / MFA)"
        ]
      }
    }
  ]
};

const Storage = {
  get(key) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : null;
    } catch (e) {
      console.error("Erreur de lecture localStorage pour " + key, e);
      return null;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error("Erreur d'écriture localStorage pour " + key, e);
      return false;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {
      console.error("Erreur de suppression localStorage pour " + key, e);
    }
  },

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.ENTREPRISES)) {
      this.set(STORAGE_KEYS.ENTREPRISES, DEFAULT_DATA.entreprises);
    }
    if (!localStorage.getItem(STORAGE_KEYS.UTILISATEURS)) {
      this.set(STORAGE_KEYS.UTILISATEURS, DEFAULT_DATA.utilisateurs);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ENQUETES)) {
      this.set(STORAGE_KEYS.ENQUETES, DEFAULT_DATA.enquetes);
    }
    if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
      this.set(STORAGE_KEYS.QUESTIONS, DEFAULT_DATA.questions);
    }
    if (!localStorage.getItem(STORAGE_KEYS.ACCES_ENQUETES)) {
      this.set(STORAGE_KEYS.ACCES_ENQUETES, DEFAULT_DATA.acces_enquetes);
    }
    if (!localStorage.getItem(STORAGE_KEYS.REPONSES_ENQUETES)) {
      this.set(STORAGE_KEYS.REPONSES_ENQUETES, DEFAULT_DATA.reponses_enquetes);
    }
  },

  resetToDefault() {
    this.set(STORAGE_KEYS.ENTREPRISES, DEFAULT_DATA.entreprises);
    this.set(STORAGE_KEYS.UTILISATEURS, DEFAULT_DATA.utilisateurs);
    this.set(STORAGE_KEYS.ENQUETES, DEFAULT_DATA.enquetes);
    this.set(STORAGE_KEYS.QUESTIONS, DEFAULT_DATA.questions);
    this.set(STORAGE_KEYS.ACCES_ENQUETES, DEFAULT_DATA.acces_enquetes);
    this.set(STORAGE_KEYS.REPONSES_ENQUETES, DEFAULT_DATA.reponses_enquetes);
  },

  // ===== Helpers Entreprises =====
  getEntreprises() {
    return this.get(STORAGE_KEYS.ENTREPRISES) || [];
  },
  getEntrepriseById(id) {
    return this.getEntreprises().find(e => Number(e.id_entreprise) === Number(id)) || null;
  },

  // ===== Helpers Utilisateurs =====
  getUtilisateurs() {
    return this.get(STORAGE_KEYS.UTILISATEURS) || [];
  },
  getUtilisateurById(id) {
    return this.getUtilisateurs().find(u => Number(u.id_utilisateur) === Number(id)) || null;
  },
  saveUtilisateur(user) {
    const users = this.getUtilisateurs();
    if (user.id_utilisateur) {
      const idx = users.findIndex(u => Number(u.id_utilisateur) === Number(user.id_utilisateur));
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...user };
      }
    } else {
      const maxId = users.reduce((max, u) => Math.max(max, Number(u.id_utilisateur) || 0), 0);
      user.id_utilisateur = maxId + 1;
      user.date_creation = new Date().toISOString().split('T')[0];
      users.push(user);
    }
    this.set(STORAGE_KEYS.UTILISATEURS, users);
    return user;
  },
  deleteUtilisateur(id) {
    const users = this.getUtilisateurs().filter(u => Number(u.id_utilisateur) !== Number(id));
    this.set(STORAGE_KEYS.UTILISATEURS, users);
    return true;
  },

  // ===== Helpers Enquetes & Questions =====
  getEnquetes() {
    return this.get(STORAGE_KEYS.ENQUETES) || [];
  },
  getEnqueteById(id) {
    return this.getEnquetes().find(e => Number(e.id_enquete) === Number(id)) || null;
  },
  getQuestionsByEnquete(enqueteId) {
    const questions = this.get(STORAGE_KEYS.QUESTIONS) || [];
    return questions
      .filter(q => Number(q.id_enquete) === Number(enqueteId))
      .sort((a, b) => (a.ordre_affichage || 0) - (b.ordre_affichage || 0));
  },

  // ===== Helpers Droits d'Accès =====
  getAccesEnquetes() {
    return this.get(STORAGE_KEYS.ACCES_ENQUETES) || [];
  },
  getEnquetesForEntreprise(entrepriseId) {
    const acces = this.getAccesEnquetes().filter(a => Number(a.id_entreprise) === Number(entrepriseId) && Number(a.actif) === 1);
    const enqueteIds = acces.map(a => Number(a.id_enquete));
    return this.getEnquetes().filter(e => enqueteIds.includes(Number(e.id_enquete)));
  },
  setAcces(entrepriseId, enqueteId, actif) {
    let accesList = this.getAccesEnquetes();
    const existing = accesList.find(a => Number(a.id_entreprise) === Number(entrepriseId) && Number(a.id_enquete) === Number(enqueteId));
    if (existing) {
      existing.actif = actif ? 1 : 0;
    } else if (actif) {
      const maxId = accesList.reduce((max, a) => Math.max(max, Number(a.id_acces) || 0), 0);
      accesList.push({
        id_acces: maxId + 1,
        id_entreprise: Number(entrepriseId),
        id_enquete: Number(enqueteId),
        date_attribution: new Date().toISOString().split('T')[0],
        actif: 1
      });
    }
    this.set(STORAGE_KEYS.ACCES_ENQUETES, accesList);
  },

  // ===== Helpers Réponses =====
  getReponses() {
    return this.get(STORAGE_KEYS.REPONSES_ENQUETES) || [];
  },
  getReponse(enqueteId, userId) {
    const reponses = this.getReponses();
    return reponses.find(r => Number(r.id_enquete) === Number(enqueteId) && Number(r.id_utilisateur) === Number(userId)) || null;
  },
  saveReponse(enqueteId, userId, answers, statut = 'soumise') {
    const reponses = this.getReponses();
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const idx = reponses.findIndex(r => Number(r.id_enquete) === Number(enqueteId) && Number(r.id_utilisateur) === Number(userId));
    
    if (idx !== -1) {
      reponses[idx].reponses = answers;
      reponses[idx].statut = statut;
      reponses[idx].date_enregistrement = now;
      this.set(STORAGE_KEYS.REPONSES_ENQUETES, reponses);
      return reponses[idx];
    } else {
      const maxId = reponses.reduce((max, r) => Math.max(max, Number(r.id_reponse) || 0), 0);
      const newReponse = {
        id_reponse: maxId + 1,
        id_enquete: Number(enqueteId),
        id_utilisateur: Number(userId),
        date_enregistrement: now,
        statut: statut,
        reponses: answers
      };
      reponses.push(newReponse);
      this.set(STORAGE_KEYS.REPONSES_ENQUETES, reponses);
      return newReponse;
    }
  },

  // Calcul du statut calculé d'une enquête pour un utilisateur donné:
  // Statuts possibles: 'a_remplir', 'en_cours', 'terminee', 'expiree'
  getEnqueteStatutForUser(enquete, userId) {
    const today = new Date().toISOString().split('T')[0];
    const reponse = this.getReponse(enquete.id_enquete, userId);
    
    // Si la date limite est dépassée
    const isExpired = enquete.date_limite && enquete.date_limite < today;

    if (reponse) {
      if (reponse.statut === 'soumise') {
        return 'terminee';
      }
      if (reponse.statut === 'brouillon') {
        return isExpired ? 'expiree' : 'en_cours';
      }
    }

    if (isExpired) {
      return 'expiree';
    }

    return 'a_remplir';
  }
};

// Initialisation automatique à l'importation
Storage.init();
