/* ============================================
   NutriVerse Pro — Security & Utility Functions
   ============================================ */

const Utils = {
  /**
   * Escape HTML to prevent Cross-Site Scripting (XSS)
   * @param {string} str
   * @returns {string}
   */
  escapeHTML(str) {
    if (!str || typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  },

  /**
   * Validate email format
   * @param {string} email
   * @returns {boolean}
   */
  isValidEmail(email) {
    if (!email) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email.toLowerCase());
  },

  /**
   * Evaluate password complexity without logging sensitive credentials
   * @param {string} password
   * @returns {{ strength: number, message: string }}
   */
  validatePassword(password) {
    if (!password) return { strength: 0, message: '' };

    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    let message = 'Weak password';
    if (score === 2) message = 'Fair password';
    if (score === 3) message = 'Good password';
    if (score === 4) message = 'Strong healthcare-grade password';

    return { strength: score, message };
  },

  /**
   * Format numbers to fixed decimals
   */
  round(val, decimals = 1) {
    if (isNaN(val)) return 0;
    const factor = Math.pow(10, decimals);
    return Math.round(val * factor) / factor;
  },

  /**
   * Animate metric numbers smoothly
   */
  animateValue(obj, end, duration = 800, decimals = 0) {
    if (!obj) return;
    let startTimestamp = null;
    const start = 0;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const current = start + progress * (end - start);
      obj.textContent = current.toFixed(decimals);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }
};
