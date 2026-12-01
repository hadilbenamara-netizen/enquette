/**
 * Module de gestion des enquêtes et questionnaires dynamiques
 * Affichage des listes d'enquêtes avec statuts (à remplir, en cours, terminée, expirée)
 * Rendu du formulaire de questionnaire dynamique avec validation et persistance
 */

const SurveysManager = {
  // ================= LISTE DES ENQUÊTES (surveys.html) =================
  initSurveysList() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    this.renderSurveysHeader(user);
    this.renderSurveysList(user);
    this.setupFilterButtons(user);
  },

  renderSurveysHeader(user) {
    const headerEl = document.getElementById('surveysPageHeader');
    if (!headerEl) return;

    if (user.role === 'admin') {
      headerEl.innerHTML = `
        <div class="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <div>
            <h1 class="h3 fw-bold text-primary mb-1">Catalogue Général des Enquêtes</h1>
            <p class="text-muted mb-0">Vue superviseur : ensemble des enquêtes publiées et leur déploiement.</p>
          </div>
          <div>
            <a href="users.html" class="btn btn-primary-action">
              <i class="bi bi-shield-lock me-1"></i>Gérer les Droits d'Accès
            </a>
          </div>
        </div>
      `;
    } else {
      headerEl.innerHTML = `
        <div>
          <h1 class="h3 fw-bold text-primary mb-1">Enquêtes pour : ${user.entreprise_nom}</h1>
          <p class="text-muted mb-0">Consultez et répondez aux enquêtes officielles attribuées à votre entreprise.</p>
        </div>
      `;
    }
  },

  renderSurveysList(user, filterStatus = 'all') {
    const container = document.getElementById('surveysListContainer');
    const emptyState = document.getElementById('surveysEmptyState');
    if (!container) return;

    let enquetes = [];

    if (user.role === 'admin') {
      enquetes = Storage.getEnquetes();
    } else {
      // Filtrer les enquêtes attribuées à l'entreprise de l'utilisateur
      enquetes = Storage.getEnquetesForEntreprise(user.id_entreprise);
    }

    // Calculer les statuts pour chaque enquête
    const enrichedEnquetes = enquetes.map(enquete => {
      const statut = Storage.getEnqueteStatutForUser(enquete, user.id_utilisateur);
      const reponse = Storage.getReponse(enquete.id_enquete, user.id_utilisateur);
      const questionsCount = Storage.getQuestionsByEnquete(enquete.id_enquete).length;
      return {
        ...enquete,
        statut_reponse: statut,
        reponse: reponse,
        questionsCount
      };
    });

    // Mettre à jour les compteurs des badges de filtres
    this.updateFilterBadges(enrichedEnquetes);

    // Filtrer selon l'onglet actif
    let filteredList = enrichedEnquetes;
    if (filterStatus !== 'all') {
      filteredList = enrichedEnquetes.filter(e => e.statut_reponse === filterStatus);
    }

    if (filteredList.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.classList.remove('d-none');
      return;
    }

    if (emptyState) emptyState.classList.add('d-none');

    const today = new Date().toISOString().split('T')[0];

    container.innerHTML = filteredList.map(enquete => {
      const isExpired = enquete.date_limite && enquete.date_limite < today;
      let statusBadge = '';
      let actionBtn = '';

      switch (enquete.statut_reponse) {
        case 'a_remplir':
          statusBadge = '<span class="badge-status status-a-remplir"><i class="bi bi-circle"></i> À remplir</span>';
          actionBtn = `
            <a href="survey-form.html?id=${enquete.id_enquete}" class="btn btn-primary-action">
              <i class="bi bi-pencil-square me-1"></i>Remplir l'enquête
            </a>
          `;
          break;

        case 'en_cours':
          statusBadge = '<span class="badge-status status-en-cours"><i class="bi bi-hourglass-split"></i> En cours (Brouillon)</span>';
          actionBtn = `
            <a href="survey-form.html?id=${enquete.id_enquete}" class="btn btn-warning text-dark fw-semibold">
              <i class="bi bi-arrow-repeat me-1"></i>Continuer la saisie
            </a>
          `;
          break;

        case 'terminee':
          statusBadge = '<span class="badge-status status-terminee"><i class="bi bi-check-circle-fill"></i> Réponse soumise</span>';
          actionBtn = `
            <a href="survey-form.html?id=${enquete.id_enquete}" class="btn ${isExpired ? 'btn-outline-secondary' : 'btn-outline-success'}">
              <i class="bi bi-eye me-1"></i>${isExpired ? 'Consulter ma réponse' : 'Consulter / Modifier'}
            </a>
          `;
          break;

        case 'expiree':
          statusBadge = '<span class="badge-status status-expiree"><i class="bi bi-exclamation-triangle-fill"></i> Clôturée (Expirée)</span>';
          actionBtn = `
            <a href="survey-form.html?id=${enquete.id_enquete}" class="btn btn-outline-secondary">
              <i class="bi bi-lock-fill me-1"></i>Consulter (Verrouillée)
            </a>
          `;
          break;
      }

      // Formatage des dates
      const dateDebut = enquete.date_debut || 'Non définie';
      const dateLimite = enquete.date_limite || 'Sans limite';

      // Vérifier les droits d'accès attribués (pour vue admin)
      let adminInfo = '';
      if (user.role === 'admin') {
        const accesList = Storage.getAccesEnquetes().filter(a => Number(a.id_enquete) === Number(enquete.id_enquete) && Number(a.actif) === 1);
        adminInfo = `
          <div class="mt-2 pt-2 border-top d-flex align-items-center gap-2">
            <span class="badge bg-light text-dark border">
              <i class="bi bi-building me-1"></i>${accesList.length} entreprise(s) autorisée(s)
            </span>
            <span class="badge bg-light text-dark border">
              <i class="bi bi-question-circle me-1"></i>${enquete.questionsCount} questions
            </span>
          </div>
        `;
      }

      return `
        <div class="col-12 mb-3">
          <div class="card card-custom card-hover p-4">
            <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
              <div class="flex-grow-1">
                <div class="d-flex align-items-center gap-2 mb-1">
                  ${statusBadge}
                  <span class="text-muted small"><i class="bi bi-calendar-event me-1"></i>Date limite : <strong class="${isExpired ? 'text-danger' : 'text-dark'}">${dateLimite}</strong></span>
                </div>
                <h2 class="h5 fw-bold text-primary mb-1">${enquete.titre}</h2>
                <p class="text-muted mb-2">${enquete.description}</p>
                <div class="d-flex align-items-center gap-3 text-muted small">
                  <span><i class="bi bi-clock-history me-1"></i>Période : ${dateDebut} au ${dateLimite}</span>
                  <span><i class="bi bi-list-task me-1"></i>${enquete.questionsCount} question${enquete.questionsCount > 1 ? 's' : ''}</span>
                  ${enquete.reponse ? `<span><i class="bi bi-save me-1"></i>Dernière sauvegarde : ${enquete.reponse.date_enregistrement}</span>` : ''}
                </div>
              </div>
              <div class="d-flex align-items-center align-self-center mt-2 mt-md-0">
                ${actionBtn}
              </div>
            </div>
            ${adminInfo}
          </div>
        </div>
      `;
    }).join('');
  },

  updateFilterBadges(enquetes) {
    const countAll = enquetes.length;
    const countAremplir = enquetes.filter(e => e.statut_reponse === 'a_remplir').length;
    const countEnCours = enquetes.filter(e => e.statut_reponse === 'en_cours').length;
    const countTerminee = enquetes.filter(e => e.statut_reponse === 'terminee').length;
    const countExpiree = enquetes.filter(e => e.statut_reponse === 'expiree').length;

    const bAll = document.getElementById('badgeCountAll');
    const bAremplir = document.getElementById('badgeCountAremplir');
    const bEnCours = document.getElementById('badgeCountEnCours');
    const bTerminee = document.getElementById('badgeCountTerminee');
    const bExpiree = document.getElementById('badgeCountExpiree');

    if (bAll) bAll.textContent = countAll;
    if (bAremplir) bAremplir.textContent = countAremplir;
    if (bEnCours) bEnCours.textContent = countEnCours;
    if (bTerminee) bTerminee.textContent = countTerminee;
    if (bExpiree) bExpiree.textContent = countExpiree;
  },

  setupFilterButtons(user) {
    const filterButtons = document.querySelectorAll('[data-survey-filter]');
    filterButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const filter = btn.getAttribute('data-survey-filter');
        this.renderSurveysList(user, filter);
      });
    });
  },

  // ================= QUESTIONNAIRE DYNAMIQUE (survey-form.html) =================
  initSurveyForm() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    const urlParams = new URLSearchParams(window.location.search);
    const enqueteId = urlParams.get('id');

    if (!enqueteId) {
      window.location.href = 'surveys.html';
      return;
    }

    const enquete = Storage.getEnqueteById(enqueteId);
    if (!enquete) {
      alert("Enquête non trouvée.");
      window.location.href = 'surveys.html';
      return;
    }

    // Vérifier les droits d'accès si utilisateur répondant
    if (user.role === 'repondant') {
      const accesList = Storage.getAccesEnquetes();
      const hasAccess = accesList.some(a => 
        Number(a.id_entreprise) === Number(user.id_entreprise) && 
        Number(a.id_enquete) === Number(enquete.id_enquete) && 
        Number(a.actif) === 1
      );

      if (!hasAccess) {
        alert("Votre entreprise n'a pas accès à cette enquête.");
        window.location.href = 'surveys.html';
        return;
      }
    }

    const questions = Storage.getQuestionsByEnquete(enqueteId);
    const existingReponse = Storage.getReponse(enqueteId, user.id_utilisateur);

    const today = new Date().toISOString().split('T')[0];
    const isExpired = enquete.date_limite && enquete.date_limite < today;
    const isReadOnly = isExpired; // Après date limite, non modifiable (Cahier des charges p. 3)

    this.renderFormHeader(enquete, user, existingReponse, isExpired);
    this.renderDynamicQuestions(questions, existingReponse ? existingReponse.reponses : {}, isReadOnly);
    this.updateFormProgress(questions);

    // Écouter les modifications des champs pour mettre à jour la barre de progression
    const form = document.getElementById('dynamicSurveyForm');
    if (form && !isReadOnly) {
      form.addEventListener('change', () => this.updateFormProgress(questions));
      form.addEventListener('input', () => this.updateFormProgress(questions));

      // Bouton Brouillon
      const btnDraft = document.getElementById('btnSaveDraft');
      if (btnDraft) {
        btnDraft.addEventListener('click', (e) => {
          e.preventDefault();
          this.handleSaveSurvey(enquete.id_enquete, user.id_utilisateur, questions, 'brouillon');
        });
      }

      // Bouton Soumission définitive
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleSaveSurvey(enquete.id_enquete, user.id_utilisateur, questions, 'soumise');
      });
    }

    if (isReadOnly) {
      const actionsCard = document.getElementById('formActionsCard');
      if (actionsCard) {
        actionsCard.innerHTML = `
          <div class="alert alert-secondary d-flex align-items-center mb-0">
            <i class="bi bi-lock-fill fs-3 text-secondary me-3"></i>
            <div>
              <strong>Mode Consultation Seule</strong><br>
              Cette enquête est clôturée. Les réponses ne peuvent plus être modifiées.
            </div>
            <a href="surveys.html" class="btn btn-outline-dark ms-auto">
              <i class="bi bi-arrow-left me-1"></i>Retour aux enquêtes
            </a>
          </div>
        `;
      }
    }
  },

  renderFormHeader(enquete, user, existingReponse, isExpired) {
    document.getElementById('enqueteTitle').textContent = enquete.titre;
    document.getElementById('enqueteDescription').textContent = enquete.description;
    document.getElementById('enqueteDeadline').textContent = enquete.date_limite;
    document.getElementById('userCompanyBadge').textContent = user.entreprise_nom || 'Administrateur';

    const statusBadgeContainer = document.getElementById('enqueteStatusBadgeContainer');
    const deadlineNoticeContainer = document.getElementById('deadlineContainer');

    if (isExpired) {
      if (statusBadgeContainer) {
        statusBadgeContainer.innerHTML = '<span class="badge-status status-expiree"><i class="bi bi-lock-fill"></i> Clôturée (Expirée)</span>';
      }
      if (deadlineNoticeContainer) {
        deadlineNoticeContainer.innerHTML = `
          <div class="alert alert-danger d-flex align-items-center mb-4">
            <i class="bi bi-exclamation-triangle-fill fs-3 me-3"></i>
            <div>
              <strong>Date limite dépassée :</strong> La période de réponse pour cette enquête a pris fin le <strong>${enquete.date_limite}</strong>. 
              Le formulaire est verrouillé en lecture seule.
            </div>
          </div>
        `;
      }
    } else if (existingReponse && existingReponse.statut === 'soumise') {
      if (statusBadgeContainer) {
        statusBadgeContainer.innerHTML = '<span class="badge-status status-terminee"><i class="bi bi-check-circle-fill"></i> Soumise</span>';
      }
      if (deadlineNoticeContainer) {
        deadlineNoticeContainer.innerHTML = `
          <div class="alert alert-success d-flex align-items-center mb-4">
            <i class="bi bi-check-circle-fill fs-3 me-3"></i>
            <div>
              <strong>Réponse enregistrée :</strong> Vous avez déjà soumis cette enquête le <em>${existingReponse.date_enregistrement}</em>. 
              Vous pouvez encore ajuster vos réponses jusqu'à la date limite du <strong>${enquete.date_limite}</strong>.
            </div>
          </div>
        `;
      }
    } else if (existingReponse && existingReponse.statut === 'brouillon') {
      if (statusBadgeContainer) {
        statusBadgeContainer.innerHTML = '<span class="badge-status status-en-cours"><i class="bi bi-hourglass-split"></i> Brouillon en cours</span>';
      }
      if (deadlineNoticeContainer) {
        deadlineNoticeContainer.innerHTML = `
          <div class="alert alert-warning d-flex align-items-center mb-4">
            <i class="bi bi-info-circle-fill fs-3 me-3"></i>
            <div>
              <strong>Brouillon en mémoire :</strong> Vos réponses partielles ont été sauvegardées. N'oubliez pas de soumettre avant le <strong>${enquete.date_limite}</strong>.
            </div>
          </div>
        `;
      }
    } else {
      if (statusBadgeContainer) {
        statusBadgeContainer.innerHTML = '<span class="badge-status status-a-remplir"><i class="bi bi-circle"></i> À remplir</span>';
      }
    }
  },

  renderDynamicQuestions(questions, previousAnswers = {}, isReadOnly = false) {
    const container = document.getElementById('questionsListContainer');
    if (!container) return;

    if (questions.length === 0) {
      container.innerHTML = `<div class="alert alert-info">Aucune question n'est configurée pour cette enquête.</div>`;
      return;
    }

    container.innerHTML = questions.map((q, index) => {
      const qNum = index + 1;
      const qId = q.id_question;
      const isReq = Number(q.obligatoire) === 1;
      const savedVal = previousAnswers[qId] !== undefined ? previousAnswers[qId] : '';
      const disabledAttr = isReadOnly ? 'disabled' : '';

      let inputHtml = '';

      switch (q.type_question) {
        // 1. Texte court
        case 'texte_court':
          inputHtml = `
            <input type="text" class="form-control" name="q_${qId}" id="q_${qId}" 
              value="${this.escapeHtml(savedVal)}" 
              maxlength="${q.max_length || 150}" 
              placeholder="Votre réponse..." 
              ${isReq ? 'data-required="true"' : ''} 
              ${disabledAttr}>
            ${q.max_length ? `<div class="form-text">Maximum ${q.max_length} caractères.</div>` : ''}
          `;
          break;

        // 2. Nombre / montant
        case 'nombre':
          inputHtml = `
            <input type="number" class="form-control" name="q_${qId}" id="q_${qId}" 
              value="${savedVal !== '' ? savedVal : ''}" 
              min="${q.min !== undefined ? q.min : ''}" 
              max="${q.max !== undefined ? q.max : ''}" 
              placeholder="Ex: 1500" 
              ${isReq ? 'data-required="true"' : ''} 
              ${disabledAttr}>
            ${q.aide ? `<div class="form-text">${q.aide}</div>` : ''}
          `;
          break;

        // 3. Date
        case 'date':
          inputHtml = `
            <input type="date" class="form-control" name="q_${qId}" id="q_${qId}" 
              value="${savedVal || ''}" 
              ${isReq ? 'data-required="true"' : ''} 
              ${disabledAttr}>
          `;
          break;

        // 4. Choix unique (Radio buttons)
        case 'choix_unique': {
          const optionsList = q.options || [];
          inputHtml = `
            <div class="mt-2">
              ${optionsList.map((opt, oIndex) => {
                const optId = `q_${qId}_opt_${oIndex}`;
                const checked = savedVal === opt ? 'checked' : '';
                return `
                  <div class="form-check mb-2">
                    <input class="form-check-input" type="radio" name="q_${qId}" id="${optId}" value="${opt}" ${checked} ${isReq ? 'data-required="true"' : ''} ${disabledAttr}>
                    <label class="form-check-label" for="${optId}">${opt}</label>
                  </div>
                `;
              }).join('')}
            </div>
          `;
          break;
        }

        // 5. Choix multiple (Checkboxes)
        case 'choix_multiple': {
          const multiOptions = q.options || [];
          const selectedArray = Array.isArray(savedVal) ? savedVal : [];
          inputHtml = `
            <div class="mt-2" data-multi-required="${isReq}">
              ${multiOptions.map((opt, oIndex) => {
                const chkId = `q_${qId}_chk_${oIndex}`;
                const checked = selectedArray.includes(opt) ? 'checked' : '';
                return `
                  <div class="form-check mb-2">
                    <input class="form-check-input q-checkbox-${qId}" type="checkbox" name="q_${qId}[]" id="${chkId}" value="${opt}" ${checked} ${disabledAttr}>
                    <label class="form-check-label" for="${chkId}">${opt}</label>
                  </div>
                `;
              }).join('')}
            </div>
            ${isReq ? `<div class="form-text text-muted">Veuillez cocher au moins une option.</div>` : ''}
          `;
          break;
        }

        // 6. Texte long (Textarea)
        case 'texte_long':
          inputHtml = `
            <textarea class="form-control" name="q_${qId}" id="q_${qId}" rows="4" 
              maxlength="${q.max_length || 500}" 
              placeholder="Saisissez vos explications détaillées ici..." 
              ${isReq ? 'data-required="true"' : ''} 
              ${disabledAttr}>${this.escapeHtml(savedVal)}</textarea>
            <div class="d-flex justify-content-between form-text">
              <span>${q.aide || ''}</span>
              <span id="charCount_${qId}">${savedVal ? savedVal.length : 0} / ${q.max_length || 500} caractères</span>
            </div>
          `;
          break;
      }

      return `
        <div class="question-card ${isReq ? 'required' : ''}" id="question_wrapper_${qId}">
          <div class="d-flex align-items-start mb-2">
            <span class="question-number">${qNum}</span>
            <div class="flex-grow-1">
              <label class="question-title mb-1 d-block" for="q_${qId}">
                ${q.libelle}
                ${isReq ? '<span class="text-danger fw-bold ms-1" title="Champ obligatoire">*</span>' : '<span class="text-muted small fw-normal ms-1">(Optionnel)</span>'}
              </label>
              ${q.aide && q.type_question !== 'nombre' && q.type_question !== 'texte_long' ? `<div class="text-muted small mb-2">${q.aide}</div>` : ''}
            </div>
          </div>
          <div class="ms-4">
            ${inputHtml}
            <div class="invalid-feedback d-none" id="error_q_${qId}">Ce champ est obligatoire.</div>
          </div>
        </div>
      `;
    }).join('');

    // Listener de décompte de caractères sur les textareas
    questions.filter(q => q.type_question === 'texte_long').forEach(q => {
      const textarea = document.getElementById(`q_${q.id_question}`);
      const counter = document.getElementById(`charCount_${q.id_question}`);
      if (textarea && counter) {
        textarea.addEventListener('input', () => {
          counter.textContent = `${textarea.value.length} / ${q.max_length || 500} caractères`;
        });
      }
    });
  },

  updateFormProgress(questions) {
    const total = questions.length;
    if (total === 0) return;

    let filledCount = 0;

    questions.forEach(q => {
      const qId = q.id_question;
      if (q.type_question === 'choix_multiple') {
        const checked = document.querySelectorAll(`.q-checkbox-${qId}:checked`);
        if (checked.length > 0) filledCount++;
      } else if (q.type_question === 'choix_unique') {
        const radio = document.querySelector(`input[name="q_${qId}"]:checked`);
        if (radio) filledCount++;
      } else {
        const input = document.getElementById(`q_${qId}`);
        if (input && input.value.trim() !== '') filledCount++;
      }
    });

    const percent = Math.round((filledCount / total) * 100);
    const progressBar = document.getElementById('surveyProgressBar');
    const progressText = document.getElementById('surveyProgressText');

    if (progressBar) {
      progressBar.style.width = `${percent}%`;
      progressBar.setAttribute('aria-valuenow', percent);
    }
    if (progressText) {
      progressText.textContent = `${percent}% complété (${filledCount}/${total} questions)`;
    }
  },

  extractFormData(questions) {
    const answers = {};
    questions.forEach(q => {
      const qId = q.id_question;
      if (q.type_question === 'choix_multiple') {
        const checkedBoxes = Array.from(document.querySelectorAll(`.q-checkbox-${qId}:checked`)).map(c => c.value);
        answers[qId] = checkedBoxes;
      } else if (q.type_question === 'choix_unique') {
        const checkedRadio = document.querySelector(`input[name="q_${qId}"]:checked`);
        answers[qId] = checkedRadio ? checkedRadio.value : '';
      } else {
        const input = document.getElementById(`q_${qId}`);
        answers[qId] = input ? input.value.trim() : '';
      }
    });
    return answers;
  },

  validateRequiredFields(questions, answers) {
    let isValid = true;
    let firstErrorEl = null;

    questions.forEach(q => {
      const qId = q.id_question;
      const isReq = Number(q.obligatoire) === 1;
      const errEl = document.getElementById(`error_q_${qId}`);
      const cardEl = document.getElementById(`question_wrapper_${qId}`);

      if (errEl) errEl.classList.add('d-none');
      if (cardEl) cardEl.classList.remove('border-danger');

      if (!isReq) return;

      let fieldEmpty = false;

      if (q.type_question === 'choix_multiple') {
        const vals = answers[qId];
        if (!vals || !Array.isArray(vals) || vals.length === 0) {
          fieldEmpty = true;
        }
      } else if (q.type_question === 'choix_unique') {
        if (!answers[qId]) {
          fieldEmpty = true;
        }
      } else {
        if (!answers[qId] || answers[qId].toString().trim() === '') {
          fieldEmpty = true;
        }
      }

      if (fieldEmpty) {
        isValid = false;
        if (errEl) {
          errEl.textContent = "Ce champ obligatoire doit être renseigné.";
          errEl.classList.remove('d-none');
        }
        if (cardEl) {
          cardEl.classList.add('border-danger');
          if (!firstErrorEl) firstErrorEl = cardEl;
        }
      }
    });

    if (firstErrorEl) {
      firstErrorEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    return isValid;
  },

  handleSaveSurvey(enqueteId, userId, questions, statut) {
    const answers = this.extractFormData(questions);

    // Si soumission définitive, valider tous les champs obligatoires
    if (statut === 'soumise') {
      const isValid = this.validateRequiredFields(questions, answers);
      if (!isValid) {
        if (window.Swal) {
          Swal.fire({
            icon: 'warning',
            title: 'Formulaire incomplet',
            text: 'Veuillez remplir tous les champs obligatoires signalés en rouge avant de soumettre l’enquête.'
          });
        } else {
          alert('Veuillez remplir tous les champs obligatoires avant de soumettre l’enquête.');
        }
        return;
      }
    }

    // Sauvegarde dans localStorage via Storage
    Storage.saveReponse(enqueteId, userId, answers, statut);

    const isDraft = statut === 'brouillon';
    const title = isDraft ? 'Brouillon enregistré !' : 'Enquête soumise avec succès !';
    const text = isDraft 
      ? 'Vos réponses ont été sauvegardées. Vous pouvez reprendre la saisie à tout moment avant l’échéance.'
      : 'Votre questionnaire a été transmis. Vous pourrez modifier vos réponses jusqu’à la date limite.';

    if (window.Swal) {
      Swal.fire({
        icon: 'success',
        title: title,
        text: text,
        confirmButtonColor: '#2878C8',
        confirmButtonText: 'Retour aux enquêtes'
      }).then(() => {
        window.location.href = 'surveys.html';
      });
    } else {
      alert(`${title}\n${text}`);
      window.location.href = 'surveys.html';
    }
  },

  escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
};
