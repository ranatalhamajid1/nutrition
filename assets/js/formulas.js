/* ============================================
   NutriVerse — Medical & Nutrition Formulas
   ============================================ */

const Formulas = {
  /* ══════════════════════════════════════════
     BMI — Body Mass Index
     ══════════════════════════════════════════ */

  /**
   * Calculate BMI
   * @param {number} weightKg
   * @param {number} heightCm
   * @returns {number}
   */
  bmi(weightKg, heightCm) {
    const heightM = heightCm / 100;
    if (heightM <= 0 || weightKg <= 0) return 0;
    return Utils.round(weightKg / (heightM * heightM), 1);
  },

  /**
   * Get BMI category
   * @param {number} bmi
   * @returns {{ category: string, color: string, risk: string }}
   */
  bmiCategory(bmi) {
    if (bmi < 16) return { category: 'Severe Thinness', color: '#dc2626', risk: 'Very High' };
    if (bmi < 17) return { category: 'Moderate Thinness', color: '#ea580c', risk: 'High' };
    if (bmi < 18.5) return { category: 'Underweight', color: '#f59e0b', risk: 'Moderate' };
    if (bmi < 25) return { category: 'Normal Weight', color: '#16a34a', risk: 'Low' };
    if (bmi < 30) return { category: 'Overweight', color: '#f59e0b', risk: 'Moderate' };
    if (bmi < 35) return { category: 'Obese Class I', color: '#ea580c', risk: 'High' };
    if (bmi < 40) return { category: 'Obese Class II', color: '#dc2626', risk: 'Very High' };
    return { category: 'Obese Class III', color: '#991b1b', risk: 'Extremely High' };
  },

  /* ══════════════════════════════════════════
     BMR — Basal Metabolic Rate
     ══════════════════════════════════════════ */

  /**
   * Mifflin-St Jeor Equation (most accurate for most people)
   * Male:   10 × weight(kg) + 6.25 × height(cm) − 5 × age + 5
   * Female: 10 × weight(kg) + 6.25 × height(cm) − 5 × age − 161
   */
  bmrMifflin(weightKg, heightCm, age, gender) {
    if (weightKg <= 0 || heightCm <= 0 || age <= 0) return 0;
    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    return Utils.round(gender === 'male' ? base + 5 : base - 161, 0);
  },

  /**
   * Harris-Benedict Equation (revised)
   * Male:   88.362 + 13.397 × weight(kg) + 4.799 × height(cm) − 5.677 × age
   * Female: 447.593 + 9.247 × weight(kg) + 3.098 × height(cm) − 4.330 × age
   */
  bmrHarrisBenedict(weightKg, heightCm, age, gender) {
    if (weightKg <= 0 || heightCm <= 0 || age <= 0) return 0;
    if (gender === 'male') {
      return Utils.round(88.362 + 13.397 * weightKg + 4.799 * heightCm - 5.677 * age, 0);
    }
    return Utils.round(447.593 + 9.247 * weightKg + 3.098 * heightCm - 4.330 * age, 0);
  },

  /* ══════════════════════════════════════════
     TDEE — Total Daily Energy Expenditure
     ══════════════════════════════════════════ */

  /** Activity factor multipliers */
  activityFactors: {
    sedentary: { value: 1.2, label: 'Sedentary (little or no exercise)' },
    light: { value: 1.375, label: 'Lightly Active (1-3 days/week)' },
    moderate: { value: 1.55, label: 'Moderately Active (3-5 days/week)' },
    active: { value: 1.725, label: 'Very Active (6-7 days/week)' },
    veryActive: { value: 1.9, label: 'Extra Active (intense daily exercise)' }
  },

  /** Stress factor multipliers (clinical) */
  stressFactors: {
    normal: { value: 1.0, label: 'Normal (no stress)' },
    minor_surgery: { value: 1.1, label: 'Minor Surgery (1.1)' },
    major_surgery: { value: 1.2, label: 'Major Surgery (1.2)' },
    skeletal_trauma: { value: 1.35, label: 'Skeletal Trauma (1.35)' },
    head_trauma: { value: 1.4, label: 'Head Trauma (1.4)' },
    infection_mild: { value: 1.2, label: 'Mild Infection (1.2)' },
    infection_moderate: { value: 1.4, label: 'Moderate Infection (1.4)' },
    infection_severe: { value: 1.6, label: 'Severe Infection (1.6)' },
    burns_minor: { value: 1.5, label: 'Burns <20% (1.5)' },
    burns_moderate: { value: 1.7, label: 'Burns 20-40% (1.7)' },
    burns_severe: { value: 2.0, label: 'Burns >40% (2.0)' }
  },

  /**
   * Calculate TDEE
   * @param {number} bmr
   * @param {number} activityFactor
   * @param {number} stressFactor
   * @returns {number}
   */
  tdee(bmr, activityFactor = 1.2, stressFactor = 1.0) {
    return Utils.round(bmr * activityFactor * stressFactor, 0);
  },

  /* ══════════════════════════════════════════
     Ideal Body Weight
     ══════════════════════════════════════════ */

  /**
   * Devine Formula
   * Male:   50 + 2.3 × (height(in) − 60)
   * Female: 45.5 + 2.3 × (height(in) − 60)
   */
  ibwDevine(heightCm, gender) {
    const heightIn = heightCm / 2.54;
    if (heightIn <= 60) {
      return gender === 'male' ? 50 : 45.5;
    }
    const base = gender === 'male' ? 50 : 45.5;
    return Utils.round(base + 2.3 * (heightIn - 60), 1);
  },

  /**
   * Hamwi Formula
   * Male:   48 + 2.7 × (height(in) − 60)
   * Female: 45.5 + 2.2 × (height(in) − 60)
   */
  ibwHamwi(heightCm, gender) {
    const heightIn = heightCm / 2.54;
    if (heightIn <= 60) {
      return gender === 'male' ? 48 : 45.5;
    }
    if (gender === 'male') {
      return Utils.round(48 + 2.7 * (heightIn - 60), 1);
    }
    return Utils.round(45.5 + 2.2 * (heightIn - 60), 1);
  },

  /**
   * Robinson Formula
   * Male:   52 + 1.9 × (height(in) − 60)
   * Female: 49 + 1.7 × (height(in) − 60)
   */
  ibwRobinson(heightCm, gender) {
    const heightIn = heightCm / 2.54;
    if (heightIn <= 60) {
      return gender === 'male' ? 52 : 49;
    }
    if (gender === 'male') {
      return Utils.round(52 + 1.9 * (heightIn - 60), 1);
    }
    return Utils.round(49 + 1.7 * (heightIn - 60), 1);
  },

  /**
   * Miller Formula
   * Male:   56.2 + 1.41 × (height(in) − 60)
   * Female: 53.1 + 1.36 × (height(in) − 60)
   */
  ibwMiller(heightCm, gender) {
    const heightIn = heightCm / 2.54;
    if (heightIn <= 60) {
      return gender === 'male' ? 56.2 : 53.1;
    }
    if (gender === 'male') {
      return Utils.round(56.2 + 1.41 * (heightIn - 60), 1);
    }
    return Utils.round(53.1 + 1.36 * (heightIn - 60), 1);
  },

  /* ══════════════════════════════════════════
     Body Fat Estimation
     ══════════════════════════════════════════ */

  /**
   * Body Fat % using BMI-based formula (Deurenberg)
   * BF% = 1.20 × BMI + 0.23 × Age − 10.8 × sex − 5.4
   * sex: male=1, female=0
   */
  bodyFatBMI(bmi, age, gender) {
    const sex = gender === 'male' ? 1 : 0;
    return Utils.round(1.20 * bmi + 0.23 * age - 10.8 * sex - 5.4, 1);
  },

  /**
   * Body Fat % using Navy Method
   * Male: 86.010 × log10(waist − neck) − 70.041 × log10(height) + 36.76
   * Female: 163.205 × log10(waist + hip − neck) − 97.684 × log10(height) − 78.387
   * All measurements in cm
   */
  bodyFatNavy(waistCm, neckCm, heightCm, hipCm, gender) {
    if (gender === 'male') {
      if (waistCm <= neckCm) return 0;
      return Utils.round(
        86.010 * Math.log10(waistCm - neckCm) - 70.041 * Math.log10(heightCm) + 36.76, 1
      );
    }
    if (waistCm + hipCm <= neckCm) return 0;
    return Utils.round(
      163.205 * Math.log10(waistCm + hipCm - neckCm) - 97.684 * Math.log10(heightCm) - 78.387, 1
    );
  },

  /**
   * Body fat category
   */
  bodyFatCategory(bf, gender) {
    if (gender === 'male') {
      if (bf < 6) return { category: 'Essential Fat', color: '#f59e0b' };
      if (bf < 14) return { category: 'Athletic', color: '#16a34a' };
      if (bf < 18) return { category: 'Fitness', color: '#22c55e' };
      if (bf < 25) return { category: 'Average', color: '#f59e0b' };
      return { category: 'Obese', color: '#ef4444' };
    }
    if (bf < 14) return { category: 'Essential Fat', color: '#f59e0b' };
    if (bf < 21) return { category: 'Athletic', color: '#16a34a' };
    if (bf < 25) return { category: 'Fitness', color: '#22c55e' };
    if (bf < 32) return { category: 'Average', color: '#f59e0b' };
    return { category: 'Obese', color: '#ef4444' };
  },

  /* ══════════════════════════════════════════
     Waist-to-Height Ratio
     ══════════════════════════════════════════ */

  waistToHeight(waistCm, heightCm) {
    if (heightCm <= 0) return 0;
    return Utils.round(waistCm / heightCm, 2);
  },

  waistToHeightCategory(ratio) {
    if (ratio < 0.4) return { category: 'Underweight', color: '#f59e0b' };
    if (ratio < 0.5) return { category: 'Healthy', color: '#16a34a' };
    if (ratio < 0.6) return { category: 'Overweight', color: '#f59e0b' };
    return { category: 'Obese', color: '#ef4444' };
  },

  /* ══════════════════════════════════════════
     Macro Calculator
     ══════════════════════════════════════════ */

  /** Calorie constants per gram */
  KCAL_PER_GRAM: {
    carbs: 4,
    protein: 4,
    fat: 9
  },

  /**
   * Calculate macros from total calories and percentage split
   * @param {number} totalCalories
   * @param {number} carbPct - percentage (0-100)
   * @param {number} proteinPct
   * @param {number} fatPct
   */
  calculateMacros(totalCalories, carbPct, proteinPct, fatPct) {
    const carbCals = totalCalories * (carbPct / 100);
    const proteinCals = totalCalories * (proteinPct / 100);
    const fatCals = totalCalories * (fatPct / 100);

    return {
      carbs: {
        grams: Utils.round(carbCals / this.KCAL_PER_GRAM.carbs, 0),
        calories: Utils.round(carbCals, 0),
        percentage: carbPct
      },
      protein: {
        grams: Utils.round(proteinCals / this.KCAL_PER_GRAM.protein, 0),
        calories: Utils.round(proteinCals, 0),
        percentage: proteinPct
      },
      fat: {
        grams: Utils.round(fatCals / this.KCAL_PER_GRAM.fat, 0),
        calories: Utils.round(fatCals, 0),
        percentage: fatPct
      },
      total: {
        calories: totalCalories,
        percentageSum: carbPct + proteinPct + fatPct
      }
    };
  },

  /* ══════════════════════════════════════════
     Water Intake
     ══════════════════════════════════════════ */

  /**
   * Calculate recommended daily water intake
   * General: 30-35 mL per kg of body weight
   * @param {number} weightKg
   * @param {string} activityLevel - 'sedentary'|'light'|'moderate'|'active'|'veryActive'
   * @returns {{ ml: number, liters: number, glasses: number }}
   */
  waterIntake(weightKg, activityLevel = 'sedentary') {
    const baseML = weightKg * 33; // 33 mL/kg average
    const multipliers = {
      sedentary: 1.0,
      light: 1.1,
      moderate: 1.2,
      active: 1.3,
      veryActive: 1.4
    };
    const ml = Utils.round(baseML * (multipliers[activityLevel] || 1.0), 0);
    return {
      ml,
      liters: Utils.round(ml / 1000, 1),
      glasses: Math.ceil(ml / 250) // ~250ml per glass
    };
  },

  /* ══════════════════════════════════════════
     Calorie Adjustment for Goals
     ══════════════════════════════════════════ */

  /**
   * Adjust calories for weight goal
   * @param {number} tdee
   * @param {string} goal - 'loss' | 'gain' | 'maintenance'
   * @param {string} pace - 'slow' | 'moderate' | 'fast'
   * @returns {number}
   */
  caloriesForGoal(tdee, goal = 'maintenance', pace = 'moderate') {
    const adjustments = {
      loss: { slow: -250, moderate: -500, fast: -750 },
      gain: { slow: 250, moderate: 500, fast: 750 },
      maintenance: { slow: 0, moderate: 0, fast: 0 }
    };
    const adj = (adjustments[goal] && adjustments[goal][pace]) || 0;
    return Math.max(1200, Utils.round(tdee + adj, 0)); // Never below 1200
  },

  /* ══════════════════════════════════════════
     Pregnancy Calories
     ══════════════════════════════════════════ */

  /**
   * Additional calories needed during pregnancy
   * 1st trimester: +0
   * 2nd trimester: +340
   * 3rd trimester: +452
   * Lactation: +500
   */
  pregnancyCalories(tdee, trimester) {
    const additions = {
      first: 0,
      second: 340,
      third: 452,
      lactation: 500
    };
    return tdee + (additions[trimester] || 0);
  },

  /* ══════════════════════════════════════════
     Protein Requirements
     ══════════════════════════════════════════ */

  /**
   * Protein requirements based on activity level
   * @param {number} weightKg
   * @param {string} activity - activity category
   * @returns {{ minGrams: number, maxGrams: number, recommended: number }}
   */
  proteinRequirement(weightKg, activity = 'sedentary') {
    const ranges = {
      sedentary: { min: 0.8, max: 1.0 },
      light: { min: 1.0, max: 1.2 },
      moderate: { min: 1.2, max: 1.5 },
      active: { min: 1.5, max: 1.8 },
      veryActive: { min: 1.8, max: 2.2 },
      athlete: { min: 2.0, max: 2.5 }
    };
    const range = ranges[activity] || ranges.sedentary;
    return {
      minGrams: Utils.round(weightKg * range.min, 0),
      maxGrams: Utils.round(weightKg * range.max, 0),
      recommended: Utils.round(weightKg * ((range.min + range.max) / 2), 0)
    };
  },

  /* ══════════════════════════════════════════
     Glycemic Load
     ══════════════════════════════════════════ */

  /**
   * Glycemic Load = (GI × carbs in serving) / 100
   */
  glycemicLoad(glycemicIndex, carbsPerServing) {
    return Utils.round((glycemicIndex * carbsPerServing) / 100, 1);
  },

  glycemicLoadCategory(gl) {
    if (gl <= 10) return { category: 'Low', color: '#16a34a' };
    if (gl <= 20) return { category: 'Medium', color: '#f59e0b' };
    return { category: 'High', color: '#ef4444' };
  },

  /* ══════════════════════════════════════════
     Child Growth (simplified percentile check)
     ══════════════════════════════════════════ */

  /**
   * Simplified child BMI-for-age category
   * Uses standard CDC cutoffs
   */
  childBmiCategory(bmi, age) {
    // Simplified percentile interpretation
    if (age < 2) return { category: 'Consult Pediatrician', color: '#3b82f6' };

    // Approximate median BMI by age (2-18)
    const medians = {
      2: 16.5, 3: 15.8, 4: 15.4, 5: 15.2, 6: 15.3, 7: 15.5,
      8: 15.8, 9: 16.2, 10: 16.6, 11: 17.2, 12: 17.8, 13: 18.5,
      14: 19.2, 15: 19.8, 16: 20.3, 17: 20.8, 18: 21.3
    };
    const median = medians[Math.min(Math.max(Math.round(age), 2), 18)] || 18;

    if (bmi < median * 0.8) return { category: 'Underweight', color: '#f59e0b' };
    if (bmi < median * 1.15) return { category: 'Normal Weight', color: '#16a34a' };
    if (bmi < median * 1.3) return { category: 'Overweight', color: '#f59e0b' };
    return { category: 'Obese', color: '#ef4444' };
  },

  /* ══════════════════════════════════════════
     Intermittent Fasting
     ══════════════════════════════════════════ */

  /**
   * Calculate fasting and eating windows
   * @param {string} method - '16:8' | '18:6' | '20:4' | 'OMAD'
   * @param {string} startTime - HH:MM format
   */
  fastingSchedule(method, startTime = '08:00') {
    const schedules = {
      '16:8': { fasting: 16, eating: 8 },
      '18:6': { fasting: 18, eating: 6 },
      '20:4': { fasting: 20, eating: 4 },
      'OMAD': { fasting: 23, eating: 1 }
    };
    const schedule = schedules[method] || schedules['16:8'];
    const [hours, minutes] = startTime.split(':').map(Number);

    const eatStart = new Date(2000, 0, 1, hours, minutes);
    const eatEnd = new Date(eatStart.getTime() + schedule.eating * 3600000);
    const fastEnd = new Date(eatStart.getTime());

    return {
      method,
      fastingHours: schedule.fasting,
      eatingHours: schedule.eating,
      eatingWindow: {
        start: startTime,
        end: `${String(eatEnd.getHours()).padStart(2, '0')}:${String(eatEnd.getMinutes()).padStart(2, '0')}`
      },
      description: `Fast for ${schedule.fasting} hours, eat within ${schedule.eating} hours`
    };
  }
};
