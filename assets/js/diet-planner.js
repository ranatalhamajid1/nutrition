/* ============================================
   NutriVerse — Diet Planner Wizard Logic
   ============================================ */

const DietPlanner = {
  currentStep: 1,
  prescribedCalories: 2000,
  
  // Patient details state
  patient: {
    name: '',
    age: 30,
    gender: 'male',
    weight: 70,
    heightFeet: 5,
    heightInches: 8,
    heightCm: 172.7,
    activityLevel: 'sedentary',
    goal: 'maintenance',
    conditions: '',
    allergies: ''
  },

  // Prescribed macros (Step 4)
  macros: {
    carbsPct: 50,
    proteinPct: 20,
    fatPct: 30,
    carbsGrams: 250,
    proteinGrams: 100,
    fatGrams: 67,
    calories: 2000
  },

  /**
   * Initialize Diet Planner
   */
  init() {
    this.initStepper();
    this.initStep1();
    this.initStep3();
    this.initStep4();
    this.updateWizardView();
  },

  /* ── Stepper Navigation ── */

  initStepper() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (prevBtn) prevBtn.addEventListener('click', () => this.navigate(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => this.navigate(1));
  },

  navigate(dir) {
    // Validate current step before proceeding
    if (dir === 1 && !this.validateCurrentStep()) {
      return;
    }

    this.currentStep = Utils.clamp(this.currentStep + dir, 1, 7);
    
    // Perform step-specific triggers
    this.onEnterStep(this.currentStep);
    
    this.updateWizardView();
  },

  validateCurrentStep() {
    if (this.currentStep === 1) {
      const name = document.getElementById('patName').value.trim();
      const age = Utils.safeInt(document.getElementById('patAge').value);
      const weight = Utils.safeFloat(document.getElementById('patWeight').value);
      
      if (!name) {
        Toast.error('Please enter patient name');
        return false;
      }
      if (age <= 0 || age > 120) {
        Toast.error('Please enter a valid age');
        return false;
      }
      if (weight <= 0) {
        Toast.error('Please enter a valid weight');
        return false;
      }
      
      // Save data to state
      this.patient.name = name;
      this.patient.age = age;
      this.patient.gender = document.getElementById('patGender').value;
      this.patient.weight = weight;
      this.patient.heightFeet = Utils.safeInt(document.getElementById('patHeightFeet').value);
      this.patient.heightInches = Utils.safeInt(document.getElementById('patHeightInches').value);
      this.patient.heightCm = Utils.feetInchesToCm(this.patient.heightFeet, this.patient.heightInches);
      this.patient.activityLevel = document.getElementById('patActivity').value;
      this.patient.goal = document.getElementById('patGoal').value;
      this.patient.conditions = document.getElementById('patConditions').value;
      this.patient.allergies = document.getElementById('patAllergies').value;
    }

    if (this.currentStep === 4) {
      const sum = this.macros.carbsPct + this.macros.proteinPct + this.macros.fatPct;
      if (sum !== 100) {
        Toast.error('Macro percentages must sum to exactly 100%');
        return false;
      }
    }

    if (this.currentStep === 5) {
      // Validate exchange table is completed
      const comparison = FoodExchange.compareWithPrescribed(this.macros);
      const calorieDiff = Math.abs(comparison.calories.diff);
      
      if (calorieDiff > this.macros.calories * 0.1) {
        Toast.warning('Exchange plan calories differ from prescribed by more than 10%. Check portion sizes.');
      }
    }

    if (this.currentStep === 6) {
      // Validate distribution matches allowed servings
      const allowed = {};
      FoodExchange.EXCHANGE_DATA.forEach(g => {
        allowed[g.id] = FoodExchange.getServings(g.id);
      });
      const validation = MealDistribution.validateDistribution(allowed);
      if (!validation.valid) {
        Toast.error('Meal distribution exceeds allowed servings. Adjust serving inputs.');
        return false;
      }
    }

    return true;
  },

  onEnterStep(step) {
    if (step === 2) {
      this.calculateAssessment();
    }
    if (step === 3) {
      this.calculateEnergyRx();
    }
    if (step === 4) {
      this.calculateMacros();
    }
    if (step === 5) {
      FoodExchange.init();
      FoodExchange.renderExchangeTable('exchangeTableContainer', this.macros, () => {
        // Redraw distribution details
      });
    }
    if (step === 6) {
      const allowedServings = {};
      FoodExchange.EXCHANGE_DATA.forEach(g => {
        allowedServings[g.id] = FoodExchange.getServings(g.id);
      });
      MealDistribution.init(FoodExchange.EXCHANGE_DATA);
      MealDistribution.renderDistributionTable('distTableContainer', allowedServings, () => {
        // Callback on distribution change
        MealDistribution.renderDistributionTable('distTableContainer', allowedServings);
      });
    }
    if (step === 7) {
      this.renderSummary();
    }
  },

  updateWizardView() {
    // Show/hide tab panels
    document.querySelectorAll('.wizard-tab').forEach((tab, index) => {
      tab.classList.toggle('active', index + 1 === this.currentStep);
    });

    // Update stepper styling
    document.querySelectorAll('.step').forEach((s, index) => {
      s.classList.remove('active', 'completed');
      if (index + 1 < this.currentStep) {
        s.classList.add('completed');
      } else if (index + 1 === this.currentStep) {
        s.classList.add('active');
      }
    });

    // Update button labels
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    
    if (prevBtn) prevBtn.style.display = this.currentStep === 1 ? 'none' : 'block';
    
    if (nextBtn) {
      if (this.currentStep === 7) {
        nextBtn.style.display = 'none';
      } else {
        nextBtn.style.display = 'block';
        nextBtn.textContent = 'Next ➡️';
      }
    }
  },

  /* ── Step 1: Patient Info ── */

  initStep1() {
    const loadPatSelect = document.getElementById('loadPatient');
    if (!loadPatSelect) return;

    // Load patients from storage
    const patients = Storage.get('patients', []);
    
    loadPatSelect.innerHTML = '<option value="">-- Choose Saved Patient --</option>';
    patients.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = `${p.name} (${p.age}y, ${p.gender})`;
      loadPatSelect.appendChild(opt);
    });

    loadPatSelect.addEventListener('change', (e) => {
      const patId = e.target.value;
      if (!patId) return;

      const p = patients.find(pat => pat.id === patId);
      if (!p) return;

      // Populate form
      document.getElementById('patName').value = p.name || '';
      document.getElementById('patAge').value = p.age || 30;
      document.getElementById('patGender').value = p.gender || 'male';
      document.getElementById('patWeight').value = p.weight || 70;
      document.getElementById('patHeightFeet').value = p.heightFeet || 5;
      document.getElementById('patHeightInches').value = p.heightInches || 8;
      document.getElementById('patActivity').value = p.activityLevel || 'sedentary';
      document.getElementById('patGoal').value = p.goal || 'maintenance';
      document.getElementById('patConditions').value = p.conditions ? p.conditions.join(', ') : '';
      document.getElementById('patAllergies').value = p.allergies ? p.allergies.join(', ') : '';

      Toast.success(`Loaded patient: ${p.name}`);
    });
  },

  /* ── Step 2: Health Assessment ── */

  calculateAssessment() {
    const weight = this.patient.weight;
    const heightCm = this.patient.heightCm;
    const age = this.patient.age;
    const gender = this.patient.gender;

    // BMI
    const bmiVal = Formulas.bmi(weight, heightCm);
    const bmiCatObj = Formulas.bmiCategory(bmiVal);
    const bmiCat = bmiCatObj.category;
    const bmiRisk = bmiCatObj.risk;
    
    document.getElementById('bmiValText').textContent = bmiVal;
    document.getElementById('bmiCatText').textContent = bmiCat;
    document.getElementById('bmiRiskText').textContent = `Risk: ${bmiRisk}`;

    // Color code BMI category
    const bmiCard = document.getElementById('bmiAssessCard');
    if (bmiCard) {
      bmiCard.className = 'assessment-card';
      if (bmiCat === 'Normal Weight') {
        bmiCard.classList.add('border-success');
      } else if (bmiCat === 'Underweight') {
        bmiCard.classList.add('border-info');
      } else {
        bmiCard.classList.add('border-danger');
      }
    }

    // BMR Mifflin-St Jeor & Harris Benedict
    const bmrMifflin = Formulas.bmrMifflin(weight, heightCm, age, gender);
    const bmrHarris = Formulas.bmrHarrisBenedict(weight, heightCm, age, gender);
    
    document.getElementById('bmrMifflinText').textContent = `${Math.round(bmrMifflin)} kcal`;
    document.getElementById('bmrHarrisText').textContent = `${Math.round(bmrHarris)} kcal`;

    // Ideal Weight (Devine)
    const ibw = Formulas.ibwDevine(heightCm, gender);
    document.getElementById('ibwText').textContent = `${ibw} kg`;

    // Body Fat (Deurenberg/BMI)
    const bf = Formulas.bodyFatBMI(bmiVal, age, gender);
    document.getElementById('bodyFatText').textContent = `${bf}%`;

    // Heights info
    document.getElementById('heightCmText').textContent = `${Math.round(heightCm)} cm`;

    // Warnings and Clinical alerts
    const alertsContainer = document.getElementById('assessAlerts');
    if (alertsContainer) {
      alertsContainer.innerHTML = '';
      if (bmiVal > 30) {
        alertsContainer.innerHTML += `
          <div class="alert alert-danger">
            🚨 <strong>Obesity Warning:</strong> Patient BMI is ${bmiVal}. Recommend calorie deficit and moderate exercise.
          </div>
        `;
      } else if (bmiVal < 18.5) {
        alertsContainer.innerHTML += `
          <div class="alert alert-warning">
            ⚠️ <strong>Underweight Warning:</strong> Patient BMI is ${bmiVal}. Recommend calorie surplus and nutritionally dense foods.
          </div>
        `;
      } else {
        alertsContainer.innerHTML += `
          <div class="alert alert-success">
            ✅ <strong>Healthy Weight:</strong> Patient BMI is ${bmiVal} (Normal Range).
          </div>
        `;
      }
    }
  },

  /* ── Step 3: Energy Prescription ── */

  initStep3() {
    const activityFactorEl = document.getElementById('activityFactorSelect');
    const stressFactorEl = document.getElementById('stressFactorSelect');
    const calAdjEl = document.getElementById('calAdjustmentSelect');

    const updateFinalRx = () => {
      this.calculateEnergyRx();
    };

    if (activityFactorEl) activityFactorEl.addEventListener('change', updateFinalRx);
    if (stressFactorEl) stressFactorEl.addEventListener('change', updateFinalRx);
    if (calAdjEl) calAdjEl.addEventListener('change', updateFinalRx);
  },

  calculateEnergyRx() {
    const weight = this.patient.weight;
    const heightCm = this.patient.heightCm;
    const age = this.patient.age;
    const gender = this.patient.gender;

    // Use Mifflin-St Jeor BMR
    const bmr = Formulas.bmrMifflin(weight, heightCm, age, gender);
    document.getElementById('rxBmrDisplay').textContent = `${Math.round(bmr)} kcal`;

    // Activity multiplier
    const actSelect = document.getElementById('activityFactorSelect');
    const actMultiplier = actSelect ? Utils.safeFloat(actSelect.value, 1.2) : 1.2;

    // Stress multiplier
    const stressSelect = document.getElementById('stressFactorSelect');
    const stressMultiplier = stressSelect ? Utils.safeFloat(stressSelect.value, 1.0) : 1.0;

    // TDEE = BMR × Activity × Stress
    const tdee = bmr * actMultiplier * stressMultiplier;
    document.getElementById('rxTdeeDisplay').textContent = `${Math.round(tdee)} kcal`;

    // Calorie Adjustment (Surplus / Deficit)
    const calAdjSelect = document.getElementById('calAdjustmentSelect');
    const adjustment = calAdjSelect ? Utils.safeInt(calAdjSelect.value, 0) : 0;
    
    const prescribed = tdee + adjustment;
    this.prescribedCalories = Math.max(1000, Math.round(prescribed));
    
    // Display in panel
    document.getElementById('rxFinalPrescribed').textContent = `${this.prescribedCalories} kcal`;
  },

  /* ── Step 4: Macro Sliders ── */

  initStep4() {
    const carbsEl = document.getElementById('carbsRange');
    const proteinEl = document.getElementById('proteinRange');
    const fatEl = document.getElementById('fatRange');

    const updateFromSliders = (source) => {
      this.macros.carbsPct = Utils.safeInt(carbsEl.value);
      this.macros.proteinPct = Utils.safeInt(proteinEl.value);
      this.macros.fatPct = Utils.safeInt(fatEl.value);
      
      this.calculateMacros();
    };

    if (carbsEl) carbsEl.addEventListener('input', () => updateFromSliders('carbs'));
    if (proteinEl) proteinEl.addEventListener('input', () => updateFromSliders('protein'));
    if (fatEl) fatEl.addEventListener('input', () => updateFromSliders('fat'));

    // Preset buttons
    const presets = {
      balanced: [50, 20, 30],
      high_protein: [40, 30, 30],
      keto: [10, 25, 65],
      low_fat: [60, 20, 20]
    };

    Object.keys(presets).forEach(key => {
      const btn = document.getElementById(`preset_${key}`);
      if (btn) {
        btn.addEventListener('click', () => {
          const values = presets[key];
          carbsEl.value = values[0];
          proteinEl.value = values[1];
          fatEl.value = values[2];
          
          this.macros.carbsPct = values[0];
          this.macros.proteinPct = values[1];
          this.macros.fatPct = values[2];
          
          this.calculateMacros();
          Toast.success(`Applied ${key.replace('_', ' ')} macro preset`);
        });
      }
    });
  },

  calculateMacros() {
    const carbsPct = this.macros.carbsPct;
    const proteinPct = this.macros.proteinPct;
    const fatPct = this.macros.fatPct;
    const calories = this.prescribedCalories;

    // Update value displays
    document.getElementById('carbsPctVal').textContent = `${carbsPct}%`;
    document.getElementById('proteinPctVal').textContent = `${proteinPct}%`;
    document.getElementById('fatPctVal').textContent = `${fatPct}%`;

    // Sum validation
    const sum = carbsPct + proteinPct + fatPct;
    const sumEl = document.getElementById('macroSumDisplay');
    if (sumEl) {
      sumEl.textContent = `Total: ${sum}%`;
      if (sum === 100) {
        sumEl.className = 'badge bg-success';
        document.getElementById('macroWarning').style.display = 'none';
      } else {
        sumEl.className = 'badge bg-danger';
        document.getElementById('macroWarning').style.display = 'block';
        document.getElementById('macroWarningText').textContent = `Macro percentages must sum to 100% (currently ${sum}%)`;
      }
    }

    // Calculate grams and calories
    // Carbs: 4 kcal/g
    // Protein: 4 kcal/g
    // Fat: 9 kcal/g
    const carbsKcal = calories * (carbsPct / 100);
    const proteinKcal = calories * (proteinPct / 100);
    const fatKcal = calories * (fatPct / 100);

    const carbsG = carbsKcal / 4;
    const proteinG = proteinKcal / 4;
    const fatG = fatKcal / 9;

    this.macros.carbsGrams = Math.round(carbsG);
    this.macros.proteinGrams = Math.round(proteinG);
    this.macros.fatGrams = Math.round(fatG);
    this.macros.calories = calories;

    // Update table
    document.getElementById('carbsValGrams').textContent = `${this.macros.carbsGrams}g`;
    document.getElementById('carbsValKcal').textContent = `${Math.round(carbsKcal)} kcal`;

    document.getElementById('proteinValGrams').textContent = `${this.macros.proteinGrams}g`;
    document.getElementById('proteinValKcal').textContent = `${Math.round(proteinKcal)} kcal`;

    document.getElementById('fatValGrams').textContent = `${this.macros.fatGrams}g`;
    document.getElementById('fatValKcal').textContent = `${Math.round(fatKcal)} kcal`;

    // Redraw Macro Pie Chart
    Charts.createPieChart('macroPlannerChart', ['Carbohydrates', 'Proteins', 'Fats'], [carbsG, proteinG, fatG], {
      colors: ['#f59e0b', '#ef4444', '#3b82f6'],
      cutout: '70%',
      legendPosition: 'bottom'
    });
  },

  /* ── Step 7: Save Plan Summary & Exports ── */

  renderSummary() {
    // Fill text summaries
    document.getElementById('summaryName').textContent = this.patient.name;
    document.getElementById('summaryAge').textContent = `${this.patient.age} years`;
    document.getElementById('summaryGender').textContent = this.patient.gender;
    document.getElementById('summaryWeight').textContent = `${this.patient.weight} kg`;
    document.getElementById('summaryHeight').textContent = `${Math.round(this.patient.heightCm)} cm (${this.patient.heightFeet} ft ${this.patient.heightInches} in)`;
    
    // Assessment summary
    const bmiVal = Formulas.bmi(this.patient.weight, this.patient.heightCm);
    document.getElementById('summaryBmi').textContent = `${bmiVal} (${Formulas.bmiCategory(bmiVal)})`;
    document.getElementById('summaryCalories').textContent = `${this.macros.calories} kcal`;
    document.getElementById('summaryMacros').textContent = `Carbs: ${this.macros.carbsGrams}g (${this.macros.carbsPct}%) | Protein: ${this.macros.proteinGrams}g (${this.macros.proteinPct}%) | Fat: ${this.macros.fatGrams}g (${this.macros.fatPct}%)`;

    // Render exchange summary
    const exchangeContainer = document.getElementById('summaryExchangeContainer');
    if (exchangeContainer) {
      let html = `<table class="table" style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr style="border-bottom: 2px solid var(--border);">
            <th style="padding: 8px; text-align: left;">Food Group</th>
            <th style="padding: 8px; text-align: center;">Servings</th>
            <th style="padding: 8px; text-align: right;">Carbs (g)</th>
            <th style="padding: 8px; text-align: right;">Protein (g)</th>
            <th style="padding: 8px; text-align: right;">Fat (g)</th>
            <th style="padding: 8px; text-align: right;">Calories</th>
          </tr>
        </thead>
        <tbody>`;

      FoodExchange.EXCHANGE_DATA.forEach(group => {
        const servings = FoodExchange.getServings(group.id);
        if (servings > 0) {
          const gt = FoodExchange.calculateGroupTotal(group.id);
          html += `
            <tr style="border-bottom: 1px solid var(--border-light);">
              <td style="padding: 8px; text-align: left;">${group.icon} ${group.name}</td>
              <td style="padding: 8px; text-align: center;"><strong>${servings}</strong></td>
              <td style="padding: 8px; text-align: right;">${gt.carbs}g</td>
              <td style="padding: 8px; text-align: right;">${gt.protein}g</td>
              <td style="padding: 8px; text-align: right;">${gt.fat}g</td>
              <td style="padding: 8px; text-align: right;">${gt.calories} kcal</td>
            </tr>`;
        }
      });

      const totals = FoodExchange.calculateExchangeTotals();
      html += `
        <tr style="border-top: 2px solid var(--border); font-weight: bold; background: var(--bg-secondary);">
          <td style="padding: 8px; text-align: left;">Total Servings</td>
          <td></td>
          <td style="padding: 8px; text-align: right;">${totals.carbs}g</td>
          <td style="padding: 8px; text-align: right;">${totals.protein}g</td>
          <td style="padding: 8px; text-align: right;">${totals.fat}g</td>
          <td style="padding: 8px; text-align: right;">${totals.calories} kcal</td>
        </tr>`;

      html += `</tbody></table>`;
      exchangeContainer.innerHTML = html;
    }

    // Render meal distribution summary
    const distContainer = document.getElementById('summaryDistContainer');
    if (distContainer) {
      let html = `<table class="table" style="width: 100%; border-collapse: collapse; text-align: center;">
        <thead>
          <tr style="border-bottom: 2px solid var(--border);">
            <th style="padding: 8px; text-align: left;">Food Group</th>`;

      MealDistribution.MEALS.forEach(meal => {
        html += `<th style="padding: 8px;">${meal.icon} ${meal.name}</th>`;
      });
      html += `</tr></thead><tbody>`;

      FoodExchange.EXCHANGE_DATA.forEach(group => {
        const allowed = FoodExchange.getServings(group.id);
        if (allowed > 0) {
          html += `<tr style="border-bottom: 1px solid var(--border-light);">
            <td style="padding: 8px; text-align: left;">${group.icon} ${group.name}</td>`;
          
          MealDistribution.MEALS.forEach(meal => {
            const servings = MealDistribution.getServings(group.id, meal.id);
            html += `<td style="padding: 8px;">${servings > 0 ? servings : '—'}</td>`;
          });
          html += `</tr>`;
        }
      });

      // Bottom Row Meal Totals
      html += `<tr style="border-top: 2px solid var(--border); font-weight: bold; background: var(--bg-secondary);">
        <td style="padding: 8px; text-align: left;">Total Energy</td>`;
      MealDistribution.MEALS.forEach(meal => {
        const mt = MealDistribution.calculateMealTotals(meal.id);
        html += `<td style="padding: 8px;">${mt.calories} kcal</td>`;
      });
      html += `</tr>`;

      html += `</tbody></table>`;
      distContainer.innerHTML = html;
    }

    // Save buttons click bindings
    const saveBtn = document.getElementById('savePlanBtn');
    const printBtn = document.getElementById('printPlanBtn');
    const resetBtn = document.getElementById('resetPlanBtn');

    if (saveBtn) {
      saveBtn.onclick = () => {
        this.savePlanToStorage();
      };
    }

    if (printBtn) {
      printBtn.onclick = () => {
        window.print();
      };
    }

    if (resetBtn) {
      resetBtn.onclick = () => {
        window.location.reload();
      };
    }
  },

  savePlanToStorage() {
    const planId = 'plan_' + Utils.generateId();
    const exchange = FoodExchange.getSummary();
    const dist = MealDistribution.getSummary();

    const plan = {
      id: planId,
      patient: this.patient,
      macros: this.macros,
      exchange: exchange,
      distribution: dist,
      createdAt: Utils.today()
    };

    // Save to savedPlans array in LocalStorage
    Storage.push('savedPlans', plan);

    // Increment plans created count in XP
    const userXP = Storage.get('userXP', { totalXP: 0, level: 1, streak: 0, achievements: [] });
    userXP.totalXP = (userXP.totalXP || 0) + 150; // award 150 XP for planning
    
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
    
    // Add achievement if first plan
    const hasFirstPlan = userXP.achievements.some(a => a.id === 'first_plan');
    if (!hasFirstPlan) {
      userXP.achievements.push({
        id: 'first_plan',
        name: 'First Diet Plan',
        icon: '📋',
        date: Utils.today(),
        xp: 100
      });
      userXP.totalXP += 100;
    }

    Storage.set('userXP', userXP);

    // Save active patient record to list if not already saved
    let patients = Storage.get('patients', []);
    const patExists = patients.some(p => p.name.toLowerCase() === this.patient.name.toLowerCase());
    if (!patExists) {
      const newPat = {
        id: 'pat_' + Utils.generateId(),
        name: this.patient.name,
        age: this.patient.age,
        gender: this.patient.gender,
        weight: this.patient.weight,
        heightFeet: this.patient.heightFeet,
        heightInches: this.patient.heightInches,
        activityLevel: this.patient.activityLevel,
        goal: this.patient.goal,
        conditions: this.patient.conditions ? this.patient.conditions.split(',').map(s => s.trim()) : [],
        allergies: this.patient.allergies ? this.patient.allergies.split(',').map(s => s.trim()) : [],
        createdAt: Utils.today()
      };
      patients.push(newPat);
      Storage.set('patients', patients);
    }

    // Add activity log
    Storage.push('activities', {
      id: 'act_' + Utils.generateId(),
      type: 'plan',
      text: `Created diet plan for patient ${this.patient.name} (${this.macros.calories} kcal)`,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: Utils.today()
    });

    Toast.success('Diet plan and patient details saved successfully!');
    if (levelledUp) {
      setTimeout(() => {
        Toast.success(`🎉 Level Up! You are now Level ${newLvl}!`);
      }, 1000);
    }
  }
};

// Bind DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  DietPlanner.init();
});
