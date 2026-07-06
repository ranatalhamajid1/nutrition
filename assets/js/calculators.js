/* ============================================
   NutriVerse — 15 Calculators Logic
   ============================================ */

const Calculators = {
  /**
   * Initialize Calculators Page
   */
  init() {
    this.bindCardToggles();
    this.bindSearchAndFilters();
    this.bindCalculators();
  },

  /**
   * Bind card expand/collapse triggers
   */
  bindCardToggles() {
    const grid = document.getElementById('calcGrid');
    if (!grid) return;

    grid.addEventListener('click', (e) => {
      const cardHeader = e.target.closest('.calc-card-header');
      if (!cardHeader) return;

      const card = cardHeader.closest('.calc-card');
      const isAlreadyActive = card.classList.contains('active');

      // Collapse other active cards
      document.querySelectorAll('.calc-card.active').forEach(c => {
        c.classList.remove('active');
        // Scroll back if needed
      });

      if (!isAlreadyActive) {
        card.classList.add('active');
        // Scroll into view smoothly
        setTimeout(() => {
          card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 150);
      }
    });
  },

  /**
   * Search and Filter logic
   */
  bindSearchAndFilters() {
    const searchInput = document.getElementById('calcSearch');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cards = document.querySelectorAll('.calc-card');
    const countEl = document.getElementById('calcCount');

    const filterCards = () => {
      const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
      const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
      
      let visibleCount = 0;

      cards.forEach(card => {
        const title = card.querySelector('.calc-card-title').textContent.toLowerCase();
        const desc = card.querySelector('.calc-card-desc').textContent.toLowerCase();
        const category = card.dataset.category || '';
        
        const matchesQuery = title.includes(query) || desc.includes(query);
        const matchesFilter = activeFilter === 'all' || category === activeFilter;

        if (matchesQuery && matchesFilter) {
          card.classList.remove('hidden-card');
          visibleCount++;
        } else {
          card.classList.add('hidden-card');
          card.classList.remove('active'); // Collapse if filtered out
        }
      });

      if (countEl) {
        countEl.textContent = `Showing ${visibleCount} of 15 calculators`;
      }
    };

    if (searchInput) {
      searchInput.addEventListener('input', filterCards);
    }

    filterBtns.forEach(btn => {
      btn.addEventListener('click', function() {
        filterBtns.forEach(b => b.classList.remove('active', 'btn-primary'));
        filterBtns.forEach(b => b.classList.add('btn-outline'));
        
        this.classList.add('active', 'btn-primary');
        this.classList.remove('btn-outline');
        
        filterCards();
      });
    });
  },

  /**
   * Bind calculate button handlers
   */
  bindCalculators() {
    // 1. BMI
    this.setupCalculator('bmi', () => {
      const weight = Utils.safeFloat(document.getElementById('c1_weight').value);
      const heightFt = Utils.safeInt(document.getElementById('c1_heightFeet').value);
      const heightIn = Utils.safeInt(document.getElementById('c1_heightInches').value);
      
      if (weight <= 0) return Toast.error('Please enter a valid weight');
      
      const heightCm = Utils.feetInchesToCm(heightFt, heightIn);
      const bmi = Formulas.bmi(weight, heightCm);
      const catObj = Formulas.bmiCategory(bmi);
      const cat = catObj.category;
      const risk = catObj.risk;

      let badgeTheme = 'badge-green';
      let cardTheme = 'green';
      if (cat.includes('Obese')) { badgeTheme = 'badge-red'; cardTheme = 'red'; }
      else if (cat === 'Overweight') { badgeTheme = 'badge-orange'; cardTheme = 'orange'; }
      else if (cat.includes('Underweight') || cat.includes('Thinness')) { badgeTheme = 'badge-blue'; cardTheme = 'blue'; }

      this.renderResults('bmi', `
        <div class="result-primary">
          <div class="result-big-value">${bmi}</div>
          <div class="result-big-label">Body Mass Index (BMI)</div>
          <span class="health-badge ${badgeTheme}">${cat}</span>
        </div>
        <div class="result-card ${cardTheme}" style="margin-top: 10px;">
          <div style="font-weight: bold;">Health Risk Status:</div>
          <div>${risk}</div>
        </div>
      `);
    });

    // 2. BMR
    this.setupCalculator('bmr', () => {
      const weight = Utils.safeFloat(document.getElementById('c2_weight').value);
      const height = Utils.safeFloat(document.getElementById('c2_height').value);
      const age = Utils.safeInt(document.getElementById('c2_age').value);
      const gender = document.getElementById('c2_gender').value;

      if (weight <= 0 || height <= 0 || age <= 0) return Toast.error('Please enter valid inputs');

      const mifflin = Formulas.bmrMifflin(weight, height, age, gender);
      const harris = Formulas.bmrHarrisBenedict(weight, height, age, gender);

      this.renderResults('bmr', `
        <div class="calc-result-grid cols-2">
          <div class="result-card green">
            <div class="result-value">${Math.round(mifflin)}</div>
            <div class="result-label">Mifflin-St Jeor</div>
            <div class="result-sub">kcal / day</div>
          </div>
          <div class="result-card blue">
            <div class="result-value">${Math.round(harris)}</div>
            <div class="result-label">Harris-Benedict</div>
            <div class="result-sub">kcal / day</div>
          </div>
        </div>
        <p style="font-size: 11px; color: var(--text-muted); text-align: center; margin-top: 8px;">
          * Mifflin-St Jeor is recommended for clinical evaluations.
        </p>
      `);
    });

    // 3. TDEE
    this.setupCalculator('tdee', () => {
      const bmr = Utils.safeFloat(document.getElementById('c3_bmr').value);
      const activity = Utils.safeFloat(document.getElementById('c3_activity').value);

      if (bmr <= 0) return Toast.error('Please enter a valid BMR');

      const tdee = bmr * activity;

      this.renderResults('tdee', `
        <div class="result-primary">
          <div class="result-big-value">${Math.round(tdee)}</div>
          <div class="result-big-label">Total Daily Energy Expenditure</div>
          <div style="font-size: 12px; opacity: 0.85; margin-top: 6px;">Daily Calories for Weight Maintenance</div>
        </div>
      `);
    });

    // 4. Water Intake
    this.setupCalculator('water', () => {
      const weight = Utils.safeFloat(document.getElementById('c4_weight').value);
      const activity = document.getElementById('c4_activity').value;

      if (weight <= 0) return Toast.error('Please enter weight');

      // Base: 35ml per kg of body weight
      let waterMl = weight * 35;
      if (activity === 'moderate') waterMl += 500;
      if (activity === 'active') waterMl += 1000;

      const liters = Utils.round(waterMl / 1000, 1);
      const glasses = Math.round(waterMl / 250); // 250ml per glass

      this.renderResults('water', `
        <div class="calc-result-grid cols-2">
          <div class="result-card blue">
            <div class="result-value">${liters} L</div>
            <div class="result-label">Liters Per Day</div>
          </div>
          <div class="result-card teal">
            <div class="result-value">${glasses}</div>
            <div class="result-label">Glasses (250ml)</div>
          </div>
        </div>
      `);
    });

    // 5. Body Fat (Navy Method)
    this.setupCalculator('bodyfat', () => {
      const gender = document.getElementById('c5_gender').value;
      const height = Utils.safeFloat(document.getElementById('c5_height').value);
      const neck = Utils.safeFloat(document.getElementById('c5_neck').value);
      const waist = Utils.safeFloat(document.getElementById('c5_waist').value);
      const hipEl = document.getElementById('c5_hip_row');
      const hip = hipEl && !hipEl.classList.contains('hidden') ? Utils.safeFloat(document.getElementById('c5_hip').value) : 0;

      if (height <= 0 || neck <= 0 || waist <= 0 || (gender === 'female' && hip <= 0)) {
        return Toast.error('Please fill in all circumference dimensions');
      }

      let bodyFat = 0;
      if (gender === 'male') {
        bodyFat = 86.010 * Math.log10(waist - neck) - 70.041 * Math.log10(height) + 36.76;
      } else {
        bodyFat = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(height) - 78.387;
      }

      bodyFat = Utils.round(bodyFat, 1);
      if (bodyFat < 2 || bodyFat > 60) return Toast.error('Invalid calculations. Verify measurements.');

      // Categories
      let category = 'Normal';
      let theme = 'green';
      if (gender === 'male') {
        if (bodyFat > 25) { category = 'Obese'; theme = 'red'; }
        else if (bodyFat > 18) { category = 'Average'; theme = 'orange'; }
        else if (bodyFat > 14) { category = 'Fitness'; theme = 'green'; }
        else if (bodyFat > 6) { category = 'Essential'; theme = 'blue'; }
        else { category = 'Low'; theme = 'yellow'; }
      } else {
        if (bodyFat > 32) { category = 'Obese'; theme = 'red'; }
        else if (bodyFat > 25) { category = 'Average'; theme = 'orange'; }
        else if (bodyFat > 21) { category = 'Fitness'; theme = 'green'; }
        else if (bodyFat > 10) { category = 'Essential'; theme = 'blue'; }
        else { category = 'Low'; theme = 'yellow'; }
      }

      this.renderResults('bodyfat', `
        <div class="result-primary">
          <div class="result-big-value">${bodyFat}%</div>
          <div class="result-big-label">Body Fat Percentage</div>
          <span class="health-badge badge-${theme}">${category}</span>
        </div>
      `);
    });

    // Handle gender select toggle for body fat calculator
    const bfGender = document.getElementById('c5_gender');
    if (bfGender) {
      bfGender.addEventListener('change', function() {
        const hipRow = document.getElementById('c5_hip_row');
        if (hipRow) {
          hipRow.classList.toggle('hidden', this.value !== 'female');
        }
      });
    }

    // 6. Pregnancy Calorie
    this.setupCalculator('pregnancy', () => {
      const weight = Utils.safeFloat(document.getElementById('c6_weight').value);
      const height = Utils.safeFloat(document.getElementById('c6_height').value);
      const age = Utils.safeInt(document.getElementById('c6_age').value);
      const trimester = document.getElementById('c6_trimester').value;

      if (weight <= 0 || height <= 0 || age <= 0) return Toast.error('Please enter valid data');

      const bmr = Formulas.bmrMifflin(weight, height, age, 'female');
      const baseTdee = bmr * 1.375; // assume light activity baseline

      let addedCal = 0;
      if (trimester === 't2') addedCal = 340;
      if (trimester === 't3') addedCal = 450;

      const totalRx = Math.round(baseTdee + addedCal);

      this.renderResults('pregnancy', `
        <div class="result-primary">
          <div class="result-big-value">${totalRx} kcal</div>
          <div class="result-big-label">Pregnancy Calorie Target</div>
          <div style="font-size: 11px; margin-top: 4px; opacity: 0.9;">Includes +${addedCal} kcal trimester buffer</div>
        </div>
      `);
    });

    // 7. Child Growth
    this.setupCalculator('child', () => {
      const age = Utils.safeFloat(document.getElementById('c7_age').value);
      const gender = document.getElementById('c7_gender').value;
      const weight = Utils.safeFloat(document.getElementById('c7_weight').value);
      const height = Utils.safeFloat(document.getElementById('c7_height').value);

      if (age < 2 || age > 20 || weight <= 0 || height <= 0) {
        return Toast.error('Valid growth age range is 2 to 20 years');
      }

      const bmi = Formulas.bmi(weight, height);
      
      // Simplified CDC percentile categorization logic
      let cat = 'Healthy Weight';
      let theme = 'green';
      if (bmi > 25) { cat = 'Obese (>=95th pct)'; theme = 'red'; }
      else if (bmi > 22) { cat = 'Overweight (85th-95th pct)'; theme = 'orange'; }
      else if (bmi < 14) { cat = 'Underweight (<5th pct)'; theme = 'blue'; }

      this.renderResults('child', `
        <div class="result-primary">
          <div class="result-big-value">${bmi}</div>
          <div class="result-big-label">Child BMI</div>
          <span class="health-badge badge-${theme}">${cat}</span>
        </div>
      `);
    });

    // 8. Ideal Weight (Comparison)
    this.setupCalculator('idealweight', () => {
      const heightFt = Utils.safeInt(document.getElementById('c8_heightFeet').value);
      const heightIn = Utils.safeInt(document.getElementById('c8_heightInches').value);
      const gender = document.getElementById('c8_gender').value;

      const heightCm = Utils.feetInchesToCm(heightFt, heightIn);
      const devine = Formulas.ibwDevine(heightCm, gender);
      
      // Calculate other formulas
      const inchesOver5Ft = Math.max(0, (heightCm / 2.54) - 60);
      let robinson = 0;
      let miller = 0;
      let hamwi = 0;

      if (gender === 'male') {
        robinson = Utils.round(52 + 1.9 * inchesOver5Ft, 1);
        miller = Utils.round(56.2 + 1.41 * inchesOver5Ft, 1);
        hamwi = Utils.round(48.0 + 2.7 * inchesOver5Ft, 1);
      } else {
        robinson = Utils.round(49 + 1.7 * inchesOver5Ft, 1);
        miller = Utils.round(53.1 + 1.36 * inchesOver5Ft, 1);
        hamwi = Utils.round(45.5 + 2.2 * inchesOver5Ft, 1);
      }

      this.renderResults('idealweight', `
        <div class="comparison-table-wrap">
          <table class="comparison-table">
            <thead>
              <tr>
                <th>Formula</th>
                <th>Ideal Weight</th>
              </tr>
            </thead>
            <tbody>
              <tr class="highlight-row">
                <td class="formula-name">Devine Formula (Clinical Std)</td>
                <td class="value-cell">${devine} kg</td>
              </tr>
              <tr>
                <td class="formula-name">Hamwi Formula</td>
                <td class="value-cell">${hamwi} kg</td>
              </tr>
              <tr>
                <td class="formula-name">Robinson Formula</td>
                <td class="value-cell">${robinson} kg</td>
              </tr>
              <tr>
                <td class="formula-name">Miller Formula</td>
                <td class="value-cell">${miller} kg</td>
              </tr>
            </tbody>
          </table>
        </div>
      `);
    });

    // 9. Calorie Deficit Timeline
    this.setupCalculator('deficit', () => {
      const tdee = Utils.safeFloat(document.getElementById('c9_tdee').value);
      const deficit = Utils.safeFloat(document.getElementById('c9_deficit').value);

      if (tdee <= 0 || deficit <= 0) return Toast.error('Please enter valid TDEE');
      if (deficit >= tdee * 0.4) return Toast.warning('Calorie deficit is highly aggressive. Recommended deficit is 300-500 kcal.');

      // 7700 kcal deficit = 1 kg loss
      const targetIntake = tdee - deficit;
      const weeklyLoss = Utils.round((deficit * 7) / 7700, 2);
      const daysFor5kg = Math.round(38500 / deficit);

      this.renderResults('deficit', `
        <div class="calc-result-grid cols-3">
          <div class="result-card green">
            <div class="result-value">${Math.round(targetIntake)}</div>
            <div class="result-label">Target Intake</div>
            <div class="result-sub">kcal/day</div>
          </div>
          <div class="result-card blue">
            <div class="result-value">${weeklyLoss} kg</div>
            <div class="result-label">Weekly Loss</div>
          </div>
          <div class="result-card orange">
            <div class="result-value">${daysFor5kg}</div>
            <div class="result-label">Days to lose 5kg</div>
          </div>
        </div>
      `);
    });

    // 10. Macro Calculator
    this.setupCalculator('macro', () => {
      const calories = Utils.safeFloat(document.getElementById('c10_calories').value);
      const carbsPct = Utils.safeInt(document.getElementById('c10_carbs').value);
      const proteinPct = Utils.safeInt(document.getElementById('c10_protein').value);
      const fatPct = Utils.safeInt(document.getElementById('c10_fat').value);

      if (calories <= 0) return Toast.error('Please enter calories');
      if (carbsPct + proteinPct + fatPct !== 100) {
        return Toast.error('Macronutrient percentages must sum to exactly 100%');
      }

      const carbsG = Math.round((calories * (carbsPct / 100)) / 4);
      const proteinG = Math.round((calories * (proteinPct / 100)) / 4);
      const fatG = Math.round((calories * (fatPct / 100)) / 9);

      this.renderResults('macro', `
        <div class="calc-result-grid cols-3">
          <div class="result-card orange">
            <div class="result-value">${carbsG}g</div>
            <div class="result-label">Carbs (${carbsPct}%)</div>
          </div>
          <div class="result-card red">
            <div class="result-value">${proteinG}g</div>
            <div class="result-label">Protein (${proteinPct}%)</div>
          </div>
          <div class="result-card blue">
            <div class="result-value">${fatG}g</div>
            <div class="result-label">Fat (${fatPct}%)</div>
          </div>
        </div>
      `);
    });

    // 11. Intermittent Fasting Planner
    this.setupCalculator('fasting', () => {
      const method = document.getElementById('c11_method').value;
      const startTime = document.getElementById('c11_start').value;

      if (!startTime) return Toast.error('Please select start eating window time');

      // Parse hours and minutes
      const [startHour, startMin] = startTime.split(':').map(Number);
      
      let eatingWindow = 8;
      if (method === '18:6') eatingWindow = 6;
      if (method === '20:4') eatingWindow = 4;
      if (method === '24:0') eatingWindow = 0;

      const formatTime = (h, m) => {
        const period = h >= 12 ? 'PM' : 'AM';
        const displayHour = h % 12 || 12;
        const displayMin = m.toString().padStart(2, '0');
        return `${displayHour}:${displayMin} ${period}`;
      };

      const endHour = (startHour + eatingWindow) % 24;

      this.renderResults('fasting', `
        <div class="schedule-timeline">
          <div class="schedule-item">
            <div class="schedule-dot eating"></div>
            <div class="schedule-time">${formatTime(startHour, startMin)}</div>
            <div class="schedule-label">Eating Window Starts (Meals logged)</div>
          </div>
          <div class="schedule-item">
            <div class="schedule-dot eating"></div>
            <div class="schedule-time">${formatTime(endHour, startMin)}</div>
            <div class="schedule-label">Eating Window Ends (Fasting period starts)</div>
          </div>
        </div>
      `);
    });

    // 12. Glycemic Load
    this.setupCalculator('glycemic', () => {
      const gi = Utils.safeFloat(document.getElementById('c12_gi').value);
      const carbs = Utils.safeFloat(document.getElementById('c12_carbs').value);

      if (gi <= 0 || carbs <= 0) return Toast.error('Please enter valid glycemic index and carbohydrate load');

      const gl = Utils.round((gi * carbs) / 100, 1);
      
      let cat = 'High Glycemic Load (>=20)';
      let theme = 'red';
      if (gl <= 10) { cat = 'Low Glycemic Load (<=10)'; theme = 'green'; }
      else if (gl <= 19) { cat = 'Medium Glycemic Load (11-19)'; theme = 'orange'; }

      this.renderResults('glycemic', `
        <div class="result-primary">
          <div class="result-big-value">${gl}</div>
          <div class="result-big-label">Glycemic Load (GL)</div>
          <span class="health-badge badge-${theme}">${cat}</span>
        </div>
      `);
    });

    // 13. Protein Intake
    this.setupCalculator('protein', () => {
      const weight = Utils.safeFloat(document.getElementById('c13_weight').value);
      const activity = document.getElementById('c13_activity').value;

      if (weight <= 0) return Toast.error('Please enter weight');

      let factor = 0.8; // sedentary baseline
      if (activity === 'cardio') factor = 1.3;
      if (activity === 'hypertrophy') factor = 1.8;
      if (activity === 'clinical') factor = 1.4;

      const proteinG = Utils.round(weight * factor, 0);

      this.renderResults('protein', `
        <div class="result-primary">
          <div class="result-big-value">${proteinG}g</div>
          <div class="result-big-label">Recommended Protein Daily</div>
          <div style="font-size: 11px; margin-top: 4px; opacity: 0.9;">Based on multiplier factor of ${factor}g/kg</div>
        </div>
      `);
    });

    // 14. Meal Timing
    this.setupCalculator('mealtimes', () => {
      const wake = document.getElementById('c14_wake').value;
      const sleep = document.getElementById('c14_sleep').value;
      const count = Utils.safeInt(document.getElementById('c14_count').value);

      if (!wake || !sleep) return Toast.error('Please enter wake and sleep times');

      const parseTime = (t) => {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
      };

      const formatMin = (m) => {
        const h = Math.floor(m / 60) % 24;
        const min = (m % 60).toString().padStart(2, '0');
        const period = h >= 12 ? 'PM' : 'AM';
        const displayHour = h % 12 || 12;
        return `${displayHour}:${min} ${period}`;
      };

      const wakeMin = parseTime(wake);
      let sleepMin = parseTime(sleep);
      if (sleepMin < wakeMin) sleepMin += 1440; // overnight boundary

      const activeMin = sleepMin - wakeMin;
      const interval = activeMin / (count + 1);

      let html = `<div class="meal-times-list">`;
      const mealLabels = ['Breakfast', 'Morning Snack', 'Lunch', 'Afternoon Snack', 'Dinner', 'Late Snack'];

      for (let i = 1; i <= count; i++) {
        const mealTime = wakeMin + i * interval;
        html += `
          <div class="meal-time-item">
            <div class="meal-time-num">${i}</div>
            <span class="meal-time-name">${mealLabels[i-1] || 'Meal ' + i}</span>
            <span class="meal-time-clock">${formatMin(mealTime)}</span>
          </div>
        `;
      }
      html += `</div>`;

      this.renderResults('mealtimes', html);
    });

    // 15. Nutrition Label Analyzer
    this.setupCalculator('analyzer', () => {
      const calories = Utils.safeFloat(document.getElementById('c15_cal').value);
      const carbs = Utils.safeFloat(document.getElementById('c15_carbs').value);
      const protein = Utils.safeFloat(document.getElementById('c15_protein').value);
      const fat = Utils.safeFloat(document.getElementById('c15_fat').value);
      const fiber = Utils.safeFloat(document.getElementById('c15_fiber').value);
      const sodium = Utils.safeFloat(document.getElementById('c15_sodium').value); // mg

      if (calories <= 0) return Toast.error('Please enter calories');

      // % DV (Daily Value base: 2000 kcal reference)
      // Carbs reference: 275g
      // Protein: 50g
      // Fat: 78g
      // Fiber: 28g
      // Sodium: 2300mg
      const carbsPct = Math.round((carbs / 275) * 100);
      const proteinPct = Math.round((protein / 50) * 100);
      const fatPct = Math.round((fat / 78) * 100);
      const fiberPct = Math.round((fiber / 28) * 100);
      const sodiumPct = Math.round((sodium / 2300) * 100);

      // Score Calculation
      let score = 50; // baseline
      if (fiber > 4) score += 15;
      if (protein > 10) score += 15;
      if (fat < 5) score += 10;
      if (sodium > 500) score -= 15;
      if (calories > 400) score -= 10;
      score = Utils.clamp(score, 10, 100);

      let rating = 'Moderate';
      let theme = 'moderate';
      if (score >= 80) { rating = 'Excellent (High Nutrient Density)'; theme = 'excellent'; }
      else if (score >= 60) { rating = 'Good Option'; theme = 'good'; }
      else if (score < 40) { rating = 'Poor Option (Highly Processed)'; theme = 'poor'; }

      const getTheme = (pct) => {
        if (pct > 20) return 'high';
        if (pct > 5) return 'medium';
        return 'low';
      };

      this.renderResults('analyzer', `
        <div class="nutrition-rating ${theme}">
          🍎 Nutrition Health Score: ${score} / 100 (${rating})
        </div>
        
        <div class="dv-bars" style="margin-top: 15px;">
          <div class="dv-bar-group">
            <div class="dv-bar-label"><span>Carbohydrates (${carbs}g)</span><span class="dv-pct">${carbsPct}% DV</span></div>
            <div class="dv-bar"><div class="dv-bar-fill low" style="width: ${Utils.clamp(carbsPct, 2, 100)}%;"></div></div>
          </div>
          <div class="dv-bar-group">
            <div class="dv-bar-label"><span>Protein (${protein}g)</span><span class="dv-pct">${proteinPct}% DV</span></div>
            <div class="dv-bar"><div class="dv-bar-fill low" style="width: ${Utils.clamp(proteinPct, 2, 100)}%;"></div></div>
          </div>
          <div class="dv-bar-group">
            <div class="dv-bar-label"><span>Total Fat (${fat}g)</span><span class="dv-pct">${fatPct}% DV</span></div>
            <div class="dv-bar"><div class="dv-bar-fill ${getTheme(fatPct)}" style="width: ${Utils.clamp(fatPct, 2, 100)}%;"></div></div>
          </div>
          <div class="dv-bar-group">
            <div class="dv-bar-label"><span>Dietary Fiber (${fiber}g)</span><span class="dv-pct">${fiberPct}% DV</span></div>
            <div class="dv-bar"><div class="dv-bar-fill low" style="width: ${Utils.clamp(fiberPct, 2, 100)}%;"></div></div>
          </div>
          <div class="dv-bar-group">
            <div class="dv-bar-label"><span>Sodium (${sodium}mg)</span><span class="dv-pct">${sodiumPct}% DV</span></div>
            <div class="dv-bar"><div class="dv-bar-fill ${getTheme(sodiumPct)}" style="width: ${Utils.clamp(sodiumPct, 2, 100)}%;"></div></div>
          </div>
        </div>
      `);
    });
  },

  /**
   * Helper: Bind click event for a specific calculator submit button
   */
  setupCalculator(id, calculateFn) {
    const btn = document.getElementById(`calc_btn_${id}`);
    const resetBtn = document.getElementById(`reset_btn_${id}`);

    if (btn) {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        calculateFn();
        Toast.success('Calculated!');
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const card = resetBtn.closest('.calc-card');
        const form = card.querySelector('form');
        if (form) form.reset();
        
        const placeholder = card.querySelector('.calc-results-placeholder');
        const results = card.querySelector('.calc-results-output');
        
        if (placeholder) placeholder.style.display = 'flex';
        if (results) {
          results.style.display = 'none';
          results.innerHTML = '';
        }
      });
    }
  },

  /**
   * Helper: Render HTML string into the output container of a specific calculator card
   */
  renderResults(id, html) {
    const card = document.querySelector(`.calc-card[data-calc="${id}"]`);
    if (!card) return;

    const placeholder = card.querySelector('.calc-results-placeholder');
    const output = card.querySelector('.calc-results-output');

    if (placeholder) placeholder.style.display = 'none';
    if (output) {
      output.style.display = 'grid';
      output.innerHTML = html;
    }
  }
};

// Bind on DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  Calculators.init();
});
