/* ============================================
   NutriVerse Pro — Application Core Logic
   ============================================ */

const App = {
  init() {
    this.initTheme();
    this.initNavbar();
    this.initMegaMenu();
    this.initMobileDrawer();
    this.ensureDefaultUser();
    if (typeof Toast !== 'undefined') {
      Toast.init();
    }
  },

  /* ── Theme Management ── */
  initTheme() {
    const savedTheme = Storage.get('theme', 'light');
    document.documentElement.setAttribute('data-theme', savedTheme);

    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach(btn => {
      btn.innerHTML = savedTheme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('title', savedTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
      btn.addEventListener('click', () => this.toggleTheme());
    });
  },

  toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    Storage.set('theme', next);

    const toggleBtns = document.querySelectorAll('.theme-toggle-btn');
    toggleBtns.forEach(btn => {
      btn.innerHTML = next === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('title', next === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode');
    });

    if (typeof Charts !== 'undefined') {
      Charts.refreshAll();
    }
  },

  /* ── Navbar & Active Link ── */
  initNavbar() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === currentPage || (currentPage === '' && href === 'index.html')) {
        link.classList.add('active');
      }
    });
  },

  /* ── Mega Menu Keyboard & Click Outside ── */
  initMegaMenu() {
    const dropdownToggle = document.querySelector('.nav-item-dropdown');
    if (!dropdownToggle) return;

    // Dismiss on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        dropdownToggle.classList.remove('open');
      }
    });

    // Dismiss on click outside
    document.addEventListener('click', (e) => {
      if (!dropdownToggle.contains(e.target)) {
        dropdownToggle.classList.remove('open');
      }
    });
  },

  /* ── Mobile Drawer ── */
  initMobileDrawer() {
    const hamburger = document.getElementById('mobileHamburger');
    const drawer = document.getElementById('mobileDrawer');
    const overlay = document.getElementById('mobileDrawerOverlay');
    const closeBtn = document.getElementById('closeMobileDrawer');

    if (!hamburger || !drawer) return;

    const openDrawer = () => {
      drawer.classList.add('active');
      if (overlay) overlay.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
      drawer.classList.remove('active');
      if (overlay) overlay.classList.remove('active');
      document.body.style.overflow = '';
    };

    hamburger.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (overlay) overlay.addEventListener('click', closeDrawer);
  },

  /* ── User Session Setup ── */
  ensureDefaultUser() {
    let user = Storage.get('currentUser', null);
    if (!user) {
      user = {
        id: 'user_2',
        name: 'Dietitian Maira Majid Rana',
        email: 'maira@nutriverse.com',
        role: 'Clinical Dietitian',
        joinDate: '2025-01-15'
      };
      Storage.set('currentUser', user);
    }
  }
};

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
