/* ============================================
   NutriVerse — Meal Distribution System
   ============================================ */

const MealDistribution = {

  /** Meal slots */
  MEALS: [
    { id: 'breakfast', name: 'Breakfast', icon: '🌅', time: '7:00 – 8:00 AM' },
    { id: 'snack1', name: 'Snack 1', icon: '🍌', time: '10:00 – 10:30 AM' },
    { id: 'lunch', name: 'Lunch', icon: '☀️', time: '12:30 – 1:30 PM' },
    { id: 'snack2', name: 'Snack 2', icon: '🥜', time: '4:00 – 4:30 PM' },
    { id: 'dinner', name: 'Dinner', icon: '🌙', time: '7:30 – 8:30 PM' }
  ],

  /** Distribution data: { [groupId]: { [mealId]: servings } } */
  _distribution: {},

  /**
   * Initialize distribution grid from exchange data
   */
  init(exchangeData) {
    this._distribution = {};
    exchangeData.forEach(group => {
      this._distribution[group.id] = {};
      this.MEALS.forEach(meal => {
        this._distribution[group.id][meal.id] = 0;
      });
    });
  },

  /**
   * Set servings for a specific group in a specific meal
   */
  setServings(groupId, mealId, count) {
    if (!this._distribution[groupId]) this._distribution[groupId] = {};
    this._distribution[groupId][mealId] = Math.max(0, Utils.safeFloat(count, 0));
  },

  /**
   * Get servings for a specific group in a specific meal
   */
  getServings(groupId, mealId) {
    return (this._distribution[groupId] && this._distribution[groupId][mealId]) || 0;
  },

  /**
   * Calculate total distributed servings for a food group across all meals
   */
  getRowTotal(groupId) {
    if (!this._distribution[groupId]) return 0;
    return Utils.round(
      Object.values(this._distribution[groupId]).reduce((sum, v) => sum + v, 0),
      1
    );
  },

  /**
   * Get remaining servings for a food group
   * @param {string} groupId
   * @param {number} totalAllowed — from exchange step
   */
  getRemainingServings(groupId, totalAllowed) {
    return Utils.round(totalAllowed - this.getRowTotal(groupId), 1);
  },

  /**
   * Validate that no food group exceeds its total allowed servings
   * @param {Object} allowedServings — { [groupId]: number }
   * @returns {{ valid: boolean, errors: Array }}
   */
  validateDistribution(allowedServings) {
    const errors = [];
    let allComplete = true;

    Object.keys(allowedServings).forEach(groupId => {
      const allowed = allowedServings[groupId];
      const distributed = this.getRowTotal(groupId);
      if (distributed > allowed + 0.01) {
        const group = FoodExchange.EXCHANGE_DATA.find(g => g.id === groupId);
        errors.push({
          groupId,
          groupName: group ? group.name : groupId,
          distributed: Utils.round(distributed, 1),
          allowed: Utils.round(allowed, 1),
          type: 'exceeded'
        });
      }
      if (distributed < allowed - 0.01) {
        allComplete = false;
      }
    });

    return {
      valid: errors.length === 0,
      allComplete,
      errors
    };
  },

  /**
   * Calculate total macros for a specific meal
   */
  calculateMealTotals(mealId) {
    let carbs = 0, protein = 0, fat = 0, calories = 0;
    FoodExchange.EXCHANGE_DATA.forEach(group => {
      const servings = this.getServings(group.id, mealId);
      carbs += group.perServing.carbs * servings;
      protein += group.perServing.protein * servings;
      fat += group.perServing.fat * servings;
      calories += group.kcal * servings;
    });
    return {
      carbs: Utils.round(carbs, 1),
      protein: Utils.round(protein, 1),
      fat: Utils.round(fat, 1),
      calories: Utils.round(calories, 0)
    };
  },

  /**
   * Check if a row's distribution exceeds its allowed total
   */
  isExceeded(groupId, allowedServings) {
    return this.getRowTotal(groupId) > (allowedServings + 0.01);
  },

  /**
   * Render the distribution table
   * @param {string} containerId
   * @param {Object} allowedServings — { [groupId]: number }
   * @param {Function} onChange
   */
  renderDistributionTable(containerId, allowedServings, onChange) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let html = `
      <div class="distribution-table-wrap table-responsive">
        <table class="table distribution-table" id="distTableInner">
          <thead>
            <tr>
              <th class="dist-food-col">Food Group</th>`;

    this.MEALS.forEach(meal => {
      html += `<th class="dist-meal-col">
        <div class="dist-meal-header">
          <span class="dist-meal-icon">${meal.icon}</span>
          <span class="dist-meal-name">${meal.name}</span>
        </div>
      </th>`;
    });

    html += `<th class="dist-total-col">Distributed</th>
              <th class="dist-allowed-col">Allowed</th>
              <th class="dist-remaining-col">Remaining</th>
            </tr>
          </thead>
          <tbody>`;

    FoodExchange.EXCHANGE_DATA.forEach(group => {
      const allowed = allowedServings[group.id] || 0;
      const distributed = this.getRowTotal(group.id);
      const remaining = this.getRemainingServings(group.id, allowed);
      const exceeded = distributed > allowed + 0.01;
      const rowClass = exceeded ? 'dist-row-exceeded' : (remaining < 0.01 && allowed > 0 ? 'dist-row-complete' : '');

      html += `<tr class="${rowClass}" data-group="${group.id}">
        <td>
          <div class="dist-group-name">
            <span class="dist-group-icon">${group.icon}</span>
            <span>${group.name}</span>
          </div>
        </td>`;

      this.MEALS.forEach(meal => {
        const val = this.getServings(group.id, meal.id);
        html += `<td>
          <input type="number" class="form-control dist-input"
            id="dist_${group.id}_${meal.id}"
            data-group="${group.id}" data-meal="${meal.id}"
            value="${val}" min="0" max="${allowed}" step="0.5"
            ${allowed <= 0 ? 'disabled' : ''}>
        </td>`;
      });

      html += `
        <td class="dist-distributed ${exceeded ? 'text-danger font-bold' : ''}">${distributed}</td>
        <td class="dist-allowed">${allowed}</td>
        <td class="dist-remaining ${exceeded ? 'text-danger' : (remaining < 0.01 && allowed > 0 ? 'text-success' : '')}">${remaining}</td>
      </tr>`;
    });

    html += `</tbody>
          <tfoot>
            <tr class="dist-meal-totals-row">
              <td><strong>Meal Totals</strong></td>`;

    this.MEALS.forEach(meal => {
      const mt = this.calculateMealTotals(meal.id);
      html += `<td class="dist-meal-total">
        <div class="dist-meal-total-cal">${mt.calories} kcal</div>
        <div class="dist-meal-total-macros">${mt.carbs}C / ${mt.protein}P / ${mt.fat}F</div>
      </td>`;
    });

    html += `<td colspan="3"></td></tr></tfoot></table></div>`;

    /* Validation warnings */
    const validation = this.validateDistribution(allowedServings);
    if (validation.errors.length > 0) {
      html += `<div class="dist-warnings">`;
      validation.errors.forEach(err => {
        html += `<div class="alert alert-danger">
          ⚠️ <strong>${err.groupName}</strong> exceeded: ${err.distributed} distributed but only ${err.allowed} allowed.
        </div>`;
      });
      html += `</div>`;
    }

    if (!validation.allComplete && validation.valid) {
      html += `<div class="alert alert-warning">
        ℹ️ Some food groups are not fully distributed. Please allocate all servings across meals.
      </div>`;
    }

    if (validation.valid && validation.allComplete) {
      html += `<div class="alert alert-success">
        ✅ All servings have been distributed correctly across meals.
      </div>`;
    }

    container.innerHTML = html;

    /* Attach listeners */
    const inputs = container.querySelectorAll('.dist-input');
    inputs.forEach(input => {
      input.addEventListener('input', () => {
        const groupId = input.dataset.group;
        const mealId = input.dataset.meal;
        this.setServings(groupId, mealId, input.value);
        if (typeof onChange === 'function') onChange();
      });
    });
  },

  /**
   * Highlight cells that exceed the allowed totals
   */
  highlightExceeded(allowedServings) {
    FoodExchange.EXCHANGE_DATA.forEach(group => {
      const row = document.querySelector(`tr[data-group="${group.id}"]`);
      if (!row) return;
      const exceeded = this.isExceeded(group.id, allowedServings[group.id] || 0);
      row.classList.toggle('dist-row-exceeded', exceeded);
    });
  },

  /**
   * Get distribution as serializable summary
   */
  getSummary() {
    const summary = {};
    FoodExchange.EXCHANGE_DATA.forEach(group => {
      summary[group.id] = {
        name: group.name,
        meals: {}
      };
      this.MEALS.forEach(meal => {
        summary[group.id].meals[meal.id] = this.getServings(group.id, meal.id);
      });
      summary[group.id].total = this.getRowTotal(group.id);
    });

    const mealTotals = {};
    this.MEALS.forEach(meal => {
      mealTotals[meal.id] = this.calculateMealTotals(meal.id);
    });

    return { distribution: summary, mealTotals };
  },

  /**
   * Load from a saved summary
   */
  loadFromSummary(summary) {
    if (!summary || !summary.distribution) return;
    Object.keys(summary.distribution).forEach(groupId => {
      const groupData = summary.distribution[groupId];
      if (groupData.meals) {
        Object.keys(groupData.meals).forEach(mealId => {
          this.setServings(groupId, mealId, groupData.meals[mealId]);
        });
      }
    });
  }
};
