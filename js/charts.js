// ===== CHARTS MODULE =====
// Handles all Chart.js visualizations

const Charts = {
    // Chart instances
    glucoseTrendChart: null,
    timeInRangeChart: null,

    // Initialize all charts
    init() {
        this.createGlucoseTrendChart();
        this.createTimeInRangeChart();
    },

    // Create 24-hour glucose trend line chart
    createGlucoseTrendChart() {
        const ctx = document.getElementById('glucoseTrendChart');
        if (!ctx) return;

        const profile = Storage.getProfile();

        this.glucoseTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Glucose (mg/dL)',
                    data: [],
                    borderColor: '#3B82F6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#3B82F6',
                    pointBorderColor: '#FFFFFF',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#1E293B',
                        titleFont: { size: 14, weight: 'bold' },
                        bodyFont: { size: 13 },
                        padding: 12,
                        borderColor: '#3B82F6',
                        borderWidth: 1,
                        callbacks: {
                            label: function (context) {
                                return `${context.parsed.y} mg/dL`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        min: 40,
                        max: 300,
                        grid: {
                            color: '#E2E8F0'
                        },
                        ticks: {
                            callback: function (value) {
                                return value + ' mg/dL';
                            },
                            font: {
                                size: 11
                            },
                            color: '#64748B'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 11
                            },
                            color: '#64748B',
                            maxRotation: 45,
                            minRotation: 45
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    },

    // Create time in range donut chart
    createTimeInRangeChart() {
        const ctx = document.getElementById('timeInRangeChart');
        if (!ctx) return;

        this.timeInRangeChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['High', 'Target', 'Low'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: [
                        '#EF4444',  // High - Red
                        '#3B82F6',  // Target - Blue
                        '#F59E0B'   // Low - Amber
                    ],
                    borderWidth: 0,
                    cutout: '70%'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#1E293B',
                        titleFont: { size: 14, weight: 'bold' },
                        bodyFont: { size: 13 },
                        padding: 12,
                        callbacks: {
                            label: function (context) {
                                return `${context.label}: ${context.parsed}%`;
                            }
                        }
                    }
                }
            }
        });
    },

    // Update glucose trend chart with data
    updateGlucoseTrendChart(readings) {
        if (!this.glucoseTrendChart) return;

        const chartData = GlucoseTracker.prepareChartData(readings, 24);

        this.glucoseTrendChart.data.labels = chartData.labels;
        this.glucoseTrendChart.data.datasets[0].data = chartData.values;

        // Add target range background
        const profile = Storage.getProfile();
        this.glucoseTrendChart.options.plugins.annotation = {
            annotations: {
                targetRange: {
                    type: 'box',
                    yMin: profile.targetMin,
                    yMax: profile.targetMax,
                    backgroundColor: 'rgba(16, 185, 129, 0.05)',
                    borderColor: 'rgba(16, 185, 129, 0.3)',
                    borderWidth: 1
                }
            }
        };

        this.glucoseTrendChart.update();
    },

    // Update time in range chart with data
    updateTimeInRangeChart(timeInRange) {
        if (!this.timeInRangeChart) return;

        this.timeInRangeChart.data.datasets[0].data = [
            timeInRange.high,
            timeInRange.target,
            timeInRange.low
        ];

        this.timeInRangeChart.update();

        // Update center text
        document.getElementById('tirCenterValue').textContent = timeInRange.target + '%';

        // Update legend values
        document.getElementById('tirHigh').textContent = timeInRange.high + '%';
        document.getElementById('tirTarget').textContent = timeInRange.target + '%';
        document.getElementById('tirLow').textContent = timeInRange.low + '%';
    },

    // Destroy chart instances
    destroy() {
        if (this.glucoseTrendChart) {
            this.glucoseTrendChart.destroy();
            this.glucoseTrendChart = null;
        }
        if (this.timeInRangeChart) {
            this.timeInRangeChart.destroy();
            this.timeInRangeChart = null;
        }
    }
};

// Make available globally
window.Charts = Charts;
