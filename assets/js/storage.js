/* ============================================
   NutriVerse — LocalStorage Manager
   ============================================ */

const Storage = {
  PREFIX: 'nutriverse_',

  /**
   * Set a value in localStorage
   * @param {string} key 
   * @param {*} value 
   */
  set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(this.PREFIX + key, serialized);
      return true;
    } catch (e) {
      console.error('Storage.set error:', e);
      return false;
    }
  },

  /**
   * Get a value from localStorage
   * @param {string} key 
   * @param {*} defaultValue 
   * @returns {*}
   */
  get(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(this.PREFIX + key);
      if (item === null) return defaultValue;
      return JSON.parse(item);
    } catch (e) {
      console.error('Storage.get error:', e);
      return defaultValue;
    }
  },

  /**
   * Remove a key from localStorage
   * @param {string} key 
   */
  remove(key) {
    localStorage.removeItem(this.PREFIX + key);
  },

  /**
   * Check if a key exists
   * @param {string} key 
   * @returns {boolean}
   */
  has(key) {
    return localStorage.getItem(this.PREFIX + key) !== null;
  },

  /**
   * Get all keys with our prefix
   * @returns {string[]}
   */
  keys() {
    const allKeys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith(this.PREFIX)) {
        allKeys.push(key.replace(this.PREFIX, ''));
      }
    }
    return allKeys;
  },

  /**
   * Clear all NutriVerse data
   */
  clearAll() {
    this.keys().forEach(key => this.remove(key));
  },

  /* ── Array Helpers ── */

  /**
   * Push an item to a stored array
   * @param {string} key 
   * @param {*} item 
   */
  push(key, item) {
    const arr = this.get(key, []);
    arr.push(item);
    this.set(key, arr);
    return arr;
  },

  /**
   * Update an item in a stored array by index
   * @param {string} key 
   * @param {number} index 
   * @param {*} item 
   */
  updateAt(key, index, item) {
    const arr = this.get(key, []);
    if (index >= 0 && index < arr.length) {
      arr[index] = { ...arr[index], ...item };
      this.set(key, arr);
    }
    return arr;
  },

  /**
   * Remove an item from a stored array by index
   * @param {string} key 
   * @param {number} index 
   */
  removeAt(key, index) {
    const arr = this.get(key, []);
    arr.splice(index, 1);
    this.set(key, arr);
    return arr;
  },

  /**
   * Find an item in a stored array
   * @param {string} key 
   * @param {Function} predicate 
   * @returns {*}
   */
  find(key, predicate) {
    const arr = this.get(key, []);
    return arr.find(predicate);
  },

  /**
   * Update an item in a stored array by predicate
   * @param {string} key 
   * @param {Function} predicate 
   * @param {*} updates 
   */
  updateWhere(key, predicate, updates) {
    const arr = this.get(key, []);
    const index = arr.findIndex(predicate);
    if (index !== -1) {
      arr[index] = { ...arr[index], ...updates };
      this.set(key, arr);
    }
    return arr;
  },

  /* ── Date-keyed Helpers ── */

  /**
   * Get today's date as YYYY-MM-DD string
   * @returns {string}
   */
  today() {
    return new Date().toISOString().split('T')[0];
  },

  /**
   * Set a value keyed by today's date
   * @param {string} baseKey 
   * @param {*} value 
   */
  setToday(baseKey, value) {
    this.set(`${baseKey}_${this.today()}`, value);
  },

  /**
   * Get a value keyed by today's date
   * @param {string} baseKey 
   * @param {*} defaultValue 
   */
  getToday(baseKey, defaultValue = null) {
    return this.get(`${baseKey}_${this.today()}`, defaultValue);
  },

  /**
   * Get values for the last N days
   * @param {string} baseKey 
   * @param {number} days 
   * @returns {Array<{date: string, value: *}>}
   */
  getLastNDays(baseKey, days) {
    const results = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const value = this.get(`${baseKey}_${dateStr}`, null);
      results.push({ date: dateStr, value });
    }
    return results;
  }
};
