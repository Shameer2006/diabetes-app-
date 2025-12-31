// ===== LOCAL STORAGE MODULE =====
// Handles all data persistence in browser storage

const Storage = {
    // Keys
    keys: {
        API_KEY: 'gemini_api_key',
        PROFILE: 'user_profile',
        GLUCOSE_READINGS: 'glucose_readings',
        MEALS: 'meal_logs',
        ACTIVITIES: 'activity_logs',
        SETTINGS: 'app_settings'
    },

    // Get item from localStorage
    get(key) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (error) {
            console.error('Error reading from storage:', error);
            return null;
        }
    },

    // Set item in localStorage
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (error) {
            console.error('Error writing to storage:', error);
            return false;
        }
    },

    // Remove item from localStorage
    remove(key) {
        try {
            localStorage.removeItem(key);
            return true;
        } catch (error) {
            console.error('Error removing from storage:', error);
            return false;
        }
    },

    // Clear all app data
    clearAll() {
        try {
            Object.values(this.keys).forEach(key => {
                localStorage.removeItem(key);
            });
            return true;
        } catch (error) {
            console.error('Error clearing storage:', error);
            return false;
        }
    },

    // Profile methods
    getProfile() {
        return this.get(this.keys.PROFILE) || {
            name: 'User',
            diabetesType: 'Type 2',
            targetMin: 70,
            targetMax: 180,
            targetA1C: 7.0
        };
    },

    setProfile(profile) {
        return this.set(this.keys.PROFILE, profile);
    },

    // Glucose readings methods
    getGlucoseReadings() {
        return this.get(this.keys.GLUCOSE_READINGS) || [];
    },

    addGlucoseReading(reading) {
        const readings = this.getGlucoseReadings();
        readings.push({
            ...reading,
            id: Date.now(),
            timestamp: reading.timestamp || new Date().toISOString()
        });
        return this.set(this.keys.GLUCOSE_READINGS, readings);
    },

    deleteGlucoseReading(id) {
        const readings = this.getGlucoseReadings();
        const filtered = readings.filter(r => r.id !== id);
        return this.set(this.keys.GLUCOSE_READINGS, filtered);
    },

    // Meal logs methods
    getMeals() {
        return this.get(this.keys.MEALS) || [];
    },

    addMeal(meal) {
        const meals = this.getMeals();
        meals.push({
            ...meal,
            id: Date.now(),
            timestamp: meal.timestamp || new Date().toISOString()
        });
        return this.set(this.keys.MEALS, meals);
    },

    // Activity logs methods
    getActivities() {
        return this.get(this.keys.ACTIVITIES) || [];
    },

    addActivity(activity) {
        const activities = this.getActivities();
        activities.push({
            ...activity,
            id: Date.now(),
            timestamp: activity.timestamp || new Date().toISOString()
        });
        return this.set(this.keys.ACTIVITIES, activities);
    },

    // API Key methods
    getApiKey() {
        return this.get(this.keys.API_KEY);
    },

    setApiKey(key) {
        return this.set(this.keys.API_KEY, key);
    },

    // Export all data
    exportAllData() {
        return {
            profile: this.getProfile(),
            glucoseReadings: this.getGlucoseReadings(),
            meals: this.getMeals(),
            activities: this.getActivities(),
            exportedAt: new Date().toISOString()
        };
    },

    // Import data
    importData(data) {
        try {
            if (data.profile) this.setProfile(data.profile);
            if (data.glucoseReadings) this.set(this.keys.GLUCOSE_READINGS, data.glucoseReadings);
            if (data.meals) this.set(this.keys.MEALS, data.meals);
            if (data.activities) this.set(this.keys.ACTIVITIES, data.activities);
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
};

// Make available globally
window.Storage = Storage;
