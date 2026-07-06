/* ============================================
   NutriVerse — Food Exchange System
   ============================================ */

const FoodExchange = {

  /** Exchange data — 8 food groups with per-serving macros */
  EXCHANGE_DATA: [
    {
      id: 'dairy',
      name: 'Dairy',
      icon: '🥛',
      servings: 0,
      perServing: { carbs: 12, protein: 8, fat: 5 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Milk, yogurt, cheese'
    },
    {
      id: 'fruits',
      name: 'Fruits',
      icon: '🍎',
      servings: 0,
      perServing: { carbs: 15, protein: 0, fat: 0 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Apple, banana, orange'
    },
    {
      id: 'starchy_veg',
      name: 'Starchy Vegetables',
      icon: '🥔',
      servings: 0,
      perServing: { carbs: 15, protein: 2, fat: 0 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Potato, corn, peas'
    },
    {
      id: 'nonstarchy_veg',
      name: 'Non-Starchy Vegetables',
      icon: '🥬',
      servings: 0,
      perServing: { carbs: 5, protein: 2, fat: 0 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Spinach, tomato, cucumber'
    },
    {
      id: 'cereals',
      name: 'Cereals / Grains',
      icon: '🌾',
      servings: 0,
      perServing: { carbs: 15, protein: 3, fat: 1 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Rice, bread, oats'
    },
    {
      id: 'pulses',
      name: 'Pulses / Legumes',
      icon: '🫘',
      servings: 0,
      perServing: { carbs: 15, protein: 7, fat: 0.5 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Lentils, chickpeas, beans'
    },
    {
      id: 'meat',
      name: 'Meat / Protein',
      icon: '🍗',
      servings: 0,
      perServing: { carbs: 0, protein: 7, fat: 5 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Chicken, fish, eggs'
    },
    {
      id: 'fats',
      name: 'Fats / Oils',
      icon: '🫒',
      servings: 0,
      perServing: { carbs: 0, protein: 0, fat: 5 },
      get kcal() { return this.perServing.carbs * 4 + this.perServing.protein * 4 + this.perServing.fat * 9; },
      examples: 'Olive oil, butter, nuts'
    }
  ],

  /** Current servings state */
  _servings: {},

  /**
   * Initialize servings map
   */
  init() {
    this.EXCHANGE_DATA.forEach(g => {
      this._servings[g.id] = 0;
    });
  },

  /**
   * Set servings for a food group
   */
  setServings(groupId, count) {
    const val = Utils.safeFloat(count, 0);
    this._servings[groupId] = Math.max(0, val);
  },

  /**
   * Get servings for a food group
   */
  getServings(groupId) {
    return this._servings[groupId] || 0;
  },

  /**
   * Get all servings
   */
  getAllServings() {
    return { ...this._servings };
  },

  /**
   * Calculate totals for a single food group based on servings
   */
  calculateGroupTotal(groupId) {
    const group = this.EXCHANGE_DATA.find(g => g.id === groupId);
    if (!group) return { carbs: 0, protein: 0, fat: 0, calories: 0 };
    const servings = this._servings[groupId] || 0;
    return {
      carbs: Utils.round(group.perServing.carbs * servings, 1),
      protein: Utils.round(group.perServing.protein * servings, 1),
      fat: Utils.round(group.perServing.fat * servings, 1),
      calories: Utils.round(group.kcal * servings, 0)
    };
  },

  /**
   * Calculate totals across all food groups
   * @returns {{ carbs: number, protein: number, fat: number, calories: number }}
   */
  calculateExchangeTotals() {
    let totalCarbs = 0, totalProtein = 0, totalFat = 0, totalCalories = 0;
    this.EXCHANGE_DATA.forEach(group => {
      const s = this._servings[group.id] || 0;
      totalCarbs += group.perServing.carbs * s;
      totalProtein += group.perServing.protein * s;
      totalFat += group.perServing.fat * s;
      totalCalories += group.kcal * s;
    });
    return {
      carbs: Utils.round(totalCarbs, 1),
      protein: Utils.round(totalProtein, 1),
      fat: Utils.round(totalFat, 1),
      calories: Utils.round(totalCalories, 0)
    };
  },

  /**
   * Compare exchange totals with prescribed macro targets
   * @param {{ carbsGrams: number, proteinGrams: number, fatGrams: number, calories: number }} prescribed
   * @returns {{ carbs: object, protein: object, fat: object, calories: object }}
   */
  compareWithPrescribed(prescribed) {
    const totals = this.calculateExchangeTotals();
    const compare = (actual, target, label) => {
      const diff = Utils.round(actual - target, 1);
      const pct = target > 0 ? Utils.round((actual / target) * 100, 1) : 0;
      return {
        actual,
        target,
        diff,
        pct,
        status: Math.abs(diff) <= target * 0.05 ? 'match' : (diff > 0 ? 'excess' : 'deficit'),
        label
      };
    };
    return {
      carbs: compare(totals.carbs, prescribed.carbsGrams, 'Carbohydrates'),
      protein: compare(totals.protein, prescribed.proteinGrams, 'Protein'),
      fat: compare(totals.fat, prescribed.fatGrams, 'Fat'),
      calories: compare(totals.calories, prescribed.calories, 'Calories')
    };
  },

  /**
   * Render the exchange table into a container element
   * @param {string} containerId — ID of the container to render into
   * @param {{ carbsGrams: number, proteinGrams: number, fatGrams: number, calories: number }} prescribed
   * @param {Function} onChange — callback when servings change
   */
  renderExchangeTable(containerId, prescribed, onChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const totals = this.calculateExchangeTotals();
    const comparison = this.compareWithPrescribed(prescribed);

    let html = `
      <div class="exchange-table-wrap table-responsive">
        <table class="table exchange-table" id="exchangeTableInner">
          <thead>
            <tr>
              <th>Food Group</th>
              <th style="width:90px">Servings</th>
              <th>Carbs (g)</th>
              <th>Protein (g)</th>
              <th>Fat (g)</th>
              <th>Calories</th>
            </tr>
          </thead>
          <tbody>`;

    this.EXCHANGE_DATA.forEach(group => {
      const s = this._servings[group.id] || 0;
      const gt = this.calculateGroupTotal(group.id);
      html += `
            <tr>
              <td>
                <div class="exchange-group-name">
                  <span class="exchange-icon">${group.icon}</span>
                  <div>
                    <div class="exchange-name">${group.name}</div>
                    <div class="exchange-per-serving">${group.perServing.carbs}C / ${group.perServing.protein}P / ${group.perServing.fat}F = ${group.kcal} kcal/srv</div>
                  </div>
                </div>
              </td>
              <td>
                <input type="number" class="form-control exchange-serving-input"
                  id="exchange_${group.id}" data-group="${group.id}"
                  value="${s}" min="0" max="30" step="0.5">
              </td>
              <td class="exchange-val">${gt.carbs}</td>
              <td class="exchange-val">${gt.protein}</td>
              <td class="exchange-val">${gt.fat}</td>
              <td class="exchange-val exchange-cal">${gt.calories}</td>
            </tr>`;
    });

    html += `
          </tbody>
          <tfoot>
            <tr class="exchange-totals-row">
              <td><strong>Exchange Totals</strong></td>
              <td></td>
              <td><strong>${totals.carbs}g</strong></td>
              <td><strong>${totals.protein}g</strong></td>
              <td><strong>${totals.fat}g</strong></td>
              <td><strong>${totals.calories} kcal</strong></td>
            </tr>
            <tr class="exchange-prescribed-row">
              <td>Prescribed</td>
              <td></td>
              <td>${prescribed.carbsGrams}g</td>
              <td>${prescribed.proteinGrams}g</td>
              <td>${prescribed.fatGrams}g</td>
              <td>${prescribed.calories} kcal</td>
            </tr>
            <tr class="exchange-diff-row">
              <td>Difference</td>
              <td></td>
              <td class="${this._diffClass(comparison.carbs.diff)}">${this._diffLabel(comparison.carbs.diff)}g</td>
              <td class="${this._diffClass(comparison.protein.diff)}">${this._diffLabel(comparison.protein.diff)}g</td>
              <td class="${this._diffClass(comparison.fat.diff)}">${this._diffLabel(comparison.fat.diff)}g</td>
              <td class="${this._diffClass(comparison.calories.diff)}">${this._diffLabel(comparison.calories.diff)} kcal</td>
            </tr>
          </tfoot>
        </table>
      </div>`;

    /* Status cards */
    html += `<div class="exchange-status-cards">`;
    ['carbs', 'protein', 'fat', 'calories'].forEach(key => {
      const c = comparison[key];
      const statusClass = c.status === 'match' ? 'match' : (c.status === 'excess' ? 'excess' : 'deficit');
      const statusIcon = c.status === 'match' ? '✅' : (c.status === 'excess' ? '⚠️' : '📉');
      const unit = key === 'calories' ? 'kcal' : 'g';
      html += `
        <div class="exchange-status-card ${statusClass}">
          <div class="exchange-status-icon">${statusIcon}</div>
          <div class="exchange-status-label">${c.label}</div>
          <div class="exchange-status-val">${c.actual} / ${c.target} ${unit}</div>
          <div class="exchange-status-pct">${c.pct}%</div>
        </div>`;
    });
    html += `</div>`;

    container.innerHTML = html;

    /* Attach event listeners */
    const inputs = container.querySelectorAll('.exchange-serving-input');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        const groupId = input.dataset.group;
        this.setServings(groupId, input.value);
        if (typeof onChange === 'function') onChange();
      });
    });
  },

  /**
   * Utility: diff class
   */
  _diffClass(diff) {
    if (Math.abs(diff) < 1) return 'diff-match';
    return diff > 0 ? 'diff-excess' : 'diff-deficit';
  },

  /**
   * Utility: diff label with sign
   */
  _diffLabel(diff) {
    if (diff > 0) return '+' + diff;
    return '' + diff;
  },

  /**
   * Get exchange data as a serializable summary (for saving)
   */
  getSummary() {
    const totals = this.calculateExchangeTotals();
    const groups = this.EXCHANGE_DATA.map(g => ({
      id: g.id,
      name: g.name,
      servings: this._servings[g.id] || 0,
      total: this.calculateGroupTotal(g.id)
    }));
    return { groups, totals };
  },

  /**
   * Load servings from a saved summary
   */
  loadFromSummary(summary) {
    if (!summary || !summary.groups) return;
    summary.groups.forEach(g => {
      this._servings[g.id] = g.servings || 0;
    });
  }
};
