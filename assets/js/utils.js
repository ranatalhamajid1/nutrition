/* ============================================
   NutriVerse — Utility Functions
   ============================================ */

const Utils = {
  /* ── Number Formatting ── */

  /**
   * Round a number to specified decimal places
   */
  round(num, decimals = 1) {
    if (isNaN(num) || num === null || num === undefined) return 0;
    return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
  },

  /**
   * Format number with commas
   */
  formatNumber(num) {
    if (isNaN(num) || num === null) return '0';
    return Number(num).toLocaleString('en-US');
  },

  /**
   * Safe parse float — returns 0 instead of NaN
   */
  safeFloat(val, fallback = 0) {
    const parsed = parseFloat(val);
    return isNaN(parsed) ? fallback : parsed;
  },

  /**
   * Safe parse int — returns 0 instead of NaN
   */
  safeInt(val, fallback = 0) {
    const parsed = parseInt(val, 10);
    return isNaN(parsed) ? fallback : parsed;
  },

  /**
   * Clamp a number between min and max
   */
  clamp(num, min, max) {
    return Math.min(Math.max(num, min), max);
  },

  /* ── Validation ── */

  /**
   * Validate email format
   */
  isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },

  /**
   * Validate password strength
   * Returns { valid, strength, message }
   */
  validatePassword(password) {
    if (!password) return { valid: false, strength: 0, message: 'Password is required' };
    if (password.length < 6) return { valid: false, strength: 1, message: 'At least 6 characters required' };

    let strength = 1;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    const messages = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
    return {
      valid: strength >= 2,
      strength,
      message: messages[strength] || 'Very Strong'
    };
  },

  /**
   * Check if value is non-empty
   */
  isNotEmpty(val) {
    return val !== null && val !== undefined && String(val).trim() !== '';
  },

  /**
   * Check if value is a positive number
   */
  isPositiveNumber(val) {
    const num = parseFloat(val);
    return !isNaN(num) && num > 0;
  },

  /**
   * Validate required fields in a form
   * @param {Object} fields - { fieldName: value }
   * @returns {{ valid: boolean, errors: string[] }}
   */
  validateRequired(fields) {
    const errors = [];
    Object.entries(fields).forEach(([name, value]) => {
      if (!this.isNotEmpty(value)) {
        errors.push(`${name} is required`);
      }
    });
    return { valid: errors.length === 0, errors };
  },

  /* ── String Helpers ── */

  /**
   * Capitalize first letter
   */
  capitalize(str) {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  /**
   * Generate a simple unique ID
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  },

  /**
   * Slugify a string
   */
  slugify(str) {
    return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  },

  /**
   * Truncate text with ellipsis
   */
  truncate(str, maxLength = 50) {
    if (!str || str.length <= maxLength) return str;
    return str.substring(0, maxLength) + '...';
  },

  /* ── Date Helpers ── */

  /**
   * Format date to locale string
   */
  formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  },

  /**
   * Format date to relative time (e.g., "2 hours ago")
   */
  timeAgo(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return this.formatDate(dateStr);
  },

  /**
   * Get today as YYYY-MM-DD
   */
  today() {
    return new Date().toISOString().split('T')[0];
  },

  /**
   * Get current time as HH:MM
   */
  currentTime() {
    return new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  },

  /* ── DOM Helpers ── */

  /**
   * Shorthand for querySelector
   */
  $(selector, parent = document) {
    return parent.querySelector(selector);
  },

  /**
   * Shorthand for querySelectorAll
   */
  $$(selector, parent = document) {
    return [...parent.querySelectorAll(selector)];
  },

  /**
   * Create element with attributes and children
   */
  createElement(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([key, val]) => {
      if (key === 'className') el.className = val;
      else if (key === 'innerHTML') el.innerHTML = val;
      else if (key === 'textContent') el.textContent = val;
      else if (key.startsWith('on')) el.addEventListener(key.slice(2).toLowerCase(), val);
      else el.setAttribute(key, val);
    });
    children.forEach(child => {
      if (typeof child === 'string') el.appendChild(document.createTextNode(child));
      else if (child) el.appendChild(child);
    });
    return el;
  },

  /**
   * Animate a number counting up
   */
  animateCounter(element, target, duration = 1000, prefix = '', suffix = '') {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current = Math.round(start + (target - start) * eased);
      element.textContent = prefix + current.toLocaleString() + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  },

  /**
   * Animate a value with decimal precision
   */
  animateValue(element, target, duration = 1000, decimals = 1, prefix = '', suffix = '') {
    const start = 0;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (target - start) * eased;
      element.textContent = prefix + current.toFixed(decimals) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
  },

  /* ── Debounce ── */

  /**
   * Debounce a function
   */
  debounce(fn, delay = 300) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  },

  /* ── Conversion Helpers ── */

  /**
   * Convert feet/inches to cm
   */
  feetInchesToCm(feet, inches) {
    return (this.safeFloat(feet) * 12 + this.safeFloat(inches)) * 2.54;
  },

  /**
   * Convert cm to feet/inches
   */
  cmToFeetInches(cm) {
    const totalInches = cm / 2.54;
    const feet = Math.floor(totalInches / 12);
    const inches = Math.round(totalInches % 12);
    return { feet, inches };
  },

  /**
   * Convert kg to lbs
   */
  kgToLbs(kg) {
    return kg * 2.20462;
  },

  /**
   * Convert lbs to kg
   */
  lbsToKg(lbs) {
    return lbs / 2.20462;
  },

  /**
   * Convert height in feet/inches to meters
   */
  feetInchesToMeters(feet, inches) {
    return this.feetInchesToCm(feet, inches) / 100;
  }
};
