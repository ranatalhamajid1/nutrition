/* ============================================
   NutriVerse — Meals & Recipes Logic
   ============================================ */

const Meals = {
  // Meal Plans Data
  PLANS: [
    {
      id: 'plan_pak_1',
      name: 'Pakistani Balanced Diet',
      category: 'pakistani',
      calories: 1800,
      carbs: 225, protein: 90, fat: 60,
      emoji: '🥙',
      desc: 'Traditional high-fiber Pakistani home-cooked meal plan for general maintenance.',
      schedule: {
        breakfast: ['2 Whole-wheat Roti / Flatbread (medium size)', '1 Whole egg scrambled with chopped onions & tomatoes', '1 Cup Tea (low-fat milk, no sugar)'],
        snack1: ['1 Medium apple or banana', '10 Almonds'],
        lunch: ['1.5 Cup boiled Basmati rice', '1 Cup Chicken curry (prepared with olive/canola oil)', 'Fresh green salad (cucumber, lettuce, tomato)', '0.5 Cup mint yogurt raita'],
        snack2: ['1 Cup black tea or green tea', '2 Whole-wheat biscuits'],
        dinner: ['1 Medium whole-wheat Roti', '1 Cup Daal (lentil curry) or mixed vegetable curry', '0.5 Cup plain yogurt']
      }
    },
    {
      id: 'plan_ind_1',
      name: 'Indian Vegetarian Diet',
      category: 'indian',
      calories: 1600,
      carbs: 200, protein: 80, fat: 53,
      emoji: '🍛',
      desc: 'Plant-based traditional Indian diet plan focusing on high-quality lacto-vegetarian options.',
      schedule: {
        breakfast: ['2 pieces vegetable Idli with coconut chutney', '1 Cup Sambhar (lentil soup)', '1 glass warm lemon water'],
        snack1: ['1 Cup diced fresh papaya or guava', '5 Walnuts'],
        lunch: ['1.5 Cup brown rice or 2 Phulka flatbreads', '1 Cup Paneer bhurji (cottage cheese scramble)', '1 Cup mixed vegetable salad', '1 glass buttermilk (Chaas)'],
        snack2: ['1 Cup roasted chickpeas (Chana)'],
        dinner: ['2 Multigrain Roti', '1 Cup mixed Dal (Moong/Masoor)', '1 Cup steamed broccoli and carrots']
      }
    },
    {
      id: 'plan_med_1',
      name: 'Mediterranean Heart-Healthy',
      category: 'mediterranean',
      calories: 2000,
      carbs: 250, protein: 100, fat: 67,
      emoji: '🫒',
      desc: 'Clinical heart-healthy diet plan high in monounsaturated fats, dietary fiber, and seafood.',
      schedule: {
        breakfast: ['1 Cup Greek yogurt with honey and mixed berries', '2 Slices whole-grain toast topped with mashed avocado', 'Black coffee'],
        snack1: ['1 Pear', 'Handful of pumpkin seeds'],
        lunch: ['Greek Salad: grilled chicken, cucumber, olives, feta, dressed in extra virgin olive oil', '1 Whole-wheat pita bread'],
        snack2: ['Baby carrots with 3 tablespoons hummus'],
        dinner: ['150g Grilled Salmon fillet with lemon juice', '1 Cup roasted sweet potato', 'Steamed asparagus tossed in olive oil']
      }
    },
    {
      id: 'plan_keto_1',
      name: 'Keto High-Fat Plan',
      category: 'keto',
      calories: 1600,
      carbs: 20, protein: 90, fat: 128,
      emoji: '🥑',
      desc: 'Very low carb, high fat ketogenic profile to achieve therapeutic ketosis state.',
      schedule: {
        breakfast: ['3 Egg omelet with spinach, mushrooms, and cheddar cheese', '2 Slices beef bacon', 'Bulletproof coffee (with butter/MCT oil)'],
        snack1: ['0.5 Cup macadamia nuts'],
        lunch: ['Chicken Caesar Salad: grilled chicken breast, romaine lettuce, parmesan cheese, avocado, Caesar dressing'],
        snack2: ['Celery sticks with 2 tablespoons almond butter'],
        dinner: ['180g Ribeye steak cooked in butter', '1 Cup steamed cauliflower mash (prepared with cream cheese)']
      }
    },
    {
      id: 'plan_diab_1',
      name: 'Diabetic Low-Glycemic',
      category: 'diabetic',
      calories: 1500,
      carbs: 150, protein: 95, fat: 50,
      emoji: '🩸',
      desc: 'Designed for insulin resistance and Type 2 Diabetes to maintain glucose stability.',
      schedule: {
        breakfast: ['1 Cup rolled oats cooked in water, topped with chia seeds & cinnamon', '2 boiled egg whites'],
        snack1: ['1 Cup fresh strawberries'],
        lunch: ['Quinoa Salad: cooked quinoa, black beans, bell peppers, grilled chicken strips, lime vinaigrette'],
        snack2: ['1 glass low-fat milk or unsweetened almond milk'],
        dinner: ['150g Baked white fish (seabass/cod)', '1.5 Cup roasted brussels sprouts and zucchini', 'Fresh garden salad']
      }
    },
    {
      id: 'plan_loss_1',
      name: 'Weight Loss Calorie Deficit',
      category: 'weight-loss',
      calories: 1400,
      carbs: 160, protein: 105, fat: 38,
      emoji: '🥗',
      desc: 'Moderately aggressive calorie deficit plan targeting weight reduction and lean retention.',
      schedule: {
        breakfast: ['1 Slice whole-wheat toast', '2 boiled eggs', '1 Grapefruit'],
        snack1: ['1 Apple'],
        lunch: ['Large turkey breast salad wrap (whole-wheat tortilla, spinach, tomatoes, mustard)', '1 Cup vegetable soup'],
        snack2: ['0.5 Cup low-fat cottage cheese'],
        dinner: ['150g Grilled chicken breast', '1 Cup steamed green beans', '0.5 Cup baked sweet potato']
      }
    },
    {
      id: 'plan_gain_1',
      name: 'Muscle Gain Lean Mass',
      category: 'muscle-gain',
      calories: 2800,
      carbs: 350, protein: 160, fat: 84,
      emoji: '💪',
      desc: 'Caloric surplus plan with high protein targets for athletic recovery and hypertrophy.',
      schedule: {
        breakfast: ['1.5 Cup oatmeal cooked in whole milk, topped with 1 sliced banana & 2 tbsp peanut butter', '3 scrambled whole eggs'],
        snack1: ['Mass gainer shake: whey protein, milk, oats, honey'],
        lunch: ['200g Grilled beef steak', '2 Cups cooked Basmati rice', '1 Cup steamed vegetables', '1 glass orange juice'],
        snack2: ['Tuna salad sandwich on whole-grain bread'],
        dinner: ['200g Baked chicken breast', '2 Cups whole-wheat pasta with marinara sauce', 'Mixed green salad']
      }
    }
  ],

  // Recipes Data
  RECIPES: [
    {
      name: 'Pakistani Chicken Biryani (Modified)',
      category: 'pakistani',
      calories: 450,
      prep: '45 mins',
      servings: 4,
      carbs: 55, protein: 32, fat: 12,
      emoji: '🍛',
      ingredients: [
        '300g Basmati Rice (washed & soaked)',
        '400g Chicken breast (boneless, cubed)',
        '2 tbsp Olive oil (replaces ghee)',
        '1 Large onion (sliced)',
        '2 Tomatoes (chopped)',
        '1 tbsp Ginger-garlic paste',
        'Biryani whole spice mix (cloves, cardamom, cumin)',
        '1/2 cup Low-fat plain yogurt'
      ]
    },
    {
      name: 'Tarka Dal with Whole-Wheat Roti',
      category: 'pakistani',
      calories: 380,
      prep: '30 mins',
      servings: 2,
      carbs: 62, protein: 18, fat: 8,
      emoji: '🫓',
      ingredients: [
        '1 cup Red Lentils (Masoor Dal)',
        '2 Whole-wheat Rotis (homemade)',
        '1 tsp Cumin seeds',
        '3 Garlic cloves (sliced)',
        '1 tbsp Canola oil (for tarka tempering)',
        'Fresh coriander and green chilies for garnish'
      ]
    },
    {
      name: 'Indian Paneer Tikka Salad',
      category: 'indian',
      calories: 320,
      prep: '20 mins',
      servings: 2,
      carbs: 12, protein: 16, fat: 22,
      emoji: '🥗',
      ingredients: [
        '150g Low-fat Paneer (cottage cheese, cubed)',
        '1 Bell pepper (capsicum, cubed)',
        '1 Red onion (cubed)',
        '1/2 cup Greek yogurt (for marinade)',
        'Tikka spices (turmeric, chili powder, garam masala)',
        'Lemon juice and fresh mint leaves'
      ]
    },
    {
      name: 'Mediterranean Baked Salmon',
      category: 'mediterranean',
      calories: 380,
      prep: '25 mins',
      servings: 2,
      carbs: 4, protein: 34, fat: 24,
      emoji: '🐟',
      ingredients: [
        '300g Fresh Salmon fillets',
        '1 tbsp Extra virgin olive oil',
        '1 Lemon (sliced)',
        '2 Garlic cloves (minced)',
        '1 tsp Dried oregano and dill',
        'Sea salt and cracked black pepper to taste'
      ]
    },
    {
      name: 'Mediterranean Hummus Plate',
      category: 'mediterranean',
      calories: 290,
      prep: '15 mins',
      servings: 2,
      carbs: 32, protein: 8, fat: 14,
      emoji: '🫓',
      ingredients: [
        '1 cup Boiled chickpeas',
        '2 tbsp Tahini (sesame paste)',
        '1 tbsp Olive oil',
        '1 Garlic clove',
        '1 Whole-wheat pita bread (sliced)',
        'Cucumber and carrot sticks for dipping'
      ]
    },
    {
      name: 'Keto Avocado & Bacon Salad',
      category: 'keto',
      calories: 520,
      prep: '10 mins',
      servings: 1,
      carbs: 6, protein: 18, fat: 46,
      emoji: '🥑',
      ingredients: [
        '1 Large ripe Avocado (sliced)',
        '3 strips Crispy beef or turkey bacon',
        '2 cups Romaine lettuce',
        '1/4 cup Blue cheese crumbles',
        '2 tbsp Olive oil vinaigrette dressing'
      ]
    },
    {
      name: 'Diabetic Cinnamon Oats bowl',
      category: 'diabetic',
      calories: 260,
      prep: '10 mins',
      servings: 1,
      carbs: 42, protein: 9, fat: 5,
      emoji: '🥣',
      ingredients: [
        '1/2 cup Rolled oats',
        '1 cup Unsweetened Almond milk',
        '1 tsp Ground cinnamon',
        '1 tbsp Chia seeds',
        '1/4 cup Fresh blueberries'
      ]
    },
    {
      name: 'Diabetic Quinoa & Black Bean Bowl',
      category: 'diabetic',
      calories: 340,
      prep: '20 mins',
      servings: 2,
      carbs: 58, protein: 12, fat: 6,
      emoji: '🫘',
      ingredients: [
        '1 cup Cooked quinoa',
        '1/2 cup Canned black beans (drained)',
        '1/2 cup Corn kernels',
        '1 Bell pepper (chopped)',
        'Fresh cilantro lime dressing'
      ]
    },
    {
      name: 'Lean Protein Chicken Wrap',
      category: 'weight-loss',
      calories: 310,
      prep: '15 mins',
      servings: 1,
      carbs: 28, protein: 32, fat: 8,
      emoji: '🌯',
      ingredients: [
        '120g Grilled chicken breast strips',
        '1 Low-carb whole-wheat tortilla wrap',
        '1/2 cup Baby spinach leaves',
        '2 tomato slices',
        '1 tbsp Low-fat Greek yogurt garlic sauce'
      ]
    },
    {
      name: 'High-Protein Muscle Shake',
      category: 'muscle-gain',
      calories: 480,
      prep: '5 mins',
      servings: 1,
      carbs: 52, protein: 38, fat: 14,
      emoji: '🥤',
      ingredients: [
        '1 scoop Whey protein isolate (chocolate)',
        '1 glass Whole milk (250ml)',
        '1 Medium banana',
        '2 tbsp Creamy peanut butter',
        '1 tbsp Honey'
      ]
    }
  ],

  /**
   * Initialize meals page
   */
  init() {
    this.renderMealPlans();
    this.renderRecipes();
    this.bindSearchAndFilters();
  },

  /**
   * Render meal plans into container
   */
  renderMealPlans() {
    const container = document.getElementById('mealPlansContainer');
    if (!container) return;

    container.innerHTML = '';
    const activeFilter = document.querySelector('.filter-tab.active')?.dataset.filter || 'all';
    const query = document.getElementById('mealsSearch')?.value.toLowerCase().trim() || '';

    const filtered = this.PLANS.filter(plan => {
      const matchesFilter = activeFilter === 'all' || plan.category === activeFilter;
      const matchesQuery = plan.name.toLowerCase().includes(query) || plan.desc.toLowerCase().includes(query);
      return matchesFilter && matchesQuery;
    });

    if (filtered.length === 0) {
      container.innerHTML = ''; // Hide plans grid if empty (handled by no-results check)
      return;
    }

    filtered.forEach(plan => {
      const card = document.createElement('div');
      card.className = 'meal-plan-card';
      card.dataset.category = plan.category;
      
      card.innerHTML = `
        <div class="card-accent"></div>
        <div class="meal-plan-header">
          <div class="meal-plan-top">
            <div class="meal-plan-emoji">${plan.emoji}</div>
            <div class="meal-plan-info">
              <h4 class="meal-plan-name">${plan.name}</h4>
              <p class="meal-plan-desc">${plan.desc}</p>
            </div>
            <button class="meal-plan-expand-icon" aria-label="Expand Plan">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
          </div>
          <div class="meal-plan-meta">
            <span class="calorie-badge"><span class="cal-icon">🔥</span> ${plan.calories} kcal</span>
            <span class="macro-badge carbs">C: ${plan.carbs}g</span>
            <span class="macro-badge protein">P: ${plan.protein}g</span>
            <span class="macro-badge fat">F: ${plan.fat}g</span>
          </div>
        </div>
        <div class="meal-plan-details">
          <div class="meal-schedule">
            <div class="meal-schedule-title"><span class="schedule-icon">📅</span> Meal Schedule</div>
            <div class="meal-item">
              <div class="meal-time-label">🌅 Breakfast</div>
              <div class="meal-foods">
                ${plan.schedule.breakfast.map(f => `<div class="meal-food-item"><span class="food-emoji">🔸</span>${f}</div>`).join('')}
              </div>
            </div>
            <div class="meal-item">
              <div class="meal-time-label">🍌 Snack 1</div>
              <div class="meal-foods">
                ${plan.schedule.snack1.map(f => `<div class="meal-food-item"><span class="food-emoji">🔸</span>${f}</div>`).join('')}
              </div>
            </div>
            <div class="meal-item">
              <div class="meal-time-label">☀️ Lunch</div>
              <div class="meal-foods">
                ${plan.schedule.lunch.map(f => `<div class="meal-food-item"><span class="food-emoji">🔸</span>${f}</div>`).join('')}
              </div>
            </div>
            <div class="meal-item">
              <div class="meal-time-label">🥜 Snack 2</div>
              <div class="meal-foods">
                ${plan.schedule.snack2.map(f => `<div class="meal-food-item"><span class="food-emoji">🔸</span>${f}</div>`).join('')}
              </div>
            </div>
            <div class="meal-item">
              <div class="meal-time-label">🌙 Dinner</div>
              <div class="meal-foods">
                ${plan.schedule.dinner.map(f => `<div class="meal-food-item"><span class="food-emoji">🔸</span>${f}</div>`).join('')}
              </div>
            </div>
          </div>
          <div class="meal-plan-footer">
            <span class="target-label">Target: <strong>${plan.category.toUpperCase()}</strong></span>
            <button class="save-plan-btn" data-id="${plan.id}">💾 Import to Tracker</button>
          </div>
        </div>
      `;

      // Expand / collapse card
      const header = card.querySelector('.meal-plan-header');
      header.onclick = () => {
        card.classList.toggle('expanded');
      };

      // Import button event
      const importBtn = card.querySelector('.save-plan-btn');
      importBtn.onclick = (e) => {
        e.stopPropagation(); // prevent card collapse
        this.importPlanToDailyTracker(plan);
      };

      container.appendChild(card);
    });
  },

  /**
   * Render recipes into grid container
   */
  renderRecipes() {
    const container = document.getElementById('recipesContainer');
    if (!container) return;

    container.innerHTML = '';
    const activeFilter = document.querySelector('.filter-tab.active')?.dataset.filter || 'all';
    const query = document.getElementById('mealsSearch')?.value.toLowerCase().trim() || '';

    const filtered = this.RECIPES.filter(rec => {
      const matchesFilter = activeFilter === 'all' || rec.category === activeFilter;
      const matchesQuery = rec.name.toLowerCase().includes(query) || rec.ingredients.some(i => i.toLowerCase().includes(query));
      return matchesFilter && matchesQuery;
    });

    // Handle No Results View
    const noResults = document.getElementById('noResultsView');
    const plansGridHeader = document.getElementById('plansGridHeader');
    const recipesGridHeader = document.getElementById('recipesGridHeader');

    const totalResults = filtered.length + this.PLANS.filter(p => (activeFilter === 'all' || p.category === activeFilter) && (p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query))).length;

    if (totalResults === 0) {
      if (noResults) noResults.style.display = 'block';
      if (plansGridHeader) plansGridHeader.style.display = 'none';
      if (recipesGridHeader) recipesGridHeader.style.display = 'none';
      return;
    } else {
      if (noResults) noResults.style.display = 'none';
      if (plansGridHeader) plansGridHeader.style.display = 'flex';
      if (recipesGridHeader) recipesGridHeader.style.display = 'flex';
    }

    filtered.forEach(rec => {
      const card = document.createElement('div');
      card.className = 'recipe-card';
      card.dataset.category = rec.category;

      card.innerHTML = `
        <div class="recipe-image-placeholder">${rec.emoji}</div>
        <div class="recipe-body">
          <h4 class="recipe-name">${rec.name}</h4>
          <div class="recipe-meta">
            <span class="recipe-meta-item"><span class="meta-icon">🔥</span> ${rec.calories} kcal</span>
            <span class="recipe-meta-item"><span class="meta-icon">⏱️</span> ${rec.prep}</span>
            <span class="recipe-meta-item"><span class="meta-icon">👤</span> ${rec.servings} srv</span>
          </div>
          <div class="recipe-macros">
            <span class="macro-badge carbs">C: ${rec.carbs}g</span>
            <span class="macro-badge protein">P: ${rec.protein}g</span>
            <span class="macro-badge fat">F: ${rec.fat}g</span>
          </div>
          
          <!-- Ingredients Expandable -->
          <div class="recipe-ingredients">
            <button class="recipe-ingredients-toggle">
              <span>🥕 Ingredients List</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
            </button>
            <div class="ingredients-list">
              <ul>
                ${rec.ingredients.map(i => `<li>${i}</li>`).join('')}
              </ul>
            </div>
          </div>

        </div>
        <div class="recipe-footer">
          <span class="category-tag">${rec.category.toUpperCase()}</span>
          <button class="btn btn-outline btn-xs log-recipe-btn">🍽️ Log Meal</button>
        </div>
      `;

      // Ingredients dropdown click
      const toggle = card.querySelector('.recipe-ingredients-toggle');
      toggle.onclick = () => {
        card.classList.toggle('ingredients-open');
      };

      // Log recipe direct button
      const logBtn = card.querySelector('.log-recipe-btn');
      logBtn.onclick = () => {
        this.logRecipeToTracker(rec);
      };

      container.appendChild(card);
    });
  },

  /**
   * Search / Filter Toolbar bindings
   */
  bindSearchAndFilters() {
    const searchInput = document.getElementById('mealsSearch');
    const tabs = document.querySelectorAll('.filter-tab');

    if (searchInput) {
      searchInput.addEventListener('input', () => {
        this.renderMealPlans();
        this.renderRecipes();
      });
    }

    tabs.forEach(tab => {
      tab.addEventListener('click', () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        this.renderMealPlans();
        this.renderRecipes();
      });
    });
  },

  /**
   * Import plan into daily tracking calories target
   */
  importPlanToDailyTracker(plan) {
    const today = Storage.today();
    const calorieData = Storage.get(`calories_${today}`, { consumed: 0, target: 2000, meals: [] });
    
    // Set target to plan calories
    calorieData.target = plan.calories;
    Storage.set(`calories_${today}`, calorieData);

    // Save activity
    Storage.push('activities', {
      id: 'act_' + Utils.generateId(),
      type: 'plan',
      text: `Imported "${plan.name}" target (${plan.calories} kcal) to daily calorie logs`,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: today
    });

    Toast.success(`Successfully imported target: ${plan.calories} kcal!`);
  },

  /**
   * Log single recipe macros into today's calorie logs
   */
  logRecipeToTracker(rec) {
    const today = Storage.today();
    const calorieData = Storage.get(`calories_${today}`, { consumed: 0, target: 2000, meals: [] });

    const mealEntry = {
      id: 'meal_' + Utils.generateId(),
      name: rec.name,
      calories: rec.calories,
      carbs: rec.carbs,
      protein: rec.protein,
      fat: rec.fat,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    calorieData.meals.push(mealEntry);
    calorieData.consumed += rec.calories;

    Storage.set(`calories_${today}`, calorieData);

    // Activity log
    Storage.push('activities', {
      id: 'act_' + Utils.generateId(),
      type: 'calories',
      text: `Logged meal: ${rec.name} (+${rec.calories} kcal)`,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      date: today
    });

    // Update user XP
    const userXP = Storage.get('userXP', { totalXP: 0, level: 1, streak: 0, achievements: [] });
    userXP.totalXP = (userXP.totalXP || 0) + 20; // 20 XP for logging meal
    
    // Check level up
    const thresholds = [0, 200, 500, 800, 1200, 1700, 2300, 3000, 3800, 4800, 6000, 7500];
    let newLvl = 1;
    for (let i = 0; i < thresholds.length; i++) {
      if (userXP.totalXP >= thresholds[i]) {
        newLvl = i + 1;
      }
    }
    userXP.level = newLvl;
    Storage.set('userXP', userXP);

    Toast.success(`Logged meal: ${rec.name}! (+20 XP)`);
  }
};

// Bind on DOM load
document.addEventListener('DOMContentLoaded', () => {
  Meals.init();
});
