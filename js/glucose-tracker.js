// ===== GLUCOSE TRACKER MODULE =====
// Handles glucose calculations and statistics

const GlucoseTracker = {
    // Calculate average glucose
    calculateAverage(readings) {
        if (!readings || readings.length === 0) return 0;
        // Ensure values are numbers to avoid string concatenation bugs
        const sum = readings.reduce((acc, r) => acc + Number(r.value), 0);
        return Math.round(sum / readings.length);
    },

    // Calculate estimated A1C from average glucose
    // Formula: A1C = (Average Glucose + 46.7) / 28.7
    calculateEstimatedA1C(avgGlucose) {
        if (!avgGlucose) return 0;
        return ((avgGlucose + 46.7) / 28.7).toFixed(1);
    },

    // Get readings from last N hours
    getReadingsLastHours(readings, hours = 24) {
        const cutoffTime = new Date();
        cutoffTime.setHours(cutoffTime.getHours() - hours);

        return readings.filter(r => {
            const readingTime = new Date(r.timestamp);
            return readingTime >= cutoffTime;
        });
    },

    // Get readings from last N days
    getReadingsLastDays(readings, days = 7) {
        const cutoffTime = new Date();
        cutoffTime.setDate(cutoffTime.getDate() - days);

        return readings.filter(r => {
            const readingTime = new Date(r.timestamp);
            return readingTime >= cutoffTime;
        });
    },

    // Calculate time in range statistics
    calculateTimeInRange(readings, targetMin = 70, targetMax = 180) {
        if (!readings || readings.length === 0) {
            return { low: 0, target: 0, high: 0 };
        }

        const low = readings.filter(r => r.value < targetMin).length;
        const high = readings.filter(r => r.value > targetMax).length;
        const target = readings.filter(r => r.value >= targetMin && r.value <= targetMax).length;

        const total = readings.length;

        return {
            low: Math.round((low / total) * 100),
            target: Math.round((target / total) * 100),
            high: Math.round((high / total) * 100)
        };
    },

    // Determine glucose status
    getGlucoseStatus(value, targetMin = 70, targetMax = 180) {
        if (value < targetMin) return { status: 'low', class: 'low', label: 'Low' };
        if (value > targetMax) return { status: 'high', class: 'high', label: 'High' };
        return { status: 'in-range', class: 'in-range', label: 'In Range' };
    },

    // Get trend from last few readings
    getTrend(readings, count = 3) {
        if (!readings || readings.length < 2) {
            return { direction: 'stable', text: 'No trend data', icon: '→' };
        }

        const recent = readings.slice(-count);
        if (recent.length < 2) {
            return { direction: 'stable', text: 'Need more data', icon: '→' };
        }

        const first = recent[0].value;
        const last = recent[recent.length - 1].value;
        const change = last - first;

        if (Math.abs(change) < 10) {
            return { direction: 'stable', text: 'Stable', icon: '→' };
        } else if (change > 0) {
            return { direction: 'up', text: `Rising (+${change} mg/dL)`, icon: '↗' };
        } else {
            return { direction: 'down', text: `Falling (${change} mg/dL)`, icon: '↘' };
        }
    },

    // Format timestamp for display
    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins} min ago`;
        if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
        });
    },

    // Format date and time separately
    formatDateTime(timestamp) {
        const date = new Date(timestamp);
        return {
            date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
            time: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
        };
    },

    // Get current time greeting
    getGreeting() {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    },

    // Prepare chart data for 24-hour trend or recent readings
    prepareChartData(readings, hours = 24) {
        let recentReadings = this.getReadingsLastHours(readings, hours);

        // If no readings in last 24h, use last 20 readings as fallback
        if (recentReadings.length === 0 && readings.length > 0) {
            recentReadings = readings.slice(-20);
        }

        // Sort by timestamp
        const sorted = [...recentReadings].sort((a, b) =>
            new Date(a.timestamp) - new Date(b.timestamp)
        );

        return {
            labels: sorted.map(r => {
                const date = new Date(r.timestamp);
                // Shows date if reading is older than 24h, otherwise just time
                const isOld = (new Date() - date) > (24 * 60 * 60 * 1000);
                if (isOld) {
                    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }
                return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
            }),
            values: sorted.map(r => Number(r.value)), // Ensure numeric
            contexts: sorted.map(r => r.context || 'Random')
        };
    },

    // Get dashboard statistics
    getDashboardStats(readings, profile) {
        const last24h = this.getReadingsLastHours(readings, 24);
        const last7days = this.getReadingsLastDays(readings, 7);

        const current = readings.length > 0 ? readings[readings.length - 1] : null;

        // Prefer 7-day average, fallback to all readings average if not enough recent data
        const avgReadings = last7days.length > 0 ? last7days : readings;
        const avgGlucose = this.calculateAverage(avgReadings);

        const estimatedA1C = this.calculateEstimatedA1C(this.calculateAverage(readings));
        const timeInRange = this.calculateTimeInRange(last7days, profile.targetMin, profile.targetMax);
        const trend = this.getTrend(readings, 3);

        return {
            current: current ? {
                value: current.value,
                timestamp: current.timestamp,
                status: this.getGlucoseStatus(current.value, profile.targetMin, profile.targetMax),
                trend
            } : null,
            avgGlucose,
            estimatedA1C,
            timeInRange,
            totalReadings: readings.length,
            windowLabel: last7days.length > 0 ? '(7 Days)' : '(All Time)'
        };
    }
};

// Make available globally
window.GlucoseTracker = GlucoseTracker;
