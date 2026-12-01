/**
 * Module d'authentification et de gestion de session
 * Gère la connexion, déconnexion, contrôle d'accès aux pages et affichage du profil
 */

const Auth = {
  getCurrentUser() {
    return Storage.get(STORAGE_KEYS.SESSION_USER);
  },

  setCurrentUser(user) {
    Storage.set(STORAGE_KEYS.SESSION_USER, user);
  },

  login(identifiant, motDePasse) {
    const users = Storage.getUtilisateurs();
    const user = users.find(u => 
      (u.identifiant.toLowerCase() === identifiant.trim().toLowerCase() || 
       u.email.toLowerCase() === identifiant.trim().toLowerCase()) &&
      u.mot_de_passe === motDePasse
    );

    if (!user) {
      return { success: false, message: "Identifiant ou mot de passe incorrect." };
    }

    if (Number(user.actif) !== 1) {
      return { success: false, message: "Ce compte a été désactivé par l'administrateur." };
    }

    // Récupérer les infos de l'entreprise si répondant
    let entreprise = null;
    if (user.id_entreprise) {
      entreprise = Storage.getEntrepriseById(user.id_entreprise);
    }

    const sessionUser = {
      ...user,
      entreprise_nom: entreprise ? entreprise.raison_sociale : "N/A"
    };

    this.setCurrentUser(sessionUser);

    return {
      success: true,
      user: sessionUser,
      redirect: sessionUser.role === 'admin' ? 'admin.html' : 'surveys.html'
    };
  },

  logout() {
    Storage.remove(STORAGE_KEYS.SESSION_USER);
    window.location.href = 'index.html';
  },

  /**
   * Vérifie la session courante sur une page protégée
   * @param {string|null} requiredRole - 'admin' ou 'repondant' ou null
   */
  requireAuth(requiredRole = null) {
    const user = this.getCurrentUser();
    if (!user) {
      window.location.href = 'index.html?msg=unauthorized';
      return null;
    }

    if (requiredRole && user.role !== requiredRole) {
      // Redirection si le rôle ne correspond pas
      if (user.role === 'admin') {
        window.location.href = 'admin.html';
      } else {
        window.location.href = 'surveys.html';
      }
      return null;
    }

    return user;
  },

  /**
   * Met à jour les informations du profil utilisateur connecté
   */
  updateProfile(data) {
    const user = this.getCurrentUser();
    if (!user) return false;

    const updatedUser = {
      ...user,
      nom: data.nom || user.nom,
      prenom: data.prenom || user.prenom,
      email: data.email || user.email,
      telephone: data.telephone || user.telephone
    };

    // Sauvegarder dans la table des utilisateurs
    Storage.saveUtilisateur(updatedUser);
    // Mettre à jour la session
    this.setCurrentUser(updatedUser);
    return true;
  },

  /**
   * Met à jour le mot de passe
   */
  changePassword(oldPass, newPass) {
    const user = this.getCurrentUser();
    if (!user) return { success: false, message: "Utilisateur non connecté." };

    if (user.mot_de_passe !== oldPass) {
      return { success: false, message: "L'ancien mot de passe est incorrect." };
    }

    if (!newPass || newPass.length < 4) {
      return { success: false, message: "Le nouveau mot de passe doit comporter au moins 4 caractères." };
    }

    user.mot_de_passe = newPass;
    Storage.saveUtilisateur(user);
    this.setCurrentUser(user);
    return { success: true, message: "Mot de passe modifié avec succès." };
  },

  /**
   * Initialise le composant Navbar sur toutes les pages connectées
   */
  renderNavbar(activePage = '') {
    const user = this.getCurrentUser();
    const navPlaceholder = document.getElementById('navbar-placeholder');
    if (!navPlaceholder || !user) return;

    const isAdmin = user.role === 'admin';
    const roleBadge = isAdmin
      ? '<span class="badge bg-warning text-dark badge-role"><i class="bi bi-shield-lock-fill me-1"></i>Administrateur</span>'
      : '<span class="badge bg-info text-dark badge-role"><i class="bi bi-building me-1"></i>' + (user.entreprise_nom || 'Répondant') + '</span>';

    const adminLinks = `
      <li class="nav-item">
        <a class="nav-link ${activePage === 'admin' ? 'active' : ''}" href="admin.html">
          <i class="bi bi-speedometer2 me-1"></i>Dashboard
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link ${activePage === 'users' ? 'active' : ''}" href="users.html">
          <i class="bi bi-people-fill me-1"></i>Utilisateurs
        </a>
      </li>
      <li class="nav-item">
        <a class="nav-link ${activePage === 'surveys' ? 'active' : ''}" href="surveys.html">
          <i class="bi bi-card-checklist me-1"></i>Toutes les Enquêtes
        </a>
      </li>
    `;

    const repondantLinks = `
      <li class="nav-item">
        <a class="nav-link ${activePage === 'surveys' ? 'active' : ''}" href="surveys.html">
          <i class="bi bi-clipboard2-check-fill me-1"></i>Mes Enquêtes
        </a>
      </li>
    `;

    navPlaceholder.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-dark navbar-custom py-2">
        <div class="container-fluid px-lg-4">
          <a class="navbar-brand d-flex align-items-center" href="${isAdmin ? 'admin.html' : 'surveys.html'}">
            <i class="bi bi-clipboard-data-fill text-warning fs-4 me-2"></i>
            <span>Collecte Enquêtes</span>
          </a>
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav" aria-controls="mainNav" aria-expanded="false" aria-label="Menu">
            <span class="navbar-toggler-icon"></span>
          </button>
          
          <div class="collapse navbar-collapse" id="mainNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
              ${isAdmin ? adminLinks : repondantLinks}
            </ul>

            <div class="d-flex align-items-center gap-3">
              <div class="text-white text-end d-none d-md-block">
                <div class="fw-bold small">${user.prenom} ${user.nom}</div>
                <div>${roleBadge}</div>
              </div>

              <div class="dropdown">
                <button class="btn btn-outline-light dropdown-toggle d-flex align-items-center gap-2" type="button" id="userMenuBtn" data-bs-toggle="dropdown" aria-expanded="false">
                  <i class="bi bi-person-circle fs-5"></i>
                  <span class="d-md-none">${user.prenom}</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow border-0" aria-labelledby="userMenuBtn">
                  <li class="dropdown-header text-muted">
                    Connecté en tant que<br>
                    <strong class="text-dark">${user.email}</strong>
                  </li>
                  <li><hr class="dropdown-divider"></li>
                  <li>
                    <a class="dropdown-item ${activePage === 'profile' ? 'active' : ''}" href="profile.html">
                      <i class="bi bi-person-gear me-2"></i>Mon Profil & Sécurité
                    </a>
                  </li>
                  ${isAdmin ? `
                  <li>
                    <a class="dropdown-item" href="users.html">
                      <i class="bi bi-sliders me-2"></i>Gestion Utilisateurs
                    </a>
                  </li>
                  ` : ''}
                  <li><hr class="dropdown-divider"></li>
                  <li>
                    <a class="dropdown-item text-danger fw-semibold" href="#" id="btnLogoutAction">
                      <i class="bi bi-box-arrow-right me-2"></i>Déconnexion
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <div class="demo-banner text-center py-1">
        <i class="bi bi-info-circle-fill me-1"></i>
        <span><strong>Mode Démonstration Pédagogique</strong> — Données stockées localement via localStorage.</span>
      </div>
    `;

    // Attacher l'événement de déconnexion
    const logoutBtn = document.getElementById('btnLogoutAction');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        Auth.logout();
      });
    }
  }
};
