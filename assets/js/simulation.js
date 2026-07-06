/* ============================================
   NutriVerse — Clinical Case Simulator Logic
   ============================================ */

const Simulation = {
  currentCase: null,
  activeQuizIndex: 0,
  quizScore: 0,
  answersSelected: [],
  soapTab: 'S', // Active SOAP note section

  // Case templates data bank
  CASES: {
    diabetes: {
      title: 'Diabetes Mellitus Type 2 (Insulin Resistance)',
      icon: '🩸',
      difficulty: {
        beginner: {
          name: 'Ahmed Raza', age: 48, gender: 'Male', weight: 92, height: 175,
          complaint: 'Complains of frequent urination, extreme thirst, and fatigue during the day.',
          history: 'Sedentary desk job. Family history of Type 2 Diabetes (father). Diagnosed 2 months ago, struggling with dietary changes.',
          meds: 'Metformin 500mg BID',
          lifestyle: 'Eats fast food 4x/week, drinks 3 cups of sweetened tea daily. No structured exercise.',
          labs: [
            { test: 'Fasting Blood Glucose', value: 168, unit: 'mg/dL', ref: '70 - 100', flag: 'high' },
            { test: 'HbA1c', value: 8.2, unit: '%', ref: '4.0 - 5.6', flag: 'high' },
            { test: 'Total Cholesterol', value: 215, unit: 'mg/dL', ref: '< 200', flag: 'high' },
            { test: 'Triglycerides', value: 195, unit: 'mg/dL', ref: '< 150', flag: 'high' }
          ],
          quiz: [
            {
              question: 'Which of the following macronutrient distributions is most appropriate for this patient?',
              options: [
                'Carbohydrates 65%, Protein 15%, Fat 20%',
                'Carbohydrates 45%, Protein 20%, Fat 35% (focusing on low glycemic Index complex carbs)',
                'Carbohydrates 10%, Protein 30%, Fat 60%',
                'Carbohydrates 30%, Protein 40%, Fat 30%'
              ],
              answer: 1,
              explanation: 'A moderate carbohydrate diet (40-45%) focusing on high fiber, low GI foods is clinical best practice to manage glycemic excursions without elevating blood lipids.'
            },
            {
              question: 'What is the target HbA1c level for most adult patients with Type 2 Diabetes according to clinical standards?',
              options: [
                'Under 5.5%',
                'Under 6.0%',
                'Under 7.0%',
                'Under 8.0%'
              ],
              answer: 2,
              explanation: 'The general target for non-pregnant adults with diabetes is < 7.0% to minimize microvascular and macrovascular complications.'
            },
            {
              question: 'Which food recommendation is best suited to control postprandial glucose levels?',
              options: [
                'Replacing white rice with brown rice or whole-wheat Roti, paired with fiber-rich lentils and salad',
                'Drinking fruit juices instead of eating whole fruits',
                'Replacing butter with margarine in all cooking',
                'Consuming honey instead of white sugar'
              ],
              answer: 0,
              explanation: 'Complex carbohydrates combined with dietary fiber (such as whole grains and vegetables) slow down glucose absorption, preventing sharp spikes in blood sugar.'
            },
            {
              question: 'What mechanism of Metformin is relevant to the diet plan?',
              options: [
                'It increases renal glucose excretion, requiring increased sodium intake',
                'It improves insulin sensitivity and reduces hepatic glucose output',
                'It decreases fat oxidation, requiring a fat-free diet',
                'It causes severe hypoglycemia, requiring frequent candy snacks'
              ],
              answer: 1,
              explanation: 'Metformin improves insulin sensitivity and reduces glucose production by the liver. Hypoglycemic risk is low, so frequent snacking on simple sugars is counter-productive.'
            },
            {
              question: 'Which of the following constitutes a valid PES diagnostic statement for this patient?',
              options: [
                'Diabetes related to high intake of sweets',
                'Excessive carbohydrate intake related to lack of dietary knowledge as evidenced by HbA1c of 8.2% and high Fasting Glucose',
                'Patient has high blood glucose due to sedentary lifestyle',
                'Inadequate diet related to Metformin use'
              ],
              answer: 1,
              explanation: 'A PES statement must format: Problem (Excessive carb intake) related to Etiology (lack of knowledge) as evidenced by Signs/Symptoms (HbA1c 8.2%).'
            }
          ],
          intervention: [
            'Restrict simple sugars, sweetened drinks, and refined carbs',
            'Incorporate low glycemic index grains (oats, barley, whole-wheat)',
            'Distribute carbohydrate servings evenly across 3 meals and 1 snack',
            'Achieve a modest 500 kcal deficit to promote 0.5kg weekly weight loss',
            'Advise 150 minutes of moderate-intensity walking weekly'
          ]
        }
      }
    },
    hypertension: {
      title: 'Essential Hypertension (High Blood Pressure)',
      icon: '❤️',
      difficulty: {
        beginner: {
          name: 'Fatima Noor', age: 39, gender: 'Female', weight: 81, height: 162,
          complaint: 'Struggling with recurrent morning headaches, occasional dizziness, and mild ankle swelling.',
          history: 'School teacher. Consistently high blood pressure readings at clinical checkups (around 145/95 mmHg). Diet high in processed foods.',
          meds: 'Lisinopril 10mg QD',
          lifestyle: 'Relies heavily on canned gravies and pickles. Rarely cooks fresh meals. No routine physical activity.',
          labs: [
            { test: 'Systolic Blood Pressure', value: 148, unit: 'mmHg', ref: '90 - 120', flag: 'high' },
            { test: 'Diastolic Blood Pressure', value: 96, unit: 'mmHg', ref: '60 - 80', flag: 'high' },
            { test: 'Serum Sodium', value: 144, unit: 'mEq/L', ref: '135 - 145', flag: 'normal' },
            { test: 'Serum Potassium', value: 3.4, unit: 'mEq/L', ref: '3.5 - 5.0', flag: 'low' }
          ],
          quiz: [
            {
              question: 'Which dietary pattern is clinically proven and recommended for reducing blood pressure?',
              options: [
                'Keto Diet',
                'DASH Diet (Dietary Approaches to Stop Hypertension)',
                'Carnivore Diet',
                'Intermittent Fasting 20:4'
              ],
              answer: 1,
              explanation: 'The DASH diet emphasizes potassium, calcium, magnesium, and fiber-rich foods, and limits sodium and saturated fats, showing major clinical efficacy in lowering blood pressure.'
            },
            {
              question: 'What is the recommended daily sodium limit for managing hypertension clinically?',
              options: [
                'Under 1,500 mg',
                'Under 2,300 mg',
                'Under 3,000 mg',
                'Under 4,000 mg'
              ],
              answer: 0,
              explanation: 'While 2,300 mg is the standard limit for healthy adults, the American Heart Association recommends restricting sodium to < 1,500 mg for individuals with hypertension.'
            },
            {
              question: 'Why is potassium deficiency (3.4 mEq/L) critical in this patient\'s case?',
              options: [
                'Potassium causes water retention and swelling',
                'Potassium helps blunt the effects of sodium and relaxes blood vessel walls',
                'Potassium reduces the absorption of blood pressure medications',
                'Potassium causes blood sugar to crash'
              ],
              answer: 1,
              explanation: 'A higher potassium intake helps excrete sodium in urine and relaxes blood vessels, aiding blood pressure control.'
            },
            {
              question: 'Which local Pakistani food should this patient avoid due to high sodium content?',
              options: [
                'Plain yogurt (Dahi)',
                'Homemade Dal (lentils) without added table salt',
                'Commercial pickles (Achar) and packaged spice mixes (Shan/National)',
                'Boiled brown rice'
              ],
              answer: 2,
              explanation: 'Packaged spices, commercial gravies, pickles, and chutneys are extremely high in sodium and must be restricted.'
            },
            {
              question: 'How much weight loss is estimated to reduce systolic blood pressure by 1 mmHg?',
              options: [
                'Every 1 kg weight loss',
                'Every 5 kg weight loss',
                'Every 10 kg weight loss',
                'Weight loss has no correlation to blood pressure'
              ],
              answer: 0,
              explanation: 'Clinical studies show that for every 1 kg (2.2 lbs) of weight loss, systolic blood pressure is expected to drop by approximately 1 mmHg.'
            }
          ],
          intervention: [
            'Adopt the DASH dietary pattern (fruits, vegetables, low-fat dairy)',
            'Restrict daily sodium intake to less than 1500 mg',
            'Incorporate potassium-rich foods (bananas, potatoes, spinach)',
            'Reduce intake of saturated fats and processed foods',
            'Encourage brisk walking 30 minutes, 5 days per week'
          ]
        }
      }
    }
  },

  /**
   * Initialize Clinical Simulation module
   */
  init() {
    this.bindCaseControls();
    this.bindSOAPTabs();
    this.bindPESForm();
    this.loadSavedNotesList();
  },

  /**
   * Bind Generate Case controls
   */
  bindCaseControls() {
    const genBtn = document.getElementById('generateCaseBtn');
    if (!genBtn) return;

    genBtn.addEventListener('click', () => {
      const caseType = document.getElementById('simCaseType').value;
      const difficulty = document.getElementById('simDifficulty').value;

      this.generateCase(caseType, difficulty);
    });
  },

  /**
   * Load and render selected patient case
   */
  generateCase(type, diff) {
    const genBtn = document.getElementById('generateCaseBtn');
    if (genBtn) {
      genBtn.classList.add('loading');
      genBtn.disabled = true;
    }

    // Simulate clinical load delay
    setTimeout(() => {
      if (genBtn) {
        genBtn.classList.remove('loading');
        genBtn.disabled = false;
      }

      // Check template existence
      const rootCase = this.CASES[type];
      if (!rootCase || !rootCase.difficulty[diff]) {
        Toast.error('Case variation not implemented yet. Try Diabetes or Hypertension.');
        return;
      }

      const caseData = rootCase.difficulty[diff];
      this.currentCase = {
        id: 'CASE-' + Math.floor(1000 + Math.random() * 9000),
        category: type,
        difficulty: diff,
        title: rootCase.title,
        ...caseData
      };

      this.renderCaseDetails();
      this.initQuiz();
      this.initIntervention();
      this.initSOAPNotes();

      // Show sections
      document.getElementById('simSections').classList.add('visible');
      document.getElementById('patientCaseCard').classList.add('visible');
      
      // Scroll to patient card
      document.getElementById('patientCaseCard').scrollIntoView({ behavior: 'smooth' });
      Toast.success('Clinical case generated successfully!');
    }, 1200);
  },

  /**
   * Render case details in HTML
   */
  renderCaseDetails() {
    const c = this.currentCase;
    if (!c) return;

    // Header info
    document.getElementById('caseTitle').textContent = c.title;
    document.getElementById('caseId').textContent = c.id;
    
    // Difficulty badge
    const diffBadge = document.getElementById('caseDifficultyBadge');
    if (diffBadge) {
      diffBadge.textContent = c.difficulty;
      diffBadge.className = `difficulty-badge ${c.difficulty}`;
    }

    // Vitals grid
    document.getElementById('caseVitalsGrid').innerHTML = `
      <div class="vital-item">
        <div class="vital-label">Age</div>
        <div class="vital-value">${c.age} <span class="vital-unit">yrs</span></div>
      </div>
      <div class="vital-item">
        <div class="vital-label">Gender</div>
        <div class="vital-value" style="font-size:18px;">${c.gender}</div>
      </div>
      <div class="vital-item">
        <div class="vital-label">Weight</div>
        <div class="vital-value">${c.weight} <span class="vital-unit">kg</span></div>
      </div>
      <div class="vital-item">
        <div class="vital-label">Height</div>
        <div class="vital-value">${c.height} <span class="vital-unit">cm</span></div>
      </div>
    `;

    // Clinical descriptions
    document.getElementById('caseComplaint').textContent = c.complaint;
    document.getElementById('caseHistory').textContent = c.history;
    document.getElementById('caseMeds').textContent = c.meds || 'None';
    document.getElementById('caseLifestyle').textContent = c.lifestyle;

    // Labs table
    const tbody = document.getElementById('caseLabsBody');
    if (tbody) {
      tbody.innerHTML = '';
      c.labs.forEach(lab => {
        const flagText = lab.flag.toUpperCase();
        let flagClass = 'normal';
        if (lab.flag === 'high') flagClass = 'high';
        if (lab.flag === 'low') flagClass = 'low';

        const row = document.createElement('tr');
        row.innerHTML = `
          <td class="lab-test-name">${lab.test}</td>
          <td class="${lab.flag !== 'normal' ? 'lab-value-abnormal' : 'lab-value-normal'}">${lab.value} ${lab.unit}</td>
          <td>${lab.ref}</td>
          <td><span class="lab-flag ${flagClass}">${flagText}</span></td>
        `;
        tbody.appendChild(row);
      });
    }
  },

  /* ── Diagnosis Statement Form ── */

  bindPESForm() {
    const probSelect = document.getElementById('pesProblem');
    const etiologyInput = document.getElementById('pesEtiology');
    const signsInput = document.getElementById('pesSigns');

    const updatePES = () => {
      const problem = probSelect.value || '[Nutrition Diagnosis]';
      const etiology = etiologyInput.value.trim() || '[Related Etiology Factors]';
      const signs = signsInput.value.trim() || '[Signs and Symptoms Vitals/Labs]';

      document.getElementById('pesProblemHighlight').textContent = problem;
      document.getElementById('pesEtiologyHighlight').textContent = etiology;
      document.getElementById('pesSignsHighlight').textContent = signs;
    };

    if (probSelect) probSelect.addEventListener('change', updatePES);
    if (etiologyInput) etiologyInput.addEventListener('input', updatePES);
    if (signsInput) signsInput.addEventListener('input', updatePES);
  },

  /* ── Intervention Checklist ── */

  initIntervention() {
    const list = document.getElementById('interventionChecklist');
    if (!list || !this.currentCase) return;

    list.innerHTML = '';
    this.currentCase.intervention.forEach((item, index) => {
      const li = document.createElement('li');
      li.innerHTML = `
        <input type="checkbox" id="int_${index}">
        <label for="int_${index}">${item}</label>
      `;
      
      const chk = li.querySelector('input');
      chk.addEventListener('change', function() {
        li.classList.toggle('checked', this.checked);
      });

      list.appendChild(li);
    });
  },

  /* ── Quiz Mode ── */

  initQuiz() {
    this.activeQuizIndex = 0;
    this.quizScore = 0;
    this.answersSelected = [];

    // Hide score card, show quiz container
    document.getElementById('quizScoreCard').classList.remove('visible');
    document.getElementById('quizCardContainer').style.display = 'block';

    this.renderQuizQuestion();
  },

  renderQuizQuestion() {
    const c = this.currentCase;
    if (!c) return;

    const q = c.quiz[this.activeQuizIndex];
    const totalQ = c.quiz.length;

    // Progress bar
    const pct = ((this.activeQuizIndex) / totalQ) * 100;
    document.getElementById('quizProgressFill').style.width = `${pct}%`;
    document.getElementById('quizProgressInfo').textContent = `Question ${this.activeQuizIndex + 1} of ${totalQ}`;

    // Question structure
    document.getElementById('quizQuestionNum').textContent = `QUESTION ${this.activeQuizIndex + 1}`;
    document.getElementById('quizQuestionText').textContent = q.question;

    // Options
    const optionsContainer = document.getElementById('quizOptions');
    optionsContainer.innerHTML = '';
    
    const letters = ['A', 'B', 'C', 'D'];

    q.options.forEach((opt, idx) => {
      const button = document.createElement('button');
      button.className = 'quiz-option';
      button.innerHTML = `
        <span class="option-letter">${letters[idx]}</span>
        <span>${opt}</span>
      `;

      button.addEventListener('click', () => {
        this.selectQuizOption(idx);
      });

      optionsContainer.appendChild(button);
    });

    // Feedback
    const fb = document.getElementById('quizFeedback');
    fb.className = 'quiz-feedback';
    fb.innerHTML = '';

    // Next/Submit buttons
    const navContainer = document.getElementById('quizNav');
    navContainer.innerHTML = '';
    
    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn btn-primary';
    nextBtn.textContent = this.activeQuizIndex === totalQ - 1 ? 'Finish Quiz' : 'Next Question ➡️';
    nextBtn.style.display = 'none'; // hidden until option selected
    nextBtn.id = 'quizNextBtn';

    nextBtn.addEventListener('click', () => {
      this.advanceQuiz();
    });

    navContainer.appendChild(nextBtn);
  },

  selectQuizOption(index) {
    const c = this.currentCase;
    const q = c.quiz[this.activeQuizIndex];
    
    if (this.answersSelected[this.activeQuizIndex] !== undefined) return; // already answered

    this.answersSelected[this.activeQuizIndex] = index;

    const options = document.querySelectorAll('.quiz-option');
    const isCorrect = index === q.answer;

    if (isCorrect) {
      this.quizScore++;
      options[index].classList.add('correct');
    } else {
      options[index].classList.add('incorrect');
      options[q.answer].classList.add('correct'); // show correct
    }

    // Disable all options
    options.forEach(opt => opt.classList.add('disabled'));

    // Render feedback
    const fb = document.getElementById('quizFeedback');
    fb.className = `quiz-feedback ${isCorrect ? 'correct-feedback' : 'incorrect-feedback'} visible`;
    fb.innerHTML = `
      <strong>${isCorrect ? 'Correct! ✅' : 'Incorrect ❌'}</strong><br>
      ${q.explanation}
    `;

    // Show next button
    const nextBtn = document.getElementById('quizNextBtn');
    if (nextBtn) nextBtn.style.display = 'block';
  },

  advanceQuiz() {
    const totalQ = this.currentCase.quiz.length;
    this.activeQuizIndex++;

    if (this.activeQuizIndex < totalQ) {
      this.renderQuizQuestion();
    } else {
      this.showQuizResults();
    }
  },

  showQuizResults() {
    document.getElementById('quizCardContainer').style.display = 'none';
    const scoreCard = document.getElementById('quizScoreCard');
    scoreCard.classList.add('visible');

    const totalQ = this.currentCase.quiz.length;
    const pct = Math.round((this.quizScore / totalQ) * 100);

    // Emojis based on score
    let emoji = '🎓';
    let title = 'Clinical Evaluation Complete';
    if (pct === 100) { emoji = '🏆'; title = 'Flawless Evaluation!'; }
    else if (pct >= 60) { emoji = '👍'; title = 'Well Done!'; }

    scoreCard.querySelector('.score-emoji').textContent = emoji;
    scoreCard.querySelector('.score-title').textContent = title;
    
    document.getElementById('scoreCorrect').textContent = `${this.quizScore} / ${totalQ}`;
    document.getElementById('scorePercentage').textContent = `${pct}%`;
    
    // XP awarded
    const xp = this.quizScore * 50; // 50 XP per correct answer
    document.getElementById('scoreXp').textContent = `+${xp} XP`;

    // Save XP to storage
    const userXP = Storage.get('userXP', { totalXP: 0, level: 1, streak: 0, achievements: [] });
    userXP.totalXP = (userXP.totalXP || 0) + xp;

    // Check level up
    const thresholds = [0, 200, 500, 800, 1200, 1700, 2300, 3000, 3800, 4800, 6000, 7500];
    let newLvl = 1;
    for (let i = 0; i < thresholds.length; i++) {
      if (userXP.totalXP >= thresholds[i]) {
        newLvl = i + 1;
      }
    }
    const levelledUp = newLvl > userXP.level;
    userXP.level = newLvl;

    // First case solver achievement
    const hasCaseSolver = userXP.achievements.some(a => a.id === 'case_solver');
    if (!hasCaseSolver && pct >= 60) {
      userXP.achievements.push({
        id: 'case_solver',
        name: 'Case Solver',
        icon: '🏥',
        date: Utils.today(),
        xp: 250
      });
      userXP.totalXP += 250;
    }

    Storage.set('userXP', userXP);

    // Log activity
    Storage.push('activities', {
      id: 'act_' + Utils.generateId(),
      type: 'plan',
      text: `Solved clinical case study: ${this.currentCase.name} (${pct}% score)`,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: Utils.today()
    });

    if (levelledUp) {
      setTimeout(() => {
        Toast.success(`🎉 Level Up! You are now Level ${newLvl}!`);
      }, 1500);
    }

    // Bind retry button
    const retryBtn = document.getElementById('quizRetryBtn');
    if (retryBtn) {
      retryBtn.onclick = () => {
        this.initQuiz();
      };
    }
  },

  /* ── Clinical SOAP Notes Section ── */

  initSOAPNotes() {
    this.soapTab = 'S';
    
    // Clear text area
    const noteArea = document.getElementById('soapTextarea');
    if (noteArea) {
      noteArea.value = this.getSOAPPlaceholder('S');
    }

    // Select SOAP tab
    document.querySelectorAll('.notes-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === 'S');
    });

    // Bind save SOAP button
    const saveNoteBtn = document.getElementById('saveSoapBtn');
    if (saveNoteBtn) {
      saveNoteBtn.onclick = () => this.saveSOAPNote();
    }
  },

  bindSOAPTabs() {
    const noteArea = document.getElementById('soapTextarea');
    const tabs = document.querySelectorAll('.notes-tab');

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Save current note state to local temporary state before switching
        this.saveCurrentTabState(this.soapTab, noteArea.value);
        
        this.soapTab = tab.dataset.tab;
        
        // Load note or placeholder
        noteArea.value = this.loadTabState(this.soapTab);
      });
    });
  },

  // SOAP State variables in memory during evaluation
  _soapState: { S: '', O: '', A: '', P: '' },

  saveCurrentTabState(tab, text) {
    this._soapState[tab] = text;
  },

  loadTabState(tab) {
    return this._soapState[tab] || this.getSOAPPlaceholder(tab);
  },

  getSOAPPlaceholder(tab) {
    const pName = this.currentCase ? this.currentCase.name : 'Patient';
    const placeholders = {
      S: `[SUBJECTIVE DATA]
Patient chief complaint:
Symptoms mentioned:
Allergies:
Dietary habits reported:`,
      O: `[OBJECTIVE DATA]
Age: ${this.currentCase ? this.currentCase.age : ''}
Gender: ${this.currentCase ? this.currentCase.gender : ''}
Weight: ${this.currentCase ? this.currentCase.weight : ''} kg | Height: ${this.currentCase ? this.currentCase.height : ''} cm
Vitals:
Key Labs flagged:`,
      A: `[ASSESSMENT]
Calculated BMI:
Nutritional diagnosis PES summary:`,
      P: `[PLAN & INTERVENTIONS]
Calorie prescription level:
Macro distribution targets:
Specific exchange servings:
Monitoring and follow-up timeline:`
    };
    return placeholders[tab];
  },

  saveSOAPNote() {
    const noteArea = document.getElementById('soapTextarea');
    this.saveCurrentTabState(this.soapTab, noteArea.value);

    if (!this.currentCase) return Toast.error('No patient case generated');

    const soapNote = {
      id: 'note_' + Utils.generateId(),
      caseId: this.currentCase.id,
      patientName: this.currentCase.name,
      caseTitle: this.currentCase.title,
      notes: { ...this._soapState },
      createdAt: Utils.today()
    };

    Storage.push('soapNotes', soapNote);
    Toast.success('SOAP clinical chart note saved successfully!');
    this.loadSavedNotesList();
  },

  loadSavedNotesList() {
    const list = document.getElementById('savedNotesList');
    if (!list) return;

    list.innerHTML = '';
    const notes = Storage.get('soapNotes', []);

    if (notes.length === 0) {
      list.innerHTML = `<div style="font-size:12px; color:var(--text-muted); font-style:italic;">No saved clinical notes found.</div>`;
      return;
    }

    notes.slice(-5).forEach(note => {
      const item = document.createElement('div');
      item.className = 'saved-note-item';
      item.innerHTML = `
        <div class="saved-note-meta">
          <div class="note-case">${note.patientName} (${note.caseTitle})</div>
          <div class="note-date">Saved on ${note.createdAt}</div>
        </div>
        <div class="saved-note-actions">
          <button type="button" class="btn btn-outline btn-sm view-note-btn">📂 Open</button>
        </div>
      `;

      item.querySelector('.view-note-btn').onclick = () => {
        // Load note into editor
        this._soapState = { ...note.notes };
        document.getElementById('soapTextarea').value = this._soapState[this.soapTab];
        Toast.success(`Loaded SOAP chart notes for ${note.patientName}`);
      };

      list.appendChild(item);
    });
  }
};

// Bind on DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  Simulation.init();
});
