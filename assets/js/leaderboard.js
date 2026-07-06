/* ============================================
   NutriVerse — Leaderboard Page Logic
   ============================================ */

const Leaderboard = {
  LEVEL_THRESHOLDS: [0, 200, 500, 800, 1200, 1700, 2300, 3000, 3800, 4800, 6000, 7500],
  
  CATALOG_BADGES: {
    clinical: [
      { id: 'first_plan', name: 'First Diet Plan', icon: '📋', desc: 'Save first diet plan' },
      { id: 'case_solver', name: 'Case Solver', icon: '🏥', desc: 'Solve clinical simulation case' },
      { id: 'macro_perfection', name: 'Macro Master', icon: '🎯', desc: 'Customize macro distributions' }
    ],
    tracking: [
      { id: 'hydration_hero', name: 'Hydration Hero', icon: '💧', desc: 'Complete water target 3 days' },
      { id: 'sleep_champion', name: 'Sleep Champion', icon: '😴', desc: 'Log 8h sleep with 5 stars' },
      { id: 'calculator_master', name: 'Calculator Master', icon: '🧮', desc: 'Run 5 clinical calculations' }
    ],
    community: [
      { id: 'forum_contributor', name: 'Community Voice', icon: '💬', desc: 'Post or comment in forum' },
      { id: 'week_streak', name: '7-Day Streak', icon: '🔥', desc: 'Log metrics 7 days in a row' }
    ]
  },

  /**
   * Initialize Leaderboard Module
   */
  init() {
    const user = Storage.get('currentUser', null);
    const xpData = Storage.get('userXP', { totalXP: 1250, level: 5, streak: 7, achievements: [] });
    let leaderboard = Storage.get('leaderboard', []);

    // If current user is logged in, sync/add their rank stats to the leaderboard list
    if (user) {
      const userIndex = leaderboard.findIndex(item => item.name === user.name || item.name === user.email);
      const initials = user.name ? user.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'U';
      
      const userObj = {
        name: user.name || user.email,
        avatar: initials,
        xp: xpData.totalXP,
        level: xpData.level,
        streak: xpData.streak || 0,
        badges: xpData.achievements ? xpData.achievements.map(a => a.icon) : []
      };

      if (userIndex !== -1) {
        leaderboard[userIndex] = userObj;
      } else {
        leaderboard.push(userObj);
      }
      Storage.set('leaderboard', leaderboard);
    }

    // Sort leaderboard by XP descending
    leaderboard.sort((a, b) => b.xp - a.xp);

    this.renderPodium(leaderboard.slice(0, 3));
    this.renderTable(leaderboard, user);
    this.renderUserRankStats(leaderboard, user, xpData);
    this.renderRecentBadges(xpData.achievements || []);
    this.renderBadgesCatalog(xpData.achievements || []);
  },

  /**
   * Render Top 3 Podium
   */
  renderPodium(top3) {
    const container = document.getElementById('podiumContainer');
    if (!container) return;

    container.innerHTML = '';

    const r1 = top3[0];
    const r2 = top3[1];
    const r3 = top3[2];

    // Left: 2nd Place
    if (r2) {
      const p2 = document.createElement('div');
      p2.className = 'podium-place podium-2nd';
      p2.innerHTML = `
        <div class="podium-avatar-wrap">
          <div class="podium-avatar">${r2.avatar || 'U'}</div>
        </div>
        <div class="podium-name">${r2.name}</div>
        <div class="podium-xp">${r2.xp.toLocaleString()} XP</div>
        <div class="podium-level-badge">Lvl ${r2.level}</div>
        <div class="podium-pedestal">
          <div class="podium-rank">2</div>
        </div>
      `;
      container.appendChild(p2);
    }

    // Center: 1st Place (Winner)
    if (r1) {
      const p1 = document.createElement('div');
      p1.className = 'podium-place podium-1st';
      p1.innerHTML = `
        <div class="podium-avatar-wrap">
          <div class="podium-crown">👑</div>
          <div class="podium-avatar">${r1.avatar || 'U'}</div>
        </div>
        <div class="podium-name">${r1.name}</div>
        <div class="podium-xp">${r1.xp.toLocaleString()} XP</div>
        <div class="podium-level-badge">Lvl ${r1.level}</div>
        <div class="podium-pedestal">
          <div class="podium-rank">1</div>
        </div>
      `;
      container.appendChild(p1);
    }

    // Right: 3rd Place
    if (r3) {
      const p3 = document.createElement('div');
      p3.className = 'podium-place podium-3rd';
      p3.innerHTML = `
        <div class="podium-avatar-wrap">
          <div class="podium-avatar">${r3.avatar || 'U'}</div>
        </div>
        <div class="podium-name">${r3.name}</div>
        <div class="podium-xp">${r3.xp.toLocaleString()} XP</div>
        <div class="podium-level-badge">Lvl ${r3.level}</div>
        <div class="podium-pedestal">
          <div class="podium-rank">3</div>
        </div>
      `;
      container.appendChild(p3);
    }
  },

  /**
   * Render Rankings table listings
   */
  renderTable(leaderboard, currentUser) {
    const tbody = document.getElementById('leaderboardBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    leaderboard.forEach((row, index) => {
      const rankNum = index + 1;
      const isSelf = currentUser && (row.name === currentUser.name || row.name === currentUser.email);
      
      const tr = document.createElement('tr');
      if (isSelf) tr.className = 'current-user';

      // Rank Medals or numbers
      let rankContent = `<span class="rank-number">${rankNum}</span>`;
      if (rankNum === 1) rankContent = '<span class="rank-medal">🥇</span>';
      else if (rankNum === 2) rankContent = '<span class="rank-medal">🥈</span>';
      else if (rankNum === 3) rankContent = '<span class="rank-medal">🥉</span>';

      // Mini-badges list (up to 4 icons)
      let badgesListHtml = '';
      const rowBadges = row.badges || this.getMockBadges(row.name);
      
      rowBadges.slice(0, 4).forEach(icon => {
        badgesListHtml += `<div class="mini-badge">${icon}</div>`;
      });

      tr.innerHTML = `
        <td class="rank-cell">${rankContent}</td>
        <td>
          <div class="user-cell">
            <div class="avatar sm">${row.avatar || 'U'}</div>
            <span class="user-cell-name">${row.name} ${isSelf ? ' (You)' : ''}</span>
          </div>
        </td>
        <td>
          <div class="level-cell">
            <span class="level-pill">Lvl ${row.level}</span>
          </div>
        </td>
        <td class="xp-cell">${row.xp.toLocaleString()} XP</td>
        <td>
          <div class="streak-cell">
            <span class="streak-fire">🔥</span>
            <span>${row.streak}d</span>
          </div>
        </td>
        <td>
          <div class="badges-cell">
            ${badgesListHtml || '—'}
          </div>
        </td>
      `;

      tbody.appendChild(tr);
    });
  },

  /**
   * Helper to return static badges for demo users
   */
  getMockBadges(name) {
    if (name === 'Dr. Sarah Ahmed') return ['📋', '🧮', '🔥', '🏥', '💧'];
    if (name === 'Amina Yousaf') return ['📋', '🧮', '💬', '🔥'];
    if (name === 'Usman Ali') return ['📋', '🏥', '🔥'];
    if (name === 'Hira Malik') return ['📋', '🧮', '💧'];
    return ['📋']; // default
  },

  /**
   * Render User Rank details and XP progression
   */
  renderUserRankStats(leaderboard, currentUser, xpData) {
    if (!currentUser) return;

    const rank = leaderboard.findIndex(item => item.name === currentUser.name || item.name === currentUser.email) + 1;
    
    // Set Rank position UI
    document.getElementById('currentUserRank').textContent = rank > 0 ? `#${rank}` : 'N/A';
    document.getElementById('currentUserStreak').textContent = `${xpData.streak || 0} days`;
    document.getElementById('currentUserXp').textContent = `${(xpData.totalXP || 0).toLocaleString()} XP`;

    // Progression bar
    const totalXP = xpData.totalXP || 0;
    let level = 1;
    for (let i = 0; i < this.LEVEL_THRESHOLDS.length; i++) {
      if (totalXP >= this.LEVEL_THRESHOLDS[i]) {
        level = i + 1;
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
      document.getElementById('xpToNextText').textContent = `Max Level reached!`;
    } else {
      progressPct = Math.round((xpInLevel / levelSize) * 100);
      xpToNext = nextThreshold - totalXP;
      document.getElementById('xpToNextText').textContent = `${xpToNext.toLocaleString()} XP to Level ${level + 1}`;
    }

    document.getElementById('xpToNextFill').style.width = `${progressPct}%`;
  },

  /**
   * Render recent unlocked badges list (limit 3)
   */
  renderRecentBadges(achievements) {
    const list = document.getElementById('recentBadgesList');
    if (!list) return;

    list.innerHTML = '';

    if (achievements.length === 0) {
      list.innerHTML = `<div style="font-size:12px; color:var(--text-muted); font-style:italic; padding-top:var(--space-md);">No achievements unlocked yet. Write a plan or solve cases to earn badges!</div>`;
      return;
    }

    achievements.slice(-3).reverse().forEach(a => {
      const item = document.createElement('div');
      item.className = 'recent-badge-item';
      item.innerHTML = `
        <div class="recent-badge-icon">${a.icon}</div>
        <div class="recent-badge-info">
          <div class="recent-badge-name">${a.name}</div>
          <div class="recent-badge-date">Unlocked on ${a.date}</div>
        </div>
      `;
      list.appendChild(item);
    });
  },

  /**
   * Render entire Badges Showcase Catalog
   */
  renderBadgesCatalog(unlockedAchievements) {
    const renderGrid = (gridId, badgeList) => {
      const grid = document.getElementById(gridId);
      if (!grid) return;

      grid.innerHTML = '';
      badgeList.forEach(b => {
        const isEarned = unlockedAchievements.some(a => a.id === b.id);
        const card = document.createElement('div');
        card.className = `showcase-badge ${isEarned ? 'earned' : 'unearned'}`;
        card.innerHTML = `
          <div class="showcase-badge-icon">${b.icon}</div>
          <div class="showcase-badge-name">${b.name}</div>
          <span style="font-size:10px; color:var(--text-muted); margin-top:4px;">${b.desc}</span>
        `;
        grid.appendChild(card);
      });
    };

    renderGrid('clinicalBadgesGrid', this.CATALOG_BADGES.clinical);
    renderGrid('trackingBadgesGrid', this.CATALOG_BADGES.tracking);
    renderGrid('communityBadgesGrid', this.CATALOG_BADGES.community);
  }
};

// Bind DOM loaded
document.addEventListener('DOMContentLoaded', () => {
  Leaderboard.init();
});
