/* ============================================
   NutriVerse — Tracking Page Logic
   ============================================ */

const Tracking = {
  currentDate: '',

  /**
   * Initialize Tracking Page
   */
  init() {
    this.initDatePicker();
    this.loadDate(Storage.today());
    this.bindForms();
  },

  /**
   * Initialize Date Navigation Picker
   */
  initDatePicker() {
    const picker = document.getElementById('trackDate');
    const prevBtn = document.getElementById('prevDateBtn');
    const nextBtn = document.getElementById('nextDateBtn');

    if (picker) {
      picker.value = Storage.today();
      picker.addEventListener('change', (e) => {
        this.loadDate(e.target.value);
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const date = new Date(this.currentDate);
        date.setDate(date.getDate() - 1);
        const dateStr = date.toISOString().split('T')[0];
        if (picker) picker.value = dateStr;
        this.loadDate(dateStr);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const date = new Date(this.currentDate);
        date.setDate(date.getDate() + 1);
        const dateStr = date.toISOString().split('T')[0];
        if (picker) picker.value = dateStr;
        this.loadDate(dateStr);
      });
    }
  },

  /**
   * Load all metrics for a specific date
   */
  loadDate(dateStr) {
    this.currentDate = dateStr;

    // Show / hide "Today" badge
    const todayBadge = document.getElementById('todayBadge');
    if (todayBadge) {
      todayBadge.style.display = dateStr === Storage.today() ? 'inline-block' : 'none';
    }

    // Load sub-modules
    this.loadCalories();
    this.loadWater();
    this.loadSleep();
    this.loadExercise();
    this.loadWeight();
    this.loadAnalytics();
  },

  /* ── Calorie Tracker ── */

  loadCalories() {
    const data = Storage.get(`calories_${this.currentDate}`, { consumed: 0, target: 2000, meals: [] });
    
    // Calculate totals
    let consumed = 0;
    let carbs = 0;
    let protein = 0;
    let fat = 0;

    data.meals.forEach(m => {
      consumed += Utils.safeFloat(m.calories);
      carbs += Utils.safeFloat(m.carbs);
      protein += Utils.safeFloat(m.protein);
      fat += Utils.safeFloat(m.fat);
    });

    data.consumed = consumed;
    Storage.set(`calories_${this.currentDate}`, data);

    const remaining = data.target - consumed;

    // Render Stats
    document.getElementById('calTargetNum').textContent = data.target;
    document.getElementById('calConsumedNum').textContent = consumed;
    
    const remainingEl = document.getElementById('calRemainingNum');
    const remainingLabel = document.getElementById('calRemainingLabel');
    if (remainingEl && remainingLabel) {
      if (remaining >= 0) {
        remainingEl.textContent = remaining;
        remainingEl.style.color = 'var(--warning)';
        remainingLabel.textContent = 'Remaining';
      } else {
        remainingEl.textContent = Math.abs(remaining);
        remainingEl.style.color = 'var(--danger)';
        remainingLabel.textContent = 'Over Target';
      }
    }

    // Progress Bar
    const bar = document.getElementById('calProgressBar');
    const pctEl = document.getElementById('calProgressPct');
    const pct = data.target > 0 ? Math.min(100, Math.round((consumed / data.target) * 100)) : 0;
    
    if (bar) bar.style.width = `${pct}%`;
    if (pctEl) pctEl.textContent = `${pct}% completed`;

    // Render Log Table
    const tbody = document.getElementById('mealLogBody');
    if (tbody) {
      tbody.innerHTML = '';
      if (data.meals.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted">No meals logged for today.</td></tr>`;
      } else {
        data.meals.forEach(meal => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><strong>${meal.name}</strong></td>
            <td>${meal.calories} kcal</td>
            <td>${meal.carbs || 0}g</td>
            <td>${meal.protein || 0}g</td>
            <td>${meal.fat || 0}g</td>
            <td class="text-muted">${meal.time || ''}</td>
            <td>
              <button class="meal-delete-btn" data-id="${meal.id}">❌</button>
            </td>
          `;

          tr.querySelector('.meal-delete-btn').onclick = () => {
            this.deleteMeal(meal.id);
          };

          tbody.appendChild(tr);
        });
      }
    }
  },

  deleteMeal(mealId) {
    const data = Storage.get(`calories_${this.currentDate}`, { consumed: 0, target: 2000, meals: [] });
    data.meals = data.meals.filter(m => m.id !== mealId);
    Storage.set(`calories_${this.currentDate}`, data);
    
    Toast.success('Meal entry deleted');
    this.loadCalories();
    this.loadAnalytics();
  },

  /* ── Water Tracker ── */

  loadWater() {
    const data = Storage.get(`water_${this.currentDate}`, { glasses: 0, target: 8 });
    const countVal = document.getElementById('waterCountVal');
    const targetVal = document.getElementById('waterTargetVal');
    const ringFill = document.getElementById('waterRingFill');
    const ringPct = document.getElementById('waterRingPct');

    if (countVal) countVal.textContent = data.glasses;
    if (targetVal) targetVal.textContent = `/ ${data.target} glasses`;

    const pct = data.target > 0 ? Math.min(100, Math.round((data.glasses / data.target) * 100)) : 0;
    if (ringPct) ringPct.textContent = `${pct}%`;

    if (ringFill) {
      const radius = 60;
      const circumference = 2 * Math.PI * radius;
      ringFill.style.strokeDasharray = `${circumference} ${circumference}`;
      const offset = circumference - (pct / 100) * circumference;
      ringFill.style.strokeDashoffset = offset;
    }

    // Render interactive glass grid
    const glassesContainer = document.getElementById('waterGlassesGrid');
    if (glassesContainer) {
      glassesContainer.innerHTML = '';
      for (let i = 1; i <= data.target; i++) {
        const glass = document.createElement('div');
        glass.className = `water-glass ${i <= data.glasses ? 'filled' : ''}`;
        glass.dataset.index = i;
        glass.innerHTML = `
          <div class="glass-body">
            <div class="glass-fill"></div>
            <div class="glass-icon">💧</div>
          </div>
          <span class="glass-label">Glass ${i}</span>
        `;

        glass.onclick = () => {
          const idx = parseInt(glass.dataset.index);
          const newGlasses = glass.classList.contains('filled') ? idx - 1 : idx;
          
          data.glasses = newGlasses;
          Storage.set(`water_${this.currentDate}`, data);
          
          this.loadWater();
          this.loadAnalytics();
          Toast.success(`Water log updated to ${newGlasses} glasses`);
        };

        glassesContainer.appendChild(glass);
      }
    }
  },

  /* ── Sleep Tracker ── */

  loadSleep() {
    const data = Storage.get(`sleep_${this.currentDate}`, { hours: 0, rating: 0 });
    
    // Display value
    const valEl = document.getElementById('sleepTodayVal');
    if (valEl) valEl.textContent = data.hours > 0 ? `${data.hours} hrs` : '0 hrs';

    // Display stars
    const qualityEl = document.getElementById('sleepQualityDisplay');
    if (qualityEl) {
      qualityEl.innerHTML = '';
      for (let i = 1; i <= 5; i++) {
        qualityEl.innerHTML += i <= data.rating ? '⭐' : '☆';
      }
    }

    // Reset stars input
    const stars = document.querySelectorAll('input[name="sleepRating"]');
    stars.forEach(s => {
      s.checked = parseInt(s.value) === data.rating;
    });

    const hoursInput = document.getElementById('sleepHoursInput');
    if (hoursInput) hoursInput.value = data.hours > 0 ? data.hours : '';
  },

  /* ── Exercise Tracker ── */

  loadExercise() {
    const today = this.currentDate;
    
    // exercises data model: { minutes: 0, type: '', items: [] }
    const data = Storage.get(`exercise_${today}`, { minutes: 0, items: [] });
    const tbody = document.getElementById('exerciseLogList');
    
    if (tbody) {
      tbody.innerHTML = '';
      if (!data.items || data.items.length === 0) {
        tbody.innerHTML = `<div class="tracker-empty"><div class="empty-emoji">🏃</div>No exercise logged for today.</div>`;
        document.getElementById('exerciseTotalSection').style.display = 'none';
      } else {
        document.getElementById('exerciseTotalSection').style.display = 'flex';
        let totalMin = 0;
        let totalKcal = 0;

        data.items.forEach(ex => {
          totalMin += ex.minutes;
          totalKcal += ex.burned;

          const item = document.createElement('div');
          item.className = 'exercise-log-item';
          
          const emojis = { Walking: '🚶', Jogging: '🏃', Gym: '🏋️', Yoga: '🧘', Swimming: '🏊', Cycling: '🚴', Other: '💪' };

          item.innerHTML = `
            <div class="exercise-name">
              <span class="exercise-emoji">${emojis[ex.type] || '💪'}</span>
              <div>
                <strong>${ex.type}</strong>
                <p style="font-size:10px; color:var(--text-muted); margin:0;">${ex.time || ''}</p>
              </div>
            </div>
            <div class="exercise-details">
              <span>⏱️ ${ex.minutes} mins</span>
              <span>🔥 ${ex.burned} kcal</span>
              <button class="meal-delete-btn ex-del" data-id="${ex.id}">❌</button>
            </div>
          `;

          item.querySelector('.ex-del').onclick = () => {
            this.deleteExercise(ex.id);
          };

          tbody.appendChild(item);
        });

        document.getElementById('exerciseTotalMin').textContent = `${totalMin} mins`;
        document.getElementById('exerciseTotalKcal').textContent = `${totalKcal} kcal`;
      }
    }
  },

  deleteExercise(id) {
    const data = Storage.get(`exercise_${this.currentDate}`, { minutes: 0, items: [] });
    data.items = data.items.filter(item => item.id !== id);
    
    // Recalculate total minutes
    data.minutes = data.items.reduce((sum, item) => sum + item.minutes, 0);
    Storage.set(`exercise_${this.currentDate}`, data);
    
    Toast.success('Exercise entry deleted');
    this.loadExercise();
    this.loadAnalytics();
  },

  /* ── Weight Tracker ── */

  loadWeight() {
    const data = Storage.get(`weight_${this.currentDate}`, null);
    
    const valEl = document.getElementById('weightTodayVal');
    if (valEl) valEl.textContent = data ? `${data.value} kg` : 'Not recorded';

    const input = document.getElementById('weightInput');
    if (input) input.value = data ? data.value : '';

    // Calculate weight trend
    const history = Storage.getLastNDays('weight', 7);
    const valid = history.filter(w => w.value !== null);
    const trendEl = document.getElementById('weightTrendBadge');

    if (trendEl && valid.length >= 2) {
      const first = valid[0].value.value;
      const last = valid[valid.length - 1].value.value;
      const diff = Utils.round(last - first, 1);

      if (diff < 0) {
        trendEl.className = 'weight-trend down';
        trendEl.innerHTML = `<span class="trend-arrow">⬇️</span> ${Math.abs(diff)} kg (7d)`;
      } else if (diff > 0) {
        trendEl.className = 'weight-trend up';
        trendEl.innerHTML = `<span class="trend-arrow">⬆️</span> +${diff} kg (7d)`;
      } else {
        trendEl.className = 'weight-trend stable';
        trendEl.innerHTML = `<span class="trend-arrow">➡️</span> Stable`;
      }
    }
  },

  /* ── Weekly Analytics & Charts ── */

  loadAnalytics() {
    // 7-day stats averages
    const calHistory = Storage.getLastNDays('calories', 7);
    const waterHistory = Storage.getLastNDays('water', 7);
    const sleepHistory = Storage.getLastNDays('sleep', 7);
    const exerciseHistory = Storage.getLastNDays('exercise', 7);

    const avgVal = (history, key) => {
      const valid = history.filter(h => h.value !== null);
      if (valid.length === 0) return 0;
      const sum = valid.reduce((acc, h) => acc + Utils.safeFloat(h.value[key]), 0);
      return Math.round(sum / valid.length);
    };

    // Calories avg
    const avgCal = avgVal(calHistory, 'consumed');
    document.getElementById('avgCalVal').textContent = `${avgCal} kcal`;

    // Water avg
    const avgWater = avgVal(waterHistory, 'glasses');
    document.getElementById('avgWaterVal').textContent = `${avgWater} glasses`;

    // Sleep avg
    const validSleep = sleepHistory.filter(h => h.value !== null);
    const avgSleep = validSleep.length > 0 ? Utils.round(validSleep.reduce((acc, h) => acc + Utils.safeFloat(h.value.hours), 0) / validSleep.length, 1) : 0;
    document.getElementById('avgSleepVal').textContent = `${avgSleep} hrs`;

    // Exercise total
    const validExercise = exerciseHistory.filter(h => h.value !== null);
    const totalEx = validExercise.reduce((acc, h) => {
      const items = h.value.items || [];
      return acc + items.reduce((s, item) => s + item.minutes, 0);
    }, 0);
    document.getElementById('totalExerciseVal').textContent = `${totalEx} mins`;

    // Render Charts
    Charts.destroyAll();

    const labels = calHistory.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    });

    // 1. Calorie Bar Chart (Consumed vs Target)
    const consumed = calHistory.map(d => d.value ? d.value.consumed : 0);
    const target = calHistory.map(d => d.value ? d.value.target : 2000);
    const colors = Charts.getColors();
    
    Charts.createBarChart('analyticsCalChart', labels, [
      { label: 'Consumed', data: consumed, color: colors.primary },
      { label: 'Target', data: target, color: colors.border }
    ]);

    // 2. Weight Line Chart (30 Days)
    const weightHistory30 = Storage.getLastNDays('weight', 30);
    const weightLabels = weightHistory30.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });
    const weightValues = weightHistory30.map(d => d.value ? d.value.value : null);
    Charts.createLineChart('analyticsWeightChart', weightLabels, [
      { label: 'Weight (kg)', data: weightValues, color: colors.info, fill: false }
    ]);
  },

  /* ── Forms Bindings ── */

  bindForms() {
    // 1. Add Meal
    const mealForm = document.getElementById('addMealForm');
    if (mealForm) {
      mealForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('mealNameInput').value.trim();
        const calories = Utils.safeFloat(document.getElementById('mealCalInput').value);
        const carbs = Utils.safeFloat(document.getElementById('mealCarbsInput').value);
        const protein = Utils.safeFloat(document.getElementById('mealProteinInput').value);
        const fat = Utils.safeFloat(document.getElementById('mealFatInput').value);

        if (!name) return Toast.error('Please enter meal description');
        if (calories <= 0) return Toast.error('Please enter calorie value');

        const todayData = Storage.get(`calories_${this.currentDate}`, { consumed: 0, target: 2000, meals: [] });
        
        const entry = {
          id: 'meal_' + Utils.generateId(),
          name, calories, carbs, protein, fat,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };

        todayData.meals.push(entry);
        Storage.set(`calories_${this.currentDate}`, todayData);

        // Activity log
        Storage.push('activities', {
          id: 'act_' + Utils.generateId(),
          type: 'calories',
          text: `Logged meal: ${name} (+${calories} kcal)`,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          date: this.currentDate
        });

        // XP Awarded
        const userXP = Storage.get('userXP', { totalXP: 0, level: 1 });
        userXP.totalXP = (userXP.totalXP || 0) + 15;
        Storage.set('userXP', userXP);

        Toast.success('Meal logged successfully! (+15 XP)');
        mealForm.reset();
        this.loadCalories();
        this.loadAnalytics();
      });
    }

    // 2. Save Sleep
    const sleepForm = document.getElementById('sleepForm');
    if (sleepForm) {
      sleepForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const hours = Utils.safeFloat(document.getElementById('sleepHoursInput').value);
        const selectedRating = document.querySelector('input[name="sleepRating"]:checked');
        const rating = selectedRating ? Utils.safeInt(selectedRating.value) : 0;

        if (hours <= 0) return Toast.error('Please enter valid hours slept');

        Storage.set(`sleep_${this.currentDate}`, { hours, rating });

        Storage.push('activities', {
          id: 'act_' + Utils.generateId(),
          type: 'sleep',
          text: `Logged sleep: ${hours} hours (Quality: ${rating}/5)`,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          date: this.currentDate
        });

        Toast.success('Sleep logs updated');
        this.loadSleep();
        this.loadAnalytics();
      });
    }

    // 3. Add Exercise
    const exerciseForm = document.getElementById('addExerciseForm');
    if (exerciseForm) {
      exerciseForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const type = document.getElementById('exerciseTypeSelect').value;
        const minutes = Utils.safeInt(document.getElementById('exerciseMinInput').value);
        
        if (minutes <= 0) return Toast.error('Please enter exercise duration');

        // Estimate calories burned
        // Walking: 4 kcal/min, Jogging: 8, Gym: 6, Yoga: 3, Swimming: 7, Cycling: 6
        const factors = { Walking: 4, Jogging: 8, Gym: 6, Yoga: 3, Swimming: 7, Cycling: 6, Other: 5 };
        const factor = factors[type] || 5;
        const burned = minutes * factor;

        const data = Storage.get(`exercise_${this.currentDate}`, { minutes: 0, items: [] });
        
        const entry = {
          id: 'ex_' + Utils.generateId(),
          type, minutes, burned,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };

        data.items.push(entry);
        data.minutes = data.items.reduce((sum, item) => sum + item.minutes, 0);

        Storage.set(`exercise_${this.currentDate}`, data);

        Storage.push('activities', {
          id: 'act_' + Utils.generateId(),
          type: 'exercise',
          text: `Logged exercise: ${type} for ${minutes} mins (-${burned} kcal)`,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          date: this.currentDate
        });

        Toast.success('Exercise activity added');
        exerciseForm.reset();
        this.loadExercise();
        this.loadAnalytics();
      });
    }

    // 4. Record Weight
    const weightForm = document.getElementById('weightForm');
    if (weightForm) {
      weightForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const weight = Utils.safeFloat(document.getElementById('weightInput').value);
        if (weight <= 0) return Toast.error('Please enter a valid weight');

        Storage.set(`weight_${this.currentDate}`, { value: weight });

        Storage.push('activities', {
          id: 'act_' + Utils.generateId(),
          type: 'weight',
          text: `Recorded weight measurement: ${weight} kg`,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          date: this.currentDate
        });

        Toast.success('Weight recorded successfully');
        this.loadWeight();
        this.loadAnalytics();
      });
    }
  }
};

// Bind on DOM load
document.addEventListener('DOMContentLoaded', () => {
  Tracking.init();
});
