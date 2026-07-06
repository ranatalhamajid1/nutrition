/* ============================================
   NutriVerse — Auth Logic
   ============================================ */

const Auth = {
  /**
   * Initialize auth module
   */
  init() {
    Toast.init();
    this.initTheme();
    this.autoFillRememberedEmail();
    this.bindPasswordToggles();
    this.bindPasswordStrength();
    this.bindForms();
  },

  /* ── Theme ── */
  initTheme() {
    const savedTheme = Storage.get('theme', 'light');
    document.documentElement.setAttribute('data-theme', savedTheme);
  },

  /* ── Auto-fill remembered email ── */
  autoFillRememberedEmail() {
    const remembered = Storage.get('rememberedEmail', null);
    const emailField = document.getElementById('loginEmail');
    const rememberCheck = document.getElementById('rememberMe');

    if (remembered && emailField) {
      emailField.value = remembered;
      if (rememberCheck) rememberCheck.checked = true;
    }
  },

  /* ── Password visibility toggle ── */
  bindPasswordToggles() {
    document.querySelectorAll('.password-toggle').forEach(btn => {
      btn.addEventListener('click', function () {
        const wrapper = this.closest('.password-wrapper');
        const input = wrapper.querySelector('input');
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        this.innerHTML = isPassword ? Auth.icons.eyeOff : Auth.icons.eye;
        this.setAttribute('title', isPassword ? 'Hide password' : 'Show password');
      });
    });
  },

  /* ── SVG Icons ── */
  icons: {
    eye: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
    eyeOff: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`
  },

  /* ── Real-time Password Strength ── */
  bindPasswordStrength() {
    const passwordField = document.getElementById('signupPassword');
    if (!passwordField) return;

    passwordField.addEventListener('input', function () {
      Auth.updatePasswordStrength(this.value);
    });
  },

  updatePasswordStrength(password) {
    const bars = document.querySelectorAll('.strength-bar');
    const label = document.getElementById('strengthLabel');
    if (!bars.length || !label) return;

    const result = Utils.validatePassword(password);

    // Reset all bars
    bars.forEach((bar, i) => {
      bar.className = 'strength-bar';
      if (i < result.strength) {
        bar.classList.add('active', `strength-${result.strength}`);
      }
    });

    // Update label
    if (password.length === 0) {
      label.textContent = '';
      label.className = 'strength-label';
    } else {
      label.textContent = result.message;
      label.className = `strength-label strength-${result.strength}`;
    }
  },

  /* ── Form Bindings ── */
  bindForms() {
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');
    const forgotForm = document.getElementById('forgotForm');

    if (loginForm) loginForm.addEventListener('submit', (e) => this.handleLogin(e));
    if (signupForm) signupForm.addEventListener('submit', (e) => this.handleSignup(e));
    if (forgotForm) forgotForm.addEventListener('submit', (e) => this.handleForgotPassword(e));

    // Real-time confirm password check
    const confirmField = document.getElementById('signupConfirmPassword');
    if (confirmField) {
      confirmField.addEventListener('input', function () {
        const password = document.getElementById('signupPassword').value;
        const error = document.getElementById('confirmError');
        if (this.value && this.value !== password) {
          this.classList.add('error');
          this.classList.remove('success');
          if (error) { error.textContent = 'Passwords do not match'; error.classList.add('visible'); }
        } else if (this.value && this.value === password) {
          this.classList.remove('error');
          this.classList.add('success');
          if (error) { error.classList.remove('visible'); }
        } else {
          this.classList.remove('error', 'success');
          if (error) { error.classList.remove('visible'); }
        }
      });
    }

    // Real-time email validation
    const emailFields = document.querySelectorAll('input[type="email"]');
    emailFields.forEach(field => {
      field.addEventListener('blur', function () {
        if (this.value && !Utils.isValidEmail(this.value)) {
          this.classList.add('error');
        } else if (this.value) {
          this.classList.remove('error');
          this.classList.add('success');
        }
      });
      field.addEventListener('input', function () {
        this.classList.remove('error', 'success');
      });
    });
  },

  /* ── Seed Demo Users (ensure they exist) ── */
  ensureDemoUsers() {
    let users = Storage.get('users', []);
    const demoUsers = [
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
    ];

    let updated = false;
    demoUsers.forEach(demo => {
      const exists = users.some(u => u.email === demo.email);
      if (!exists) {
        users.push(demo);
        updated = true;
      }
    });

    if (updated) {
      Storage.set('users', users);
    }
  },

  /* ── Handle Login ── */
  handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe');
    const submitBtn = document.getElementById('loginSubmit');

    // Validate
    if (!email) {
      Toast.error('Please enter your email address');
      document.getElementById('loginEmail').focus();
      return;
    }

    if (!Utils.isValidEmail(email)) {
      Toast.error('Please enter a valid email address');
      document.getElementById('loginEmail').classList.add('error');
      document.getElementById('loginEmail').focus();
      return;
    }

    if (!password) {
      Toast.error('Please enter your password');
      document.getElementById('loginPassword').focus();
      return;
    }

    // Show loading
    this.setLoading(submitBtn, true);

    // Ensure demo users exist
    this.ensureDemoUsers();

    // Simulate network delay
    setTimeout(() => {
      const users = Storage.get('users', []);
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

      if (user) {
        // Handle Remember Me
        if (rememberMe && rememberMe.checked) {
          Storage.set('rememberedEmail', email);
        } else {
          Storage.remove('rememberedEmail');
        }

        // Set current user (don't store password in session)
        const sessionUser = {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          joinDate: user.joinDate
        };
        Storage.set('currentUser', sessionUser);

        Toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);

        setTimeout(() => {
          window.location.href = 'index.html';
        }, 800);
      } else {
        this.setLoading(submitBtn, false);
        Toast.error('Invalid email or password. Please try again.');
        document.getElementById('loginPassword').classList.add('error');
        document.getElementById('loginPassword').value = '';
        document.getElementById('loginPassword').focus();
      }
    }, 1200);
  },

  /* ── Handle Signup ── */
  handleSignup(e) {
    e.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('signupConfirmPassword').value;
    const role = document.getElementById('signupRole').value;
    const terms = document.getElementById('termsCheck');
    const submitBtn = document.getElementById('signupSubmit');

    // Validate name
    if (!name) {
      Toast.error('Please enter your full name');
      document.getElementById('signupName').focus();
      return;
    }

    if (name.length < 2) {
      Toast.error('Name must be at least 2 characters');
      document.getElementById('signupName').focus();
      return;
    }

    // Validate email
    if (!email) {
      Toast.error('Please enter your email address');
      document.getElementById('signupEmail').focus();
      return;
    }

    if (!Utils.isValidEmail(email)) {
      Toast.error('Please enter a valid email address');
      document.getElementById('signupEmail').classList.add('error');
      document.getElementById('signupEmail').focus();
      return;
    }

    // Validate password
    if (!password) {
      Toast.error('Please enter a password');
      document.getElementById('signupPassword').focus();
      return;
    }

    const passwordCheck = Utils.validatePassword(password);
    if (!passwordCheck.valid) {
      Toast.error(passwordCheck.message);
      document.getElementById('signupPassword').focus();
      return;
    }

    if (passwordCheck.strength < 3) {
      Toast.warning('Please choose a stronger password (use uppercase, numbers, and symbols)');
      document.getElementById('signupPassword').focus();
      return;
    }

    // Validate confirm password
    if (password !== confirmPassword) {
      Toast.error('Passwords do not match');
      document.getElementById('signupConfirmPassword').classList.add('error');
      document.getElementById('signupConfirmPassword').focus();
      return;
    }

    // Validate role
    if (!role) {
      Toast.error('Please select your role');
      document.getElementById('signupRole').focus();
      return;
    }

    // Validate terms
    if (!terms || !terms.checked) {
      Toast.error('Please accept the Terms of Service');
      return;
    }

    // Show loading
    this.setLoading(submitBtn, true);

    // Ensure demo users exist
    this.ensureDemoUsers();

    // Simulate network delay
    setTimeout(() => {
      const users = Storage.get('users', []);

      // Check for existing email
      const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        this.setLoading(submitBtn, false);
        Toast.error('An account with this email already exists');
        document.getElementById('signupEmail').classList.add('error');
        document.getElementById('signupEmail').focus();
        return;
      }

      // Create new user
      const newUser = {
        id: 'user_' + Utils.generateId(),
        name: name,
        email: email,
        password: password,
        role: role,
        joinDate: Utils.today()
      };

      users.push(newUser);
      Storage.set('users', users);

      Toast.success('Account created successfully! Please log in.');

      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1200);
    }, 1500);
  },

  /* ── Handle Forgot Password ── */
  handleForgotPassword(e) {
    e.preventDefault();

    const email = document.getElementById('forgotEmail').value.trim();
    const submitBtn = document.getElementById('forgotSubmit');

    // Validate
    if (!email) {
      Toast.error('Please enter your email address');
      document.getElementById('forgotEmail').focus();
      return;
    }

    if (!Utils.isValidEmail(email)) {
      Toast.error('Please enter a valid email address');
      document.getElementById('forgotEmail').classList.add('error');
      document.getElementById('forgotEmail').focus();
      return;
    }

    // Show loading
    this.setLoading(submitBtn, true);

    // Simulate sending reset email
    setTimeout(() => {
      this.setLoading(submitBtn, false);

      // Show success state
      const formContent = document.getElementById('forgotFormContent');
      const successContent = document.getElementById('forgotSuccess');

      if (formContent && successContent) {
        formContent.style.display = 'none';
        successContent.style.display = 'block';
        document.getElementById('resetEmailDisplay').textContent = email;
      }

      Toast.success('Password reset link sent! Check your inbox.');
    }, 2000);
  },

  /* ── Loading State Helper ── */
  setLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
      btn.classList.add('loading');
      btn.disabled = true;
    } else {
      btn.classList.remove('loading');
      btn.disabled = false;
    }
  }
};

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Seed demo data before auth init
  if (typeof Storage !== 'undefined' && Storage.set) {
    Auth.ensureDemoUsers();
  }
  Auth.init();
});
