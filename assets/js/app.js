/* ============================================
   NutriVerse — App Initialization
   ============================================ */

const App = {
  /**
   * Initialize the application
   */
  init() {
    this.initTheme();
    this.initSidebar();
    this.initMobileMenu();
    this.setActiveSidebarItem();
    this.ensureDefaultUser();
    Toast.init();
  },

  /* ── Theme Management ── */

  initTheme() {
    const savedTheme = Storage.get('theme', 'light');
    document.documentElement.setAttribute('data-theme', savedTheme);

    const toggleBtn = document.getElementById('themeToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => this.toggleTheme());
    }
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    Storage.set('theme', next);

    // Refresh charts for new theme colors
    if (typeof Charts !== 'undefined') {
      Charts.refreshAll();
    }
  },

  /* ── Sidebar Management ── */

  initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (!sidebar) return;

    if (overlay) {
      overlay.addEventListener('click', () => this.closeSidebar());
    }
  },

  openSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.add('open');
    if (overlay) overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  },

  closeSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
  },

  /* ── Mobile Menu ── */

  initMobileMenu() {
    const hamburger = document.getElementById('hamburgerBtn');
    if (hamburger) {
      hamburger.addEventListener('click', () => this.openSidebar());
    }
  },

  /* ── Active Sidebar Item ── */

  setActiveSidebarItem() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      const href = item.getAttribute('href');
      if (href === currentPage) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });
  },

  /* ── Default User Setup (No Auth Required) ── */

  ensureDefaultUser() {
    let user = Storage.get('currentUser', null);
    if (!user) {
      user = {
        id: 'user_2',
        name: 'Talha Khan',
        email: 'talha@nutriverse.com',
        role: 'Nutrition Student',
        joinDate: '2025-03-01'
      };
      Storage.set('currentUser', user);
    }
    this.updateUserDisplay(user);
  },

  /**
   * Update sidebar and header with user info
   */
  updateUserDisplay(user) {
    const nameEls = document.querySelectorAll('.user-display-name');
    const roleEls = document.querySelectorAll('.user-display-role');
    const avatarEls = document.querySelectorAll('.user-display-avatar');
    const welcomeEls = document.querySelectorAll('.user-welcome-name');

    const displayName = user.name || user.email || 'User';
    const initials = displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    nameEls.forEach(el => el.textContent = displayName);
    roleEls.forEach(el => el.textContent = user.role || 'Nutrition Student');
    avatarEls.forEach(el => el.textContent = initials);
    welcomeEls.forEach(el => el.textContent = displayName.split(' ')[0]);
  },

  /* ── Sample Data Seeding ── */

  seedSampleData() {
    // Seed only if no data exists
    if (Storage.has('dataSeedComplete')) return;

    // Sample users
    if (!Storage.has('users')) {
      Storage.set('users', [
        {
          id: 'user_1',
          name: 'Dr. Sarah Ahmed',
          email: 'sarah@nutriverse.com',
          password: 'Demo@123',
          role: 'Clinical Dietitian',
          joinDate: '2025-01-15'
        },
        {
          id: 'user_2',
          name: 'Talha Khan',
          email: 'talha@nutriverse.com',
          password: 'Demo@123',
          role: 'Nutrition Student',
          joinDate: '2025-03-01'
        }
      ]);
    }

    // Sample patient records
    if (!Storage.has('patients')) {
      Storage.set('patients', [
        {
          id: 'pat_1',
          name: 'Ahmed Raza',
          age: 45,
          gender: 'male',
          weight: 92,
          heightFeet: 5,
          heightInches: 10,
          activityLevel: 'sedentary',
          goal: 'loss',
          conditions: ['Diabetes Type 2', 'Hypertension'],
          allergies: ['Peanuts'],
          createdAt: '2025-05-20'
        },
        {
          id: 'pat_2',
          name: 'Fatima Noor',
          age: 28,
          gender: 'female',
          weight: 58,
          heightFeet: 5,
          heightInches: 4,
          activityLevel: 'moderate',
          goal: 'maintenance',
          conditions: ['PCOS'],
          allergies: [],
          createdAt: '2025-05-22'
        },
        {
          id: 'pat_3',
          name: 'Ali Hassan',
          age: 22,
          gender: 'male',
          weight: 65,
          heightFeet: 5,
          heightInches: 8,
          activityLevel: 'active',
          goal: 'gain',
          conditions: [],
          allergies: ['Shellfish'],
          createdAt: '2025-05-24'
        }
      ]);
    }

    // Sample tracking data for last 7 days
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      if (!Storage.has(`calories_${dateStr}`)) {
        Storage.set(`calories_${dateStr}`, {
          consumed: Math.floor(1800 + Math.random() * 600),
          target: 2200,
          meals: []
        });
      }

      if (!Storage.has(`water_${dateStr}`)) {
        Storage.set(`water_${dateStr}`, {
          glasses: Math.floor(5 + Math.random() * 6),
          target: 8
        });
      }

      if (!Storage.has(`weight_${dateStr}`)) {
        Storage.set(`weight_${dateStr}`, {
          value: Utils.round(78 - (i * 0.15) + (Math.random() * 0.4 - 0.2), 1)
        });
      }

      if (!Storage.has(`sleep_${dateStr}`)) {
        Storage.set(`sleep_${dateStr}`, {
          hours: Utils.round(6 + Math.random() * 2.5, 1)
        });
      }

      if (!Storage.has(`exercise_${dateStr}`)) {
        Storage.set(`exercise_${dateStr}`, {
          minutes: Math.floor(20 + Math.random() * 50),
          type: ['Walking', 'Jogging', 'Gym', 'Yoga', 'Swimming'][Math.floor(Math.random() * 5)]
        });
      }
    }

    // Sample forum posts
    if (!Storage.has('forumPosts')) {
      Storage.set('forumPosts', [
        {
          id: 'post_1',
          author: 'Dr. Sarah Ahmed',
          avatar: 'SA',
          title: 'Best Protein Sources for Vegetarians',
          content: 'Let\'s discuss the best complete protein sources for vegetarian patients. I often recommend combining legumes with grains for a complete amino acid profile.',
          category: 'Nutrition Science',
          likes: 12,
          likedBy: [],
          comments: [
            { id: 'c1', author: 'Talha Khan', avatar: 'TK', text: 'Quinoa is also a great complete protein source!', date: '2025-05-21', likes: 3 }
          ],
          date: '2025-05-20'
        },
        {
          id: 'post_2',
          author: 'Talha Khan',
          avatar: 'TK',
          title: 'PCOS Diet Plan — Need Feedback',
          content: 'I created a 1600 kcal diet plan for a PCOS patient with insulin resistance. The macro split is 40% carbs, 30% protein, 30% fat. Would appreciate feedback from experienced dietitians.',
          category: 'Clinical Cases',
          likes: 8,
          likedBy: [],
          comments: [],
          date: '2025-05-23'
        },
        {
          id: 'post_3',
          author: 'Amina Yousaf',
          avatar: 'AY',
          title: 'Understanding Glycemic Index vs Glycemic Load',
          content: 'Many students confuse GI with GL. Remember: GI measures how quickly a food raises blood sugar, while GL accounts for the actual portion size. GL = (GI × carbs per serving) / 100.',
          category: 'Education',
          likes: 15,
          likedBy: [],
          comments: [
            { id: 'c2', author: 'Dr. Sarah Ahmed', avatar: 'SA', text: 'Great explanation! I always teach GL as the more clinically relevant measure.', date: '2025-05-24', likes: 5 }
          ],
          date: '2025-05-22'
        }
      ]);
    }

    // XP and achievements
    if (!Storage.has('userXP')) {
      Storage.set('userXP', {
        totalXP: 1250,
        level: 5,
        streak: 7,
        achievements: [
          { id: 'first_plan', name: 'First Diet Plan', icon: '📋', date: '2025-05-15', xp: 100 },
          { id: 'calculator_master', name: 'Calculator Master', icon: '🧮', date: '2025-05-18', xp: 150 },
          { id: 'week_streak', name: '7-Day Streak', icon: '🔥', date: '2025-05-24', xp: 200 },
          { id: 'case_solver', name: 'Case Solver', icon: '🏥', date: '2025-05-20', xp: 250 },
          { id: 'hydration_hero', name: 'Hydration Hero', icon: '💧', date: '2025-05-22', xp: 100 }
        ]
      });
    }

    // Leaderboard
    if (!Storage.has('leaderboard')) {
      Storage.set('leaderboard', [
        { name: 'Dr. Sarah Ahmed', avatar: 'SA', xp: 3500, level: 12, streak: 30 },
        { name: 'Amina Yousaf', avatar: 'AY', xp: 2800, level: 10, streak: 21 },
        { name: 'Usman Ali', avatar: 'UA', xp: 2100, level: 8, streak: 14 },
        { name: 'Talha Khan', avatar: 'TK', xp: 1250, level: 5, streak: 7 },
        { name: 'Hira Malik', avatar: 'HM', xp: 980, level: 4, streak: 5 },
        { name: 'Bilal Ahmed', avatar: 'BA', xp: 750, level: 3, streak: 3 },
        { name: 'Zara Sheikh', avatar: 'ZS', xp: 500, level: 2, streak: 2 },
        { name: 'Nida Fatima', avatar: 'NF', xp: 320, level: 1, streak: 1 }
      ]);
    }

    Storage.set('dataSeedComplete', true);
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.seedSampleData();
  App.init();
});
