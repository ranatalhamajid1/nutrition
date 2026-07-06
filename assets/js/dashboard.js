/* ============================================
   NutriVerse — Dashboard Logic
   ============================================ */

const Dashboard = {
  /**
   * Initialize Dashboard
   */
  init() {
    this.loadUserData();
    this.initStats();
    this.initCharts();
    this.initWaterTracker();
    this.loadActivityFeed();
    this.setupQuickActions();
  },

  /**
   * Load user details
   */
  loadUserData() {
    const user = Storage.get('currentUser');
    if (!user) return;
    
    // Welcome message with date
    const welcomeDate = document.getElementById('welcomeDate');
    if (welcomeDate) {
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      welcomeDate.innerHTML = `📅 ${new Date().toLocaleDateString('en-US', options)}`;
    }
  },

  /**
   * Initialize Daily Stats & Progress Rings
   */
  initStats() {
    const today = Storage.today();
    
    // 1. Calories (Consumed/Target)
    const calData = Storage.get(`calories_${today}`, { consumed: 0, target: 2000, meals: [] });
    const calConsumed = calData.consumed;
    const calTarget = calData.target;
    
    const calValueEl = document.getElementById('calValue');
    const calTargetEl = document.getElementById('calTarget');
    const calProgressRing = document.getElementById('calProgressRing');
    const calPctEl = document.getElementById('calPercent');

    if (calValueEl) Utils.animateValue(calValueEl, calConsumed, 800, 0);
    if (calTargetEl) calTargetEl.textContent = `/ ${calTarget} kcal`;
    
    let calPct = calTarget > 0 ? (calConsumed / calTarget) * 100 : 0;
    calPct = Math.min(Math.round(calPct), 150); // cap display percentage at 150%
    if (calPctEl) calPctEl.textContent = `${calPct}%`;
    
    if (calProgressRing) {
      const radius = calProgressRing.r.baseVal.value;
      const circumference = 2 * Math.PI * radius;
      calProgressRing.style.strokeDasharray = `${circumference} ${circumference}`;
      
      const cappedPct = Math.min(calPct, 100);
      const offset = circumference - (cappedPct / 100) * circumference;
      calProgressRing.style.strokeDashoffset = offset;
      
      // Color coding progress circle
      if (calPct > 100) {
        calProgressRing.style.stroke = 'var(--danger)';
      } else if (calPct > 85) {
        calProgressRing.style.stroke = 'var(--success)';
      } else {
        calProgressRing.style.stroke = 'var(--primary)';
      }
    }

    // 2. Water Intake
    const waterData = Storage.get(`water_${today}`, { glasses: 0, target: 8 });
    const waterGlasses = waterData.glasses;
    const waterTarget = waterData.target;
    
    const waterValueEl = document.getElementById('waterValue');
    const waterTargetEl = document.getElementById('waterTarget');
    const waterProgressRing = document.getElementById('waterProgressRing');
    const waterPctEl = document.getElementById('waterPercent');

    if (waterValueEl) Utils.animateValue(waterValueEl, waterGlasses, 600, 0);
    if (waterTargetEl) waterTargetEl.textContent = `/ ${waterTarget} glasses`;
    
    let waterPct = waterTarget > 0 ? (waterGlasses / waterTarget) * 100 : 0;
    waterPct = Math.min(Math.round(waterPct), 100);
    if (waterPctEl) waterPctEl.textContent = `${waterPct}%`;

    if (waterProgressRing) {
      const radius = waterProgressRing.r.baseVal.value;
      const circumference = 2 * Math.PI * radius;
      waterProgressRing.style.strokeDasharray = `${circumference} ${circumference}`;
      const offset = circumference - (waterPct / 100) * circumference;
      waterProgressRing.style.strokeDashoffset = offset;
    }

    // 3. Weight Trend & Current Weight
    const weightData = Storage.get(`weight_${today}`, null) || Storage.getLastNDays('weight', 2).find(w => w.value !== null)?.value || { value: 75 };
    const currentWeight = weightData.value;
    
    const weightValueEl = document.getElementById('weightValue');
    if (weightValueEl) Utils.animateValue(weightValueEl, currentWeight, 500, 1);

    // Calculate trend from last 7 days
    const weightHistory = Storage.getLastNDays('weight', 7);
    const validWeights = weightHistory.filter(w => w.value !== null);
    const trendEl = document.getElementById('weightTrend');
    
    if (trendEl && validWeights.length >= 2) {
      const firstWeight = validWeights[0].value.value;
      const lastWeight = validWeights[validWeights.length - 1].value.value;
      const diff = Utils.round(lastWeight - firstWeight, 1);
      
      if (diff < 0) {
        trendEl.className = 'trend-arrow down';
        trendEl.innerHTML = `⬇️ ${Math.abs(diff)} kg (7d)`;
      } else if (diff > 0) {
        trendEl.className = 'trend-arrow up';
        trendEl.innerHTML = `⬆️ ${diff} kg (7d)`;
      } else {
        trendEl.className = 'trend-arrow stable';
        trendEl.innerHTML = `➡️ Stable`;
      }
    }

    // 4. BMI & Health Category
    // Let's load the patient or current weight and height to get BMI
    const patients = Storage.get('patients', []);
    let heightCm = 175; // fallback
    if (patients.length > 0) {
      const p = patients[0];
      heightCm = Utils.feetInchesToCm(p.heightFeet || 5, p.heightInches || 8);
    }
    
    const bmiVal = Formulas.bmi(currentWeight, heightCm);
    const bmiValEl = document.getElementById('bmiValue');
    if (bmiValEl) Utils.animateValue(bmiValEl, bmiVal, 500, 1);

    const bmiBadge = document.getElementById('bmiBadge');
    if (bmiBadge) {
      const cat = Formulas.bmiCategory(bmiVal);
      bmiBadge.textContent = cat;
      
      // Color-coding BMI category
      if (cat === 'Normal Weight') {
        bmiBadge.style.background = 'var(--success-bg)';
        bmiBadge.style.color = 'var(--success)';
      } else if (cat === 'Underweight') {
        bmiBadge.style.background = 'var(--info-bg)';
        bmiBadge.style.color = 'var(--info)';
      } else if (cat === 'Overweight') {
        bmiBadge.style.background = 'var(--warning-bg)';
        bmiBadge.style.color = 'var(--warning)';
      } else {
        bmiBadge.style.background = 'var(--danger-bg)';
        bmiBadge.style.color = 'var(--danger)';
      }
    }

    // 5. Diet Adherence calculation
    // Average difference between consumed and target over last 7 days
    const calHistory = Storage.getLastNDays('calories', 7);
    let adherenceScore = 100;
    let totalDiffPct = 0;
    let activeDays = 0;
    
    calHistory.forEach(day => {
      if (day.value !== null) {
        const diff = Math.abs(day.value.consumed - day.value.target);
        const diffPct = (diff / day.value.target) * 100;
        totalDiffPct += diffPct;
        activeDays++;
      }
    });

    if (activeDays > 0) {
      const avgDiffPct = totalDiffPct / activeDays;
      adherenceScore = Math.max(0, Math.round(100 - avgDiffPct));
    }

    const adherenceValEl = document.getElementById('adherenceValue');
    const adherenceRingFill = document.getElementById('adherenceRingFill');
    if (adherenceValEl) Utils.animateValue(adherenceValEl, adherenceScore, 1000, 0, '', '%');
    
    if (adherenceRingFill) {
      const radius = 70;
      const circumference = 2 * Math.PI * radius;
      adherenceRingFill.style.strokeDasharray = `${circumference} ${circumference}`;
      const offset = circumference - (adherenceScore / 100) * circumference;
      adherenceRingFill.style.strokeDashoffset = offset;
      
      if (adherenceScore > 85) {
        adherenceRingFill.style.stroke = 'var(--success)';
      } else if (adherenceScore > 65) {
        adherenceRingFill.style.stroke = 'var(--warning)';
      } else {
        adherenceRingFill.style.stroke = 'var(--danger)';
      }
    }

    // Adherence Sub-values (today's deficit/surplus)
    const calDiff = calConsumed - calTarget;
    const diffValEl = document.getElementById('todayCalDiff');
    const diffLabelEl = document.getElementById('todayCalDiffLabel');
    if (diffValEl && diffLabelEl) {
      if (calDiff < 0) {
        diffValEl.textContent = `${Math.abs(calDiff)} kcal`;
        diffValEl.style.color = 'var(--success)';
        diffLabelEl.textContent = 'Under Target';
      } else if (calDiff > 0) {
        diffValEl.textContent = `+${calDiff} kcal`;
        diffValEl.style.color = 'var(--danger)';
        diffLabelEl.textContent = 'Over Target';
      } else {
        diffValEl.textContent = '0 kcal';
        diffValEl.style.color = 'var(--primary)';
        diffLabelEl.textContent = 'Perfect Balance';
      }
    }
  },

  /**
   * Initialize Charts (Calorie 7-day, Weight 7-day, Macros pie chart)
   */
  initCharts() {
    // Destroy existing chart instances first to prevent duplicates
    Charts.destroyAll();

    const last7Days = Storage.getLastNDays('calories', 7);
    const labels = last7Days.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    });

    // 1. Calorie Bar Chart (Consumed vs Target)
    const consumedData = last7Days.map(d => d.value ? d.value.consumed : 0);
    const targetData = last7Days.map(d => d.value ? d.value.target : 2000);
    const colors = Charts.getColors();
    
    Charts.createBarChart('calorieChart', labels, [
      {
        label: 'Consumed',
        data: consumedData,
        color: colors.primary
      },
      {
        label: 'Target',
        data: targetData,
        color: colors.border
      }
    ], {
      stacked: false,
      title: '7-Day Calorie Intakes'
    });

    // 2. Weight Trend Chart (Line Chart)
    const last7Weight = Storage.getLastNDays('weight', 7);
    const weightLabels = last7Weight.map(d => {
      const date = new Date(d.date);
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    });
    const weightValues = last7Weight.map(d => d.value ? d.value.value : null);
    
    Charts.createLineChart('weightChart', weightLabels, [
      {
        label: 'Weight (kg)',
        data: weightValues,
        color: colors.info,
        fill: false
      }
    ], {
      title: '7-Day Weight Trend'
    });

    // 3. Macro Pie Chart
    // Get macros from today's meals
    const today = Storage.today();
    const todayCal = Storage.get(`calories_${today}`, { consumed: 0, target: 2200, meals: [] });
    
    let carbsG = 0;
    let proteinG = 0;
    let fatG = 0;

    todayCal.meals.forEach(m => {
      carbsG += Utils.safeFloat(m.carbs);
      proteinG += Utils.safeFloat(m.protein);
      fatG += Utils.safeFloat(m.fat);
    });

    // Fallback default macros to display nice split if no meals recorded yet
    if (carbsG === 0 && proteinG === 0 && fatG === 0) {
      carbsG = 225; // 50%
      proteinG = 90; // 20%
      fatG = 60; // 30%
    }

    const totalMacros = carbsG + proteinG + fatG;
    const carbsPct = totalMacros > 0 ? Math.round((carbsG / totalMacros) * 100) : 50;
    const proteinPct = totalMacros > 0 ? Math.round((proteinG / totalMacros) * 100) : 20;
    const fatPct = totalMacros > 0 ? Math.round((fatG / totalMacros) * 100) : 30;

    // Update legends
    document.getElementById('carbsLegendVal').textContent = `${Math.round(carbsG)}g (${carbsPct}%)`;
    document.getElementById('proteinLegendVal').textContent = `${Math.round(proteinG)}g (${proteinPct}%)`;
    document.getElementById('fatLegendVal').textContent = `${Math.round(fatG)}g (${fatPct}%)`;
    
    // Update progress bars
    const carbFill = document.getElementById('carbFill');
    const proteinFill = document.getElementById('proteinFill');
    const fatFill = document.getElementById('fatFill');
    
    if (carbFill) carbFill.style.width = `${carbsPct}%`;
    if (proteinFill) proteinFill.style.width = `${proteinPct}%`;
    if (fatFill) fatFill.style.width = `${fatPct}%`;

    Charts.createPieChart('macroChart', ['Carbohydrates', 'Proteins', 'Fats'], [carbsG, proteinG, fatG], {
      colors: ['#f59e0b', '#ef4444', '#3b82f6'],
      cutout: '70%',
      showLegend: false
    });
  },

  /**
   * Initialize Water Tracker Widget
   */
  initWaterTracker() {
    const today = Storage.today();
    const waterData = Storage.get(`water_${today}`, { glasses: 0, target: 8 });
    let glasses = waterData.glasses;
    const target = waterData.target;
    
    const container = document.getElementById('waterGlasses');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Render glass icons
    for (let i = 1; i <= target; i++) {
      const glass = document.createElement('div');
      glass.className = `water-glass ${i <= glasses ? 'filled' : ''}`;
      glass.dataset.index = i;
      glass.innerHTML = `<span class="glass-icon">🥛</span>`;
      
      glass.addEventListener('click', () => {
        const index = parseInt(glass.dataset.index);
        
        if (glass.classList.contains('filled')) {
          // If clicked a filled glass, let's toggle it (remove water)
          glasses = index - 1; // set glasses back to index - 1
        } else {
          // Fill up to this index
          glasses = index;
        }

        // Save
        waterData.glasses = glasses;
        Storage.set(`water_${today}`, waterData);
        
        // Add activity
        Storage.push('activities', {
          id: 'act_' + Utils.generateId(),
          type: 'water',
          text: glasses > 0 ? `Logged ${glasses} glasses of water intake` : 'Reset water intake tracker',
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          date: today
        });
        
        // Refresh stats & widget
        Dashboard.initStats();
        Dashboard.initWaterTracker();
        Dashboard.loadActivityFeed();
        
        Toast.success(`Water intake updated: ${glasses}/${target} glasses`);
      });
      
      container.appendChild(glass);
    }
    
    // Quick Add Button (For adding more than target)
    const addBtn = document.getElementById('addWaterBtn');
    if (addBtn) {
      addBtn.onclick = () => {
        glasses++;
        waterData.glasses = glasses;
        if (glasses > waterData.target) {
          waterData.target = glasses; // extend target if exceeded
        }
        Storage.set(`water_${today}`, waterData);
        
        Storage.push('activities', {
          id: 'act_' + Utils.generateId(),
          type: 'water',
          text: `Logged ${glasses} glasses of water intake`,
          time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          date: today
        });

        Dashboard.initStats();
        Dashboard.initWaterTracker();
        Dashboard.loadActivityFeed();
        
        Toast.success(`Added a glass! Total: ${glasses} glasses`);
      };
    }
  },

  /**
   * Load Recent Activities Feed
   */
  loadActivityFeed() {
    const today = Storage.today();
    let activities = Storage.get('activities', []);
    
    // Seed default activities if empty
    if (activities.length === 0) {
      activities = [
        { id: 'act_1', type: 'plan', text: 'Created standard Pakistani Diet Plan (1800 kcal) for Ahmed Raza', time: '10:15 AM', date: today },
        { id: 'act_2', type: 'calories', text: 'Logged Breakfast: 2 Roti, Egg Omelet, Chai', time: '08:30 AM', date: today },
        { id: 'act_3', type: 'weight', text: 'Recorded weight measurement: 92 kg', time: '08:00 AM', date: today },
        { id: 'act_4', type: 'water', text: 'Logged 4 glasses of water', time: 'Yesterday', date: today }
      ];
      Storage.set('activities', activities);
    }

    const feedContainer = document.getElementById('activityFeed');
    if (!feedContainer) return;
    
    feedContainer.innerHTML = '';
    
    // Take recent 5
    const recent = activities.slice(-5).reverse();
    
    const icons = {
      calories: '🍎',
      water: '💧',
      weight: '⚖️',
      exercise: '🏃',
      sleep: '🌙',
      plan: '📋'
    };

    const iconClasses = {
      calories: 'calories-icon',
      water: 'water-icon',
      weight: 'weight-icon',
      exercise: 'exercise-icon',
      sleep: 'sleep-icon',
      plan: 'plan-icon'
    };

    recent.forEach(act => {
      const item = document.createElement('div');
      item.className = 'activity-item';
      item.innerHTML = `
        <div class="activity-icon ${iconClasses[act.type] || 'plan-icon'}">
          ${icons[act.type] || '🔔'}
        </div>
        <div class="activity-content">
          <p class="activity-text">${act.text}</p>
          <div class="activity-time">${act.time}</div>
        </div>
      `;
      feedContainer.appendChild(item);
    });
  },

  /**
   * Setup Quick Action Button Listeners
   */
  setupQuickActions() {
    // Quick actions are naturally anchor links, so they redirect to other html files.
    // Ensure all target HTML files exist.
  }
};

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
  Dashboard.init();
});
