/* ============================================
   NutriVerse — Portfolio Page Logic
   ============================================ */

const Portfolio = {
  LEVEL_THRESHOLDS: [0, 200, 500, 800, 1200, 1700, 2300, 3000, 3800, 4800, 6000, 7500],
  
  LEVEL_TITLES: {
    1: 'Nutrition Novice',
    2: 'Dietetic Initiate',
    3: 'Junior Assessor',
    4: 'Assessment Specialist',
    5: 'Clinical Apprentice',
    6: 'Dietary Consultant',
    7: 'Therapeutic Specialist',
    8: 'Simulation Veteran',
    9: 'Clinical Specialist',
    10: 'Master Practitioner',
    11: 'Senior Dietitian',
    12: 'Chief Clinical Educator'
  },

  MASTER_ACHIEVEMENTS: [
    { id: 'first_plan', name: 'First Diet Plan', icon: '📋', desc: 'Prescribe and save your first exchange-based diet plan.', xp: 100 },
    { id: 'calculator_master', name: 'Calculator Master', icon: '🧮', desc: 'Use health tools to run 5 clinical calculations.', xp: 150 },
    { id: 'week_streak', name: '7-Day Streak', icon: '🔥', desc: 'Maintain a 7-day tracking log streak.', xp: 200 },
    { id: 'case_solver', name: 'Case Solver', icon: '🏥', desc: 'Complete your first clinical simulation case evaluation.', xp: 250 },
    { id: 'hydration_hero', name: 'Hydration Hero', icon: '💧', desc: 'Hit your water intake goal for 3 consecutive days.', xp: 100 },
    { id: 'forum_contributor', name: 'Community Voice', icon: '💬', desc: 'Post a topic or write a comment in the student forum.', xp: 100 },
    { id: 'sleep_champion', name: 'Sleep Champion', icon: '😴', desc: 'Record 8+ hours of sleep with a 5-star quality rating.', xp: 150 },
    { id: 'macro_perfection', name: 'Macro Master', icon: '🎯', desc: 'Prescribe a customized macro ratio split in a diet plan.', xp: 200 }
  ],

  /**
   * Initialize Portfolio Page
   */
  init() {
    this.loadUserProfile();
    this.loadXPAndLevel();
    this.loadAchievements();
    this.loadCaseHistory();
    this.loadSoapNotesHistory();
    this.bindEditProfile();
  },

  /**
   * Load user details from current session
   */
  loadUserProfile() {
    const user = Storage.get('currentUser', null);
    if (!user) return;

    const displayName = user.name || user.email || 'Student';
    const initials = displayName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    
    // Update Hero elements
    const avatarEl = document.getElementById('userProfileAvatar');
    const nameEl = document.getElementById('userProfileName');
    const roleEl = document.getElementById('userProfileRole');
    const bioEl = document.getElementById('userProfileBio');
    const dateEl = document.getElementById('userProfileJoinDate');

    if (avatarEl) avatarEl.textContent = initials;
    if (nameEl) nameEl.textContent = displayName;
    if (roleEl) roleEl.textContent = user.role || 'Nutrition Student';
    
    if (bioEl) {
      if (user.bio && user.bio.trim()) {
        bioEl.textContent = user.bio;
        bioEl.style.display = 'block';
      } else {
        bioEl.style.display = 'none';
      }
    }
    
    if (dateEl && user.joinDate) {
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      const dateStr = new Date(user.joinDate).toLocaleDateString('en-US', options);
      dateEl.textContent = `Member since ${dateStr}`;
    }
  },

  /**
   * Bind Edit Profile modal open/close/save events
   */
  bindEditProfile() {
    const modal = document.getElementById('editProfileModal');
    const openBtn = document.getElementById('editProfileBtn');
    const closeBtn = document.getElementById('closeEditModal');
    const cancelBtn = document.getElementById('cancelEditProfile');
    const saveBtn = document.getElementById('saveEditProfile');

    if (!modal || !openBtn) return;

    const openModal = () => {
      const user = Storage.get('currentUser', {});
      document.getElementById('editName').value = user.name || '';
      document.getElementById('editEmail').value = user.email || '';
      document.getElementById('editRole').value = user.role || 'Nutrition Student';
      document.getElementById('editBio').value = user.bio || '';
      modal.classList.add('active');
    };

    const closeModal = () => {
      modal.classList.remove('active');
    };

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Close on overlay click
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('active')) closeModal();
    });

    // Save Profile
    if (saveBtn) {
      saveBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const name = document.getElementById('editName').value.trim();
        const email = document.getElementById('editEmail').value.trim();
        const role = document.getElementById('editRole').value;
        const bio = document.getElementById('editBio').value.trim();

        if (!name) {
          Toast.error('Name is required');
          return;
        }

        // Update stored user
        const user = Storage.get('currentUser', {});
        user.name = name;
        user.email = email;
        user.role = role;
        user.bio = bio;
        Storage.set('currentUser', user);

        // Refresh all profile displays on the page
        this.loadUserProfile();

        // Also update sidebar and header displays via App
        if (typeof App !== 'undefined' && App.updateUserDisplay) {
          App.updateUserDisplay(user);
        }

        closeModal();
        Toast.success('Profile updated successfully!');
      });
    }
  },

  /**
   * Load and render leveling progression stats
   */
  loadXPAndLevel() {
    const xpData = Storage.get('userXP', { totalXP: 0, level: 1, streak: 0, achievements: [] });
    
    // Calculate level details
    const totalXP = xpData.totalXP || 0;
    let level = 1;
    for (let i = 0; i < this.LEVEL_THRESHOLDS.length; i++) {
      if (totalXP >= this.LEVEL_THRESHOLDS[i]) {
        level = i + 1;
      } else {
        break;
      }
    }

    const currentThreshold = this.LEVEL_THRESHOLDS[level - 1];
    const nextThreshold = this.LEVEL_THRESHOLDS[level] || this.LEVEL_THRESHOLDS[this.LEVEL_THRESHOLDS.length - 1];
    
    const xpInLevel = totalXP - currentThreshold;
    const levelSize = nextThreshold - currentThreshold;
    
    let progressPct = 0;
    let xpToNext = 0;
    if (level >= this.LEVEL_THRESHOLDS.length) {
      progressPct = 100;
      xpToNext = 0;
    } else {
      progressPct = Math.round((xpInLevel / levelSize) * 100);
      xpToNext = nextThreshold - totalXP;
    }

    // Number of plans created
    const plansCount = Storage.get('savedPlans', []).length;

    // Set stats in hero cards
    document.getElementById('userLevelText').textContent = level;
    document.getElementById('currentXpText').textContent = `${totalXP.toLocaleString()} XP`;
    document.getElementById('nextLevelXpText').textContent = `${nextThreshold.toLocaleString()} XP`;
    document.getElementById('userXpFill').style.width = `${progressPct}%`;

    // Numeric stats row
    document.getElementById('xpStat').textContent = totalXP.toLocaleString();
    document.getElementById('levelStat').textContent = level;
    document.getElementById('streakStat').textContent = xpData.streak || 0;
    document.getElementById('plansStat').textContent = plansCount;

    // Progress details card
    document.getElementById('levelingCircle').textContent = level;
    document.getElementById('levelingTitle').textContent = this.LEVEL_TITLES[level] || 'Clinical Apprentice';
    document.getElementById('levelingXpNeeded').textContent = level >= this.LEVEL_THRESHOLDS.length ? 'MAX' : xpToNext.toLocaleString();
    document.getElementById('levelingProgressFill').style.width = `${progressPct}%`;

    // Render threshold pills
    const grid = document.getElementById('levelThresholdsGrid');
    if (grid) {
      grid.innerHTML = '';
      this.LEVEL_THRESHOLDS.forEach((t, index) => {
        const lvlNum = index + 1;
        const pill = document.createElement('div');
        
        let stateClass = '';
        if (lvlNum < level) {
          stateClass = 'completed';
        } else if (lvlNum === level) {
          stateClass = 'current';
        }

        pill.className = `level-threshold ${stateClass}`;
        pill.innerHTML = `
          <span>Lvl ${lvlNum}</span>
          <span style="font-weight:700;">(${t})</span>
        `;
        grid.appendChild(pill);
      });
    }
  },

  /**
   * Load and render achievements
   */
  loadAchievements() {
    const xpData = Storage.get('userXP', { totalXP: 0, level: 1, streak: 0, achievements: [] });
    const userUnlockedList = xpData.achievements || [];
    
    const container = document.getElementById('achievementsList');
    if (!container) return;

    container.innerHTML = '';

    this.MASTER_ACHIEVEMENTS.forEach(a => {
      const isUnlocked = userUnlockedList.some(unlocked => unlocked.id === a.id);
      const userUnlockInfo = userUnlockedList.find(unlocked => unlocked.id === a.id);
      
      const card = document.createElement('div');
      card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'}`;

      if (isUnlocked) {
        card.innerHTML = `
          <div class="achievement-icon">${a.icon}</div>
          <div class="achievement-info">
            <div class="achievement-name">${a.name}</div>
            <div class="achievement-desc">${a.desc}</div>
            <div class="achievement-meta">
              <span class="achievement-date">📅 ${userUnlockInfo.date || 'Recently'}</span>
              <span class="achievement-xp">⭐ +${a.xp} XP</span>
            </div>
          </div>
        `;
      } else {
        card.innerHTML = `
          <div class="achievement-icon">❓</div>
          <div class="achievement-info">
            <div class="achievement-name">Locked Achievement</div>
            <div class="achievement-desc">${a.desc}</div>
          </div>
          <div class="lock-overlay">🔒</div>
        `;
      }

      container.appendChild(card);
    });
  },

  /**
   * Parse completed case studies from user activities
   */
  loadCaseHistory() {
    const container = document.getElementById('caseStudiesList');
    if (!container) return;

    container.innerHTML = '';

    const activities = Storage.get('activities', []);
    // Solved clinical case study: Ahmed Raza (100% score)
    const cases = activities.filter(a => a.type === 'plan' && a.text.includes('Solved clinical case study:'));

    if (cases.length === 0) {
      container.innerHTML = `
        <div class="tracker-empty">
          <div class="empty-emoji">🏥</div>
          No clinical cases completed yet. Go to Case Simulation to start!
        </div>
      `;
      return;
    }

    cases.forEach(c => {
      // Parse case detail from text e.g. "Solved clinical case study: Ahmed Raza (100% score)"
      const match = c.text.match(/Solved clinical case study:\s*(.+?)\s*\((\d+)%\s*score\)/);
      let patientName = 'Clinical Patient';
      let scorePct = 100;

      if (match) {
        patientName = match[1];
        scorePct = parseInt(match[2]);
      }

      let scoreClass = 'average';
      if (scorePct >= 80) scoreClass = 'excellent';
      else if (scorePct >= 60) scoreClass = 'good';

      const item = document.createElement('div');
      item.className = 'case-study-item';
      item.innerHTML = `
        <div class="case-study-icon">🩺</div>
        <div class="case-study-info">
          <div class="case-study-title">Clinical Simulator Case: ${patientName}</div>
          <div class="case-study-meta">
            <span>📅 Completed on ${c.date || 'Today'}</span>
            <span>⏱️ ${c.time || ''}</span>
          </div>
        </div>
        <div class="case-study-score ${scoreClass}">${scorePct}% Evaluation Score</div>
      `;
      container.appendChild(item);
    });
  },

  /**
   * Load saved SOAP chart notes history
   */
  loadSoapNotesHistory() {
    const container = document.getElementById('soapNotesList');
    if (!container) return;

    container.innerHTML = '';

    const notes = Storage.get('soapNotes', []);

    if (notes.length === 0) {
      container.innerHTML = `
        <div class="tracker-empty">
          <div class="empty-emoji">📝</div>
          No clinical SOAP notes saved yet. Write SOAP charts in Case Simulation.
        </div>
      `;
      return;
    }

    notes.forEach(note => {
      const item = document.createElement('div');
      item.className = 'case-study-item';
      
      // We can click to redirect to simulation page
      item.style.cursor = 'pointer';
      item.onclick = () => {
        window.location.href = 'simulation.html';
      };

      item.innerHTML = `
        <div class="case-study-icon" style="background:var(--success-bg); color:var(--primary);">📝</div>
        <div class="case-study-info">
          <div class="case-study-title">SOAP Note: ${note.patientName} (${note.caseTitle})</div>
          <div class="case-study-meta">
            <span>📅 Created on ${note.createdAt}</span>
            <span>🆔 ID: ${note.caseId}</span>
          </div>
        </div>
        <div class="case-study-score good" style="font-size:12px;">Saved Chart Note</div>
      `;
      container.appendChild(item);
    });
  }
};

// Bind on DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  Portfolio.init();
});
