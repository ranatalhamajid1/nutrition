/* ============================================
   NutriVerse — Chart.js Helpers
   ============================================ */

const Charts = {
  /** Store chart instances for cleanup */
  instances: {},

  /**
   * Get theme-aware colors
   */
  getColors() {
    const style = getComputedStyle(document.documentElement);
    const primary = style.getPropertyValue('--primary').trim() || '#7ab730';
    const border = style.getPropertyValue('--border').trim() || '#e0e6ed';
    const text = style.getPropertyValue('--text').trim() || '#333333';
    const textMuted = style.getPropertyValue('--text-muted').trim() || '#999999';
    const grid = style.getPropertyValue('--border-light').trim() || '#f1f4f8';
    const surface = style.getPropertyValue('--surface').trim() || '#ffffff';
    const info = style.getPropertyValue('--accent-teal').trim() || '#4db6ac';

    return {
      primary,
      primaryLight: style.getPropertyValue('--primary-light').trim() || '#dcedc8',
      text,
      textMuted,
      grid,
      surface,
      border,
      info,
      // Chart palette
      palette: [
        primary, info, '#f59e0b', '#ef4444',
        '#8b5cf6', '#14b8a6', '#ec4899', '#f97316'
      ]
    };
  },

  /**
   * Default chart options
   */
  defaultOptions(title = '') {
    const colors = this.getColors();
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: !!title,
          text: title,
          color: colors.text,
          font: { family: "'Inter', sans-serif", size: 14, weight: '600' },
          padding: { bottom: 16 }
        },
        legend: {
          labels: {
            color: colors.text,
            font: { family: "'Inter', sans-serif", size: 12 },
            padding: 16,
            usePointStyle: true,
            pointStyleWidth: 10
          }
        },
        tooltip: {
          backgroundColor: colors.surface,
          titleColor: colors.text,
          bodyColor: colors.textMuted,
          borderColor: colors.grid,
          borderWidth: 1,
          cornerRadius: 8,
          padding: 12,
          titleFont: { family: "'Inter', sans-serif", weight: '600' },
          bodyFont: { family: "'Inter', sans-serif" },
          displayColors: true,
          boxPadding: 4
        }
      },
      scales: {
        x: {
          grid: { color: colors.grid, drawBorder: false },
          ticks: {
            color: colors.textMuted,
            font: { family: "'Inter', sans-serif", size: 11 }
          }
        },
        y: {
          grid: { color: colors.grid, drawBorder: false },
          ticks: {
            color: colors.textMuted,
            font: { family: "'Inter', sans-serif", size: 11 }
          }
        }
      },
      animation: {
        duration: 1000,
        easing: 'easeOutQuart'
      }
    };
  },

  /**
   * Create or update a doughnut/pie chart
   */
  createPieChart(canvasId, labels, data, options = {}) {
    this.destroy(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const colors = this.getColors();
    const ctx = canvas.getContext('2d');

    const chart = new Chart(ctx, {
      type: options.type || 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: options.colors || colors.palette.slice(0, data.length),
          borderWidth: 2,
          borderColor: colors.surface,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: options.cutout || '65%',
        plugins: {
          legend: {
            display: options.showLegend !== false,
            position: options.legendPosition || 'bottom',
            labels: {
              color: colors.text,
              font: { family: "'Inter', sans-serif", size: 12 },
              padding: 16,
              usePointStyle: true
            }
          },
          tooltip: {
            backgroundColor: colors.surface,
            titleColor: colors.text,
            bodyColor: colors.textMuted,
            borderColor: colors.grid,
            borderWidth: 1,
            cornerRadius: 8,
            padding: 12,
            callbacks: {
              label: function(context) {
                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                const pct = total > 0 ? ((context.raw / total) * 100).toFixed(1) : 0;
                return `${context.label}: ${context.raw} (${pct}%)`;
              }
            }
          }
        },
        animation: { animateRotate: true, animateScale: true, duration: 1000 }
      }
    });

    this.instances[canvasId] = chart;
    return chart;
  },

  /**
   * Create or update a bar chart
   */
  createBarChart(canvasId, labels, datasets, options = {}) {
    this.destroy(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const colors = this.getColors();
    const ctx = canvas.getContext('2d');

    const chartDatasets = datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      backgroundColor: ds.color || colors.palette[i],
      borderRadius: 6,
      borderSkipped: false,
      barPercentage: 0.7,
      categoryPercentage: 0.8,
      ...ds
    }));

    const opts = this.defaultOptions(options.title);
    if (options.stacked) {
      opts.scales.x.stacked = true;
      opts.scales.y.stacked = true;
    }
    if (options.horizontal) {
      opts.indexAxis = 'y';
    }
    if (options.hideScales) {
      opts.scales = {};
    }

    const chart = new Chart(ctx, {
      type: 'bar',
      data: { labels, datasets: chartDatasets },
      options: { ...opts, ...options.chartOptions }
    });

    this.instances[canvasId] = chart;
    return chart;
  },

  /**
   * Create or update a line chart
   */
  createLineChart(canvasId, labels, datasets, options = {}) {
    this.destroy(canvasId);
    const canvas = document.getElementById(canvasId);
    if (!canvas) return null;

    const colors = this.getColors();
    const ctx = canvas.getContext('2d');

    const chartDatasets = datasets.map((ds, i) => ({
      label: ds.label,
      data: ds.data,
      borderColor: ds.color || colors.palette[i],
      backgroundColor: (ds.color || colors.palette[i]) + '20',
      borderWidth: 2.5,
      pointRadius: 4,
      pointHoverRadius: 7,
      pointBackgroundColor: ds.color || colors.palette[i],
      pointBorderColor: colors.surface,
      pointBorderWidth: 2,
      fill: ds.fill !== undefined ? ds.fill : true,
      tension: 0.4,
      ...ds
    }));

    const chart = new Chart(ctx, {
      type: 'line',
      data: { labels, datasets: chartDatasets },
      options: this.defaultOptions(options.title)
    });

    this.instances[canvasId] = chart;
    return chart;
  },

  /**
   * Destroy a chart instance
   */
  destroy(canvasId) {
    if (this.instances[canvasId]) {
      this.instances[canvasId].destroy();
      delete this.instances[canvasId];
    }
  },

  /**
   * Destroy all chart instances
   */
  destroyAll() {
    Object.keys(this.instances).forEach(id => this.destroy(id));
  },

  /**
   * Refresh all charts (e.g., on theme change)
   */
  refreshAll() {
    Object.values(this.instances).forEach(chart => {
      if (chart && chart.update) chart.update();
    });
  }
};
