/**
 * Module de gestion des utilisateurs et des droits d'accès
 * Administrateur: Listing, Recherche, Création, Modification, Suppression, Attribution des droits
 */

const UsersManager = {
  // ================= LISTE DES UTILISATEURS (users.html) =================
  initUsersList() {
    this.renderUsersTable();
    this.setupSearchAndFilters();
    this.populateCompanyFilter();
  },

  renderUsersTable(filterText = '', roleFilter = '', companyFilter = '') {
    const tableBody = document.getElementById('usersTableBody');
    const countBadge = document.getElementById('usersCountBadge');
    if (!tableBody) return;

    let users = Storage.getUtilisateurs();
    const entreprises = Storage.getEntreprises();

    // Filtres
    if (filterText.trim()) {
      const q = filterText.toLowerCase().trim();
      users = users.filter(u => 
        (u.nom && u.nom.toLowerCase().includes(q)) ||
        (u.prenom && u.prenom.toLowerCase().includes(q)) ||
        (u.email && u.email.toLowerCase().includes(q)) ||
        (u.identifiant && u.identifiant.toLowerCase().includes(q))
      );
    }

    if (roleFilter) {
      users = users.filter(u => u.role === roleFilter);
    }

    if (companyFilter) {
      users = users.filter(u => Number(u.id_entreprise) === Number(companyFilter));
    }

    if (countBadge) {
      countBadge.textContent = `${users.length} utilisateur${users.length > 1 ? 's' : ''}`;
    }

    if (users.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="7" class="text-center py-4 text-muted">
            <i class="bi bi-search fs-3 d-block mb-2"></i>
            Aucun utilisateur trouvé correspondant à vos critères.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = users.map(user => {
      const entreprise = user.id_entreprise 
        ? entreprises.find(e => Number(e.id_entreprise) === Number(user.id_entreprise))
        : null;

      const entrepriseLabel = entreprise ? entreprise.raison_sociale : '<span class="text-muted fst-italic">Plateforme (Admin)</span>';
      
      const roleBadge = user.role === 'admin'
        ? '<span class="badge bg-primary"><i class="bi bi-shield-lock me-1"></i>Admin</span>'
        : '<span class="badge bg-secondary"><i class="bi bi-person me-1"></i>Répondant</span>';

      const statusBadge = Number(user.actif) === 1
        ? '<span class="badge bg-success-subtle text-success border border-success"><i class="bi bi-check-circle me-1"></i>Actif</span>'
        : '<span class="badge bg-danger-subtle text-danger border border-danger"><i class="bi bi-x-circle me-1"></i>Inactif</span>';

      return `
        <tr>
          <td>
            <div class="fw-bold text-primary">${user.identifiant}</div>
            <small class="text-muted">Créé le ${user.date_creation || '2026-01-01'}</small>
          </td>
          <td>
            <strong>${user.nom.toUpperCase()}</strong> ${user.prenom}
          </td>
          <td>
            <a href="mailto:${user.email}" class="text-decoration-none">${user.email}</a>
          </td>
          <td>${entrepriseLabel}</td>
          <td>${roleBadge}</td>
          <td>${statusBadge}</td>
          <td class="text-end">
            <div class="btn-group btn-group-sm">
              <a href="user.html?id=${user.id_utilisateur}" class="btn btn-outline-info" title="Consulter et droits d'accès">
                <i class="bi bi-eye"></i>
              </a>
              <a href="add-user.html?id=${user.id_utilisateur}" class="btn btn-outline-primary" title="Modifier">
                <i class="bi bi-pencil"></i>
              </a>
              <button class="btn btn-outline-danger" onclick="UsersManager.confirmDelete(${user.id_utilisateur}, '${user.identifiant}')" title="Supprimer" ${user.identifiant === 'admin' ? 'disabled' : ''}>
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  setupSearchAndFilters() {
    const searchInput = document.getElementById('searchUserInput');
    const roleSelect = document.getElementById('filterRoleSelect');
    const companySelect = document.getElementById('filterCompanySelect');

    const update = () => {
      const q = searchInput ? searchInput.value : '';
      const r = roleSelect ? roleSelect.value : '';
      const c = companySelect ? companySelect.value : '';
      this.renderUsersTable(q, r, c);
    };

    if (searchInput) searchInput.addEventListener('input', update);
    if (roleSelect) roleSelect.addEventListener('change', update);
    if (companySelect) companySelect.addEventListener('change', update);
  },

  populateCompanyFilter() {
    const companySelect = document.getElementById('filterCompanySelect');
    if (!companySelect) return;

    const entreprises = Storage.getEntreprises();
    let entrepriseSelectOptions = '<option value="">Toutes les entreprises</option>';
    entreprises.forEach(e => {
      entrepriseSelectOptions += `<option value="${e.id_entreprise}">${e.raison_sociale}</option>`;
    });
    companySelect.innerHTML = entrepriseSelectOptions;
  },

  confirmDelete(id, identifiant) {
    if (identifiant === 'admin') {
      alert("Le compte super-administrateur ne peut pas être supprimé.");
      return;
    }

    if (window.Swal) {
      Swal.fire({
        title: 'Confirmer la suppression ?',
        text: `Êtes-vous sûr de vouloir supprimer l'utilisateur "${identifiant}" ? Cette action est irréversible dans la maquette.`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#DC3545',
        cancelButtonColor: '#6C757D',
        confirmButtonText: 'Oui, supprimer',
        cancelButtonText: 'Annuler'
      }).then((result) => {
        if (result.isConfirmed) {
          Storage.deleteUtilisateur(id);
          Swal.fire('Supprimé !', `L'utilisateur ${identifiant} a été supprimé.`, 'success');
          this.renderUsersTable();
        }
      });
    } else {
      if (confirm(`Confirmez-vous la suppression de l'utilisateur ${identifiant} ?`)) {
        Storage.deleteUtilisateur(id);
        alert(`L'utilisateur ${identifiant} a été supprimé.`);
        this.renderUsersTable();
      }
    }
  },

  // ================= FORMULAIRE AJOUT / MODIF (add-user.html) =================
  initUserForm() {
    this.populateCompanyDropdown();
    
    // Détecter si on est en mode édition
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('id');

    const titleEl = document.getElementById('formTitle');
    const submitBtn = document.getElementById('btnSubmitUser');
    const roleSelect = document.getElementById('userRole');
    const entrepriseGroup = document.getElementById('entrepriseGroup');
    const passwordHelp = document.getElementById('passwordHelp');
    const passwordInput = document.getElementById('userPassword');

    // Basculer l'affichage du champ entreprise selon le rôle
    if (roleSelect && entrepriseGroup) {
      roleSelect.addEventListener('change', () => {
        if (roleSelect.value === 'repondant') {
          entrepriseGroup.classList.remove('d-none');
          document.getElementById('userEntreprise').required = true;
        } else {
          entrepriseGroup.classList.add('d-none');
          document.getElementById('userEntreprise').required = false;
        }
      });
    }

    if (userId) {
      const user = Storage.getUtilisateurById(userId);
      if (user) {
        if (titleEl) titleEl.textContent = `Modifier l'utilisateur : ${user.identifiant}`;
        if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-check2-circle me-1"></i>Enregistrer les modifications';
        
        document.getElementById('userId').value = user.id_utilisateur;
        document.getElementById('userIdentifiant').value = user.identifiant;
        document.getElementById('userNom').value = user.nom;
        document.getElementById('userPrenom').value = user.prenom;
        document.getElementById('userEmail').value = user.email;
        document.getElementById('userRole').value = user.role;
        document.getElementById('userActif').checked = Number(user.actif) === 1;

        if (user.id_entreprise) {
          document.getElementById('userEntreprise').value = user.id_entreprise;
          entrepriseGroup.classList.remove('d-none');
        } else {
          entrepriseGroup.classList.add('d-none');
        }

        if (passwordHelp) passwordHelp.classList.remove('d-none');
        if (passwordInput) passwordInput.required = false;
      }
    }

    // Gestion de la soumission du formulaire
    const form = document.getElementById('userForm');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.saveUserFromForm();
      });
    }
  },

  populateCompanyDropdown() {
    const select = document.getElementById('userEntreprise');
    if (!select) return;

    const entreprises = Storage.getEntreprises();
    select.innerHTML = '<option value="">-- Sélectionner une entreprise --</option>' +
      entreprises.map(e => `<option value="${e.id_entreprise}">${e.raison_sociale} (${e.matricule_fiscal})</option>`).join('');
  },

  saveUserFromForm() {
    const id = document.getElementById('userId').value;
    const identifiant = document.getElementById('userIdentifiant').value.trim();
    const nom = document.getElementById('userNom').value.trim();
    const prenom = document.getElementById('userPrenom').value.trim();
    const email = document.getElementById('userEmail').value.trim();
    const motDePasse = document.getElementById('userPassword').value;
    const role = document.getElementById('userRole').value;
    const entrepriseId = document.getElementById('userEntreprise').value;
    const actif = document.getElementById('userActif').checked ? 1 : 0;

    // Validation des champs obligatoires
    if (!identifiant || !nom || !prenom || !email || !role) {
      this.showFeedback('Veuillez remplir tous les champs obligatoires.', 'danger');
      return;
    }

    // Validation regex email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      this.showFeedback("Veuillez saisir une adresse e-mail valide (ex: contact@domaine.com).", 'danger');
      return;
    }

    // Validation entreprise obligatoire pour répondant
    if (role === 'repondant' && !entrepriseId) {
      this.showFeedback("Veuillez associer une entreprise pour un compte répondant.", 'danger');
      return;
    }

    // Validation unicité identifiant / email
    const users = Storage.getUtilisateurs();
    const existingUsername = users.find(u => u.identifiant.toLowerCase() === identifiant.toLowerCase() && Number(u.id_utilisateur) !== Number(id));
    if (existingUsername) {
      this.showFeedback("Cet identifiant est déjà utilisé par un autre compte.", 'danger');
      return;
    }

    const existingEmail = users.find(u => u.email.toLowerCase() === email.toLowerCase() && Number(u.id_utilisateur) !== Number(id));
    if (existingEmail) {
      this.showFeedback("Cette adresse e-mail est déjà associée à un autre compte.", 'danger');
      return;
    }

    const payload = {
      identifiant,
      nom,
      prenom,
      email,
      role,
      id_entreprise: role === 'repondant' ? Number(entrepriseId) : null,
      actif
    };

    if (id) {
      payload.id_utilisateur = Number(id);
      if (motDePasse) {
        payload.mot_de_passe = motDePasse;
      }
    } else {
      if (!motDePasse) {
        this.showFeedback("Le mot de passe est obligatoire pour la création d'un utilisateur.", 'danger');
        return;
      }
      payload.mot_de_passe = motDePasse;
    }

    Storage.saveUtilisateur(payload);

    if (window.Swal) {
      Swal.fire({
        icon: 'success',
        title: id ? 'Utilisateur modifié !' : 'Utilisateur créé !',
        text: `Le compte ${identifiant} a été enregistré avec succès.`,
        timer: 1800,
        showConfirmButton: false
      }).then(() => {
        window.location.href = 'users.html';
      });
    } else {
      alert("Utilisateur enregistré avec succès.");
      window.location.href = 'users.html';
    }
  },

  showFeedback(message, type = 'info') {
    const feedbackEl = document.getElementById('formFeedback');
    if (feedbackEl) {
      feedbackEl.className = `alert alert-${type} d-block`;
      feedbackEl.innerHTML = `<i class="bi bi-exclamation-triangle-fill me-2"></i>${message}`;
      feedbackEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      alert(message);
    }
  },

  // ================= FICHE UTILISATEUR & DROITS D'ACCÈS (user.html) =================
  initUserDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('id');

    if (!userId) {
      window.location.href = 'users.html';
      return;
    }

    const user = Storage.getUtilisateurById(userId);
    if (!user) {
      alert("Utilisateur introuvable.");
      window.location.href = 'users.html';
      return;
    }

    const entreprise = user.id_entreprise ? Storage.getEntrepriseById(user.id_entreprise) : null;

    // Remplir les informations utilisateur
    document.getElementById('userNameHeader').textContent = `${user.prenom} ${user.nom}`;
    document.getElementById('userIdentifiantBadge').textContent = user.identifiant;
    document.getElementById('userFullName').textContent = `${user.nom.toUpperCase()} ${user.prenom}`;
    document.getElementById('userEmail').textContent = user.email;
    document.getElementById('userRole').innerHTML = user.role === 'admin' 
      ? '<span class="badge bg-primary">Administrateur</span>' 
      : '<span class="badge bg-secondary">Répondant</span>';
    document.getElementById('userStatus').innerHTML = Number(user.actif) === 1 
      ? '<span class="badge bg-success">Actif</span>' 
      : '<span class="badge bg-danger">Inactif</span>';
    document.getElementById('userDateCreation').textContent = user.date_creation || 'Non renseignée';
    document.getElementById('editUserLink').href = `add-user.html?id=${user.id_utilisateur}`;

    // Section Entreprise & Droits d'accès
    const companySection = document.getElementById('companySection');
    const accessSection = document.getElementById('accessSection');

    if (user.role === 'admin') {
      if (companySection) companySection.classList.add('d-none');
      if (accessSection) {
        accessSection.innerHTML = `
          <div class="alert alert-info">
            <i class="bi bi-shield-check fs-4 me-2"></i>
            Ce compte est un administrateur de la plateforme. Il a accès à toutes les enquêtes et données par défaut.
          </div>
        `;
      }
    } else if (entreprise) {
      document.getElementById('companyRaisonSociale').textContent = entreprise.raison_sociale;
      document.getElementById('companyMatricule').textContent = entreprise.matricule_fiscal;
      document.getElementById('companyAdresse').textContent = entreprise.adresse;
      document.getElementById('companyContact').textContent = `${entreprise.email} | ${entreprise.telephone}`;

      this.renderAccessTable(entreprise.id_entreprise);
    } else {
      if (companySection) {
        companySection.innerHTML = `<div class="alert alert-warning">Aucune entreprise rattachée à ce compte répondant.</div>`;
      }
    }
  },

  renderAccessTable(entrepriseId) {
    const container = document.getElementById('accessTableBody');
    if (!container) return;

    const allEnquetes = Storage.getEnquetes();
    const allAcces = Storage.getAccesEnquetes();

    container.innerHTML = allEnquetes.map(enquete => {
      const accessObj = allAcces.find(a => Number(a.id_entreprise) === Number(entrepriseId) && Number(a.id_enquete) === Number(enquete.id_enquete));
      const hasAccess = accessObj && Number(accessObj.actif) === 1;

      return `
        <tr>
          <td>
            <strong>${enquete.titre}</strong>
            <div class="small text-muted">${enquete.description.substring(0, 80)}...</div>
          </td>
          <td>
            <span class="badge ${enquete.statut === 'active' ? 'bg-success' : 'bg-secondary'}">
              ${enquete.statut}
            </span>
          </td>
          <td>
            <small>Limite: ${enquete.date_limite}</small>
          </td>
          <td class="text-center">
            <div class="form-check form-switch d-inline-block">
              <input class="form-check-input" type="checkbox" role="switch" 
                id="switch_enq_${enquete.id_enquete}" 
                ${hasAccess ? 'checked' : ''}
                onchange="UsersManager.toggleEnqueteAccess(${entrepriseId}, ${enquete.id_enquete}, this.checked)">
              <label class="form-check-label small" for="switch_enq_${enquete.id_enquete}">
                ${hasAccess ? '<span class="text-success fw-bold">Autorisé</span>' : '<span class="text-muted">Non attribué</span>'}
              </label>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  toggleEnqueteAccess(entrepriseId, enqueteId, isChecked) {
    Storage.setAcces(entrepriseId, enqueteId, isChecked);
    this.renderAccessTable(entrepriseId);

    // Feedback discret
    const toastMsg = isChecked ? "Accès à l'enquête attribué avec succès." : "Accès retiré.";
    if (window.Swal) {
      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: toastMsg,
        showConfirmButton: false,
        timer: 1500
      });
    }
  }
};
