// ===== MAIN APP CONTROLLER =====
// Handles UI state, event listeners, and data flow

const App = {
    // State
    currentUser: null,
    activePage: 'dashboard',
    activeTab: 'upload',

    // Initialize App
    init() {
        console.log('Initializing Smart Diabetes Management App...');

        // Load user data
        this.loadUserData();

        // Initialize Charts
        Charts.init();

        // Setup Event Listeners
        this.setupEventListeners();

        // Initial UI Update
        this.refreshUI();

        // Generate daily insight
        this.updateDailyInsight();

        // Remove loading overlay after 2 seconds
        setTimeout(() => {
            const overlay = document.getElementById('loadingOverlay');
            if (overlay) {
                overlay.classList.add('fade-out');
                setTimeout(() => overlay.remove(), 500);
            }
        }, 2000);
    },

    // Load user profile and data
    loadUserData() {
        this.currentUser = Storage.getProfile();

        // Update sidebar
        document.getElementById('sidebarUserName').textContent = this.currentUser.name;
        document.getElementById('sidebarUserStatus').textContent = this.currentUser.diabetesType;

        // Update greeting
        document.getElementById('greeting').textContent = `${GlucoseTracker.getGreeting()}, ${this.currentUser.name}!`;

        // Load settings inputs
        document.getElementById('profileName').value = this.currentUser.name;
        document.getElementById('diabetesType').value = this.currentUser.diabetesType;
        document.getElementById('targetMin').value = this.currentUser.targetMin;
        document.getElementById('targetMax').value = this.currentUser.targetMax;

        const apiKey = Storage.getApiKey();
        if (apiKey) {
            document.getElementById('apiKey').value = '********';
            const apiStatus = document.getElementById('apiStatus');
            apiStatus.textContent = '✅ Gemini AI Active (via Code/Settings)';
            apiStatus.className = 'api-status success';
        } else {
            const apiStatus = document.getElementById('apiStatus');
            apiStatus.textContent = '❌ API Key not configured';
            apiStatus.className = 'api-status error';
        }
    },

    // Setup Event Listeners
    setupEventListeners() {
        // Navigation clicks
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const page = item.getAttribute('data-page');
                this.switchPage(page);
            });
        });

        // Tab clicks in Reports
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', () => {
                const tabId = tab.getAttribute('data-tab');
                this.switchTab(tabId);
            });
        });

        // Log entry button
        document.getElementById('logEntryBtn').addEventListener('click', () => {
            this.showModal('logEntryModal');
        });

        // Close modals
        document.querySelectorAll('.btn-close, .modal-overlay').forEach(el => {
            el.addEventListener('click', () => this.hideModals());
        });

        // Log entry type selection
        document.querySelectorAll('.btn-option').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.getAttribute('data-type');
                this.switchLogForm(type);
            });
        });

        // Save log entry
        document.getElementById('saveEntry').addEventListener('click', () => this.handleSaveLogEntry());

        // Report upload handling
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('reportUpload');

        uploadArea.addEventListener('click', () => fileInput.click());

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleFileUpload(e.target.files[0]);
            }
        });

        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                this.handleFileUpload(e.dataTransfer.files[0]);
            }
        });

        // Remove uploaded image
        document.getElementById('removeImage').addEventListener('click', (e) => {
            e.stopPropagation();
            this.clearUpload();
        });

        // Analyze report
        document.getElementById('analyzeReportBtn').addEventListener('click', () => this.handleAnalyzeReport());

        // Settings actions
        document.getElementById('saveApiKey').addEventListener('click', () => this.handleSaveApiKey());
        document.getElementById('saveProfile').addEventListener('click', () => this.handleSaveProfile());
        document.getElementById('clearDataBtn').addEventListener('click', () => this.handleClearData());
        document.getElementById('exportDataBtn').addEventListener('click', () => this.handleExportData());

        // Export button in Dashboard
        const dashboardExportBtn = document.getElementById('exportReportBtn');
        if (dashboardExportBtn) {
            dashboardExportBtn.addEventListener('click', () => this.handleExportData());
        }

        // AI Chatbot
        document.getElementById('chatbotFab').addEventListener('click', () => this.showModal('chatbotModal'));
        document.getElementById('sendChat').addEventListener('click', () => this.handleChatSubmit());
        document.getElementById('chatInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleChatSubmit();
        });

        // Log filter buttons
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.renderLogs(btn.getAttribute('data-filter'));
            });
        });

        // Ask AI insight button
        document.getElementById('askAIBtn').addEventListener('click', () => {
            this.showModal('chatbotModal');
            document.getElementById('chatInput').value = "Tell me more about my recent glucose patterns.";
            this.handleChatSubmit();
        });
    },

    // Switch between pages
    switchPage(pageId) {
        this.activePage = pageId;

        // Update sidebar
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.getAttribute('data-page') === pageId);
        });

        // Update pages
        document.querySelectorAll('.page').forEach(page => {
            page.classList.toggle('active', page.id === `${pageId}-page`);
        });

        // Trigger page-specific logic
        if (pageId === 'dashboard') {
            this.refreshUI();
        } else if (pageId === 'logs') {
            this.renderLogs('all');
        } else if (pageId === 'reports') {
            this.updateSummaryTab();
        }
    },

    // Switch tabs in reports
    switchTab(tabId) {
        this.activeTab = tabId;
        document.querySelectorAll('.tab').forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-tab') === tabId);
        });
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.toggle('active', content.id === `${tabId}-tab`);
        });
    },

    // Switch between log forms
    switchLogForm(type) {
        document.querySelectorAll('.btn-option').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-type') === type);
        });
        document.querySelectorAll('.entry-form').forEach(form => {
            form.classList.toggle('hidden', form.id !== `${type}Form`);
        });
    },

    // Show modal
    showModal(modalId) {
        document.getElementById(modalId).classList.remove('hidden');
    },

    // Hide all modals
    hideModals() {
        document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
    },

    // Refresh Dashboard UI
    refreshUI() {
        const readings = Storage.getGlucoseReadings();
        const profile = Storage.getProfile();
        const stats = GlucoseTracker.getDashboardStats(readings, profile);

        // Update basic metrics
        const currentValEl = document.getElementById('currentGlucose');
        const currentBadgeEl = document.getElementById('currentGlucoseBadge');

        if (stats.current) {
            currentValEl.textContent = stats.current.value;
            currentBadgeEl.textContent = stats.current.status.label;
            currentBadgeEl.className = `metric-badge ${stats.current.status.class}`;
            document.getElementById('currentGlucoseTrend').innerHTML = `
                <span class="trend-icon ${stats.current.trend.direction}">${stats.current.trend.icon}</span>
                <span class="trend-text">${stats.current.trend.text}</span>
            `;
        } else {
            currentValEl.textContent = '--';
            currentBadgeEl.textContent = 'No Data';
            currentBadgeEl.className = 'metric-badge';
            document.getElementById('currentGlucoseTrend').textContent = 'No readings logged';
        }

        document.getElementById('avgGlucose').textContent = stats.avgGlucose || '--';
        document.getElementById('avgGlucoseTrend').textContent = `Average ${stats.windowLabel}`;

        document.getElementById('estimatedA1C').textContent = stats.estimatedA1C || '--';

        const a1cProgressEl = document.getElementById('a1cProgress');
        const a1cLabelEl = document.getElementById('a1cLabel');

        if (stats.estimatedA1C > 0) {
            const progress = Math.min((stats.estimatedA1C / 12) * 100, 100);
            a1cProgressEl.style.width = `${progress}%`;
            a1cProgressEl.className = `progress-fill ${stats.estimatedA1C < 7 ? 'good' : 'warning'}`;
            a1cLabelEl.textContent = stats.estimatedA1C < 7 ? 'Good Control' : 'Action Needed';
        }

        document.getElementById('totalReadings').textContent = stats.totalReadings;
        document.getElementById('readingsInfo').textContent = stats.totalReadings > 0
            ? `Tracking since ${new Date(readings[0].timestamp).toLocaleDateString()}`
            : 'Start logging your glucose';

        // Update charts
        Charts.updateGlucoseTrendChart(readings);
        Charts.updateTimeInRangeChart(stats.timeInRange);

        document.getElementById('chartTargetRange').textContent = `${profile.targetMin}-${profile.targetMax}`;
    },

    // Render logs list
    renderLogs(filter = 'all') {
        const listEl = document.getElementById('logsList');
        listEl.innerHTML = '';

        let entries = [];
        if (filter === 'all' || filter === 'glucose') {
            entries = [...entries, ...Storage.getGlucoseReadings().map(r => ({ ...r, entryType: 'glucose' }))];
        }
        if (filter === 'all' || filter === 'meal') {
            entries = [...entries, ...Storage.getMeals().map(m => ({ ...m, entryType: 'meal' }))];
        }
        if (filter === 'all' || filter === 'activity') {
            entries = [...entries, ...Storage.getActivities().map(a => ({ ...a, entryType: 'activity' }))];
        }

        // Sort by timestamp descending
        entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        if (entries.length === 0) {
            listEl.innerHTML = `
                <div class="empty-state">
                    <span class="empty-icon">📝</span>
                    <p>No entries found for this category.</p>
                </div>
            `;
            return;
        }

        entries.forEach(entry => {
            const dateInfo = GlucoseTracker.formatDateTime(entry.timestamp);
            const entryEl = document.createElement('div');
            entryEl.className = 'log-entry';

            let icon = '📊';
            let title = 'Glucose Reading';
            let detail = entry.context || '';
            let value = `${entry.value} mg/dL`;

            if (entry.entryType === 'meal') {
                icon = '🍽️';
                title = entry.name;
                detail = `${entry.carbs}g carbs`;
                value = 'Meal';
            } else if (entry.entryType === 'activity') {
                icon = '🏃';
                title = entry.type;
                detail = `${entry.duration} mins`;
                value = 'Activity';
            }

            entryEl.innerHTML = `
                <div class="log-icon">${icon}</div>
                <div class="log-details">
                    <div class="log-title">${title}</div>
                    <div class="log-meta">${dateInfo.date} at ${dateInfo.time} ${detail ? '• ' + detail : ''}</div>
                </div>
                <div class="log-value">${value}</div>
                <div class="log-actions">
                    <button class="btn-icon-only" onclick="App.deleteEntry('${entry.entryType}', ${entry.id})">🗑️</button>
                </div>
            `;
            listEl.appendChild(entryEl);
        });
    },

    // Delete a log entry (exposed globally via App.deleteEntry)
    deleteEntry(type, id) {
        if (!confirm('Are you sure you want to delete this entry?')) return;

        if (type === 'glucose') Storage.deleteGlucoseReading(id);
        // Add other delete methods to Storage if needed

        this.renderLogs('all');
        this.refreshUI();
    },

    // Handle saving new log entry
    handleSaveLogEntry() {
        const activeTypeBtn = document.querySelector('.btn-option.active');
        const type = activeTypeBtn.getAttribute('data-type');

        if (type === 'glucose') {
            const value = parseInt(document.getElementById('glucoseValue').value);
            const time = document.getElementById('readingTime').value || new Date().toISOString();
            const context = document.getElementById('readingContext').value;
            const notes = document.getElementById('notes').value;

            if (!value) return alert('Please enter a glucose value');

            Storage.addGlucoseReading({ value, timestamp: time, context, notes });
        } else if (type === 'meal') {
            const name = document.getElementById('mealName').value;
            const carbs = parseInt(document.getElementById('carbsGrams').value);
            const time = document.getElementById('mealTime').value || new Date().toISOString();

            if (!name || isNaN(carbs)) return alert('Please enter meal name and carbs');

            Storage.addMeal({ name, carbs, timestamp: time });
        } else if (type === 'activity') {
            const activityType = document.getElementById('activityType').value;
            const duration = parseInt(document.getElementById('activityDuration').value);
            const time = document.getElementById('activityTime').value || new Date().toISOString();

            if (isNaN(duration)) return alert('Please enter activity duration');

            Storage.addActivity({ type: activityType, duration, timestamp: time });
        }

        this.hideModals();
        this.refreshUI();
        this.renderLogs('all');

        // Clear inputs
        document.querySelectorAll('.entry-form input, .entry-form textarea').forEach(el => el.value = '');
    },

    // Handle report file upload
    handleFileUpload(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file (JPEG, PNG).');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const preview = document.getElementById('uploadPreview');
            const previewImg = document.getElementById('previewImage');
            const uploadArea = document.getElementById('uploadArea');
            const analyzeBtn = document.getElementById('analyzeReportBtn');

            previewImg.src = e.target.result;
            preview.classList.remove('hidden');
            uploadArea.classList.add('hidden');
            analyzeBtn.disabled = false;
        };
        reader.readAsDataURL(file);
    },

    // Clear uploaded report
    clearUpload() {
        document.getElementById('uploadPreview').classList.add('hidden');
        document.getElementById('uploadArea').classList.remove('hidden');
        document.getElementById('reportUpload').value = '';
        document.getElementById('analyzeReportBtn').disabled = true;
        document.getElementById('analysisResults').classList.add('hidden');
    },

    // Handle report analysis with AI
    async handleAnalyzeReport() {
        const imageBase64 = document.getElementById('previewImage').src;
        const loadingState = document.getElementById('loadingState');
        const analyzeBtn = document.getElementById('analyzeReportBtn');
        const resultsArea = document.getElementById('analysisResults');

        if (!GeminiAI.isConfigured()) {
            alert('Please configure your Gemini API key in Settings first.');
            this.switchPage('settings');
            return;
        }

        analyzeBtn.classList.add('hidden');
        loadingState.classList.remove('hidden');

        try {
            // Step 1: Extract data
            const extracted = await GeminiAI.analyzeGlucoseReport(imageBase64);

            // Step 2: Display results
            document.getElementById('extractedData').textContent = JSON.stringify(extracted, null, 2);

            // Step 3: Save glucose readings
            if (extracted.glucose_readings && extracted.glucose_readings.length > 0) {
                extracted.glucose_readings.forEach(r => {
                    Storage.addGlucoseReading({
                        value: r.value,
                        timestamp: r.timestamp || new Date().toISOString(),
                        context: r.type || 'Imported',
                        notes: `Imported from report dated ${extracted.report_date || 'Unknown'}`
                    });
                });
                this.refreshUI();
            }

            // Step 4: Generate diet plan
            const dietPlan = await GeminiAI.generateDietPlan(extracted);
            document.getElementById('dietPlan').innerHTML = this.markdownToHTML(dietPlan);

            resultsArea.classList.remove('hidden');

        } catch (error) {
            alert(`Error: ${error.message}`);
        } finally {
            loadingState.classList.add('hidden');
            analyzeBtn.classList.remove('hidden');
        }
    },

    // Handle Settings
    handleSaveApiKey() {
        const key = document.getElementById('apiKey').value;
        if (!key || key === '********') return alert('Please enter a valid API key');

        Storage.setApiKey(key);
        alert('API Key saved successfully!');
        this.loadUserData();
    },

    handleSaveProfile() {
        const profile = {
            name: document.getElementById('profileName').value || 'User',
            diabetesType: document.getElementById('diabetesType').value,
            targetMin: parseInt(document.getElementById('targetMin').value) || 70,
            targetMax: parseInt(document.getElementById('targetMax').value) || 180
        };

        Storage.setProfile(profile);
        alert('Profile saved successfully!');
        this.loadUserData();
        this.refreshUI();
    },

    handleClearData() {
        if (!confirm('Are you sure you want to clear ALL your data? This cannot be undone.')) return;
        Storage.clearAll();
        location.reload();
    },

    handleExportData() {
        const readings = Storage.getGlucoseReadings();
        if (readings.length === 0) {
            alert('No data to export.');
            return;
        }

        // CSV Header
        let csvContent = "Date,Time,Type,Value (mg/dL),Notes\n";

        // CSV Rows
        readings.forEach(r => {
            const dateObj = new Date(r.timestamp);
            const date = dateObj.toLocaleDateString('en-US');
            const time = dateObj.toLocaleTimeString('en-US', { hour12: false }); // 24h format for easier spreadsheet use
            const type = r.context || 'Random';
            const value = r.value;
            const notes = (r.notes || '').replace(/,/g, ';'); // Escape commas in notes

            csvContent += `${date},${time},${type},${value},${notes}\n`;
        });

        // Create Blob and Download
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `glucose_data_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    // Chatbot functionality
    async handleChatSubmit() {
        const inputEl = document.getElementById('chatInput');
        const query = inputEl.value.trim();
        if (!query) return;

        const messagesEl = document.getElementById('chatbotMessages');

        // Add user message
        this.addChatMessage('user', query);
        inputEl.value = '';

        if (!GeminiAI.isConfigured()) {
            this.addChatMessage('ai', 'I need a Gemini API key to help you. Please add it in Settings.');
            return;
        }

        // Add loading state
        const loadingId = 'ai-loading-' + Date.now();
        messagesEl.innerHTML += `
            <div class="chat-message ai" id="${loadingId}">
                <div class="message-avatar">🤖</div>
                <div class="message-content">Thinking...</div>
            </div>
        `;
        messagesEl.scrollTop = messagesEl.scrollHeight;

        try {
            const context = {
                glucoseReadings: Storage.getGlucoseReadings(),
                profile: Storage.getProfile()
            };

            const response = await GeminiAI.getAdvice(query, context);

            // Remove loading
            document.getElementById(loadingId).remove();

            // Add AI response
            this.addChatMessage('ai', response);
        } catch (error) {
            document.getElementById(loadingId).remove();
            this.addChatMessage('ai', `Error: ${error.message}`);
        }
    },

    addChatMessage(role, text) {
        const messagesEl = document.getElementById('chatbotMessages');
        const msgDiv = document.createElement('div');
        msgDiv.className = `chat-message ${role}`;
        msgDiv.innerHTML = `
            <div class="message-avatar">${role === 'ai' ? '🤖' : '👤'}</div>
            <div class="message-content">${this.markdownToHTML(text)}</div>
        `;
        messagesEl.appendChild(msgDiv);
        messagesEl.scrollTop = messagesEl.scrollHeight;
    },

    // Daily Insight
    async updateDailyInsight() {
        const readings = Storage.getGlucoseReadings();
        const insight = await GeminiAI.generateDailyInsight(readings);
        document.getElementById('aiInsightText').textContent = insight;
    },

    // Summary Tab Logic
    updateSummaryTab() {
        const readings = Storage.getGlucoseReadings();
        const profile = Storage.getProfile();
        const stats = GlucoseTracker.getDashboardStats(readings, profile);

        document.getElementById('summaryAvgGlucose').textContent = stats.avg24h ? stats.avg24h + ' mg/dL' : '--';
        document.getElementById('summaryTotalReadings').textContent = stats.totalReadings;
        document.getElementById('summaryTimeInRange').textContent = stats.timeInRange.target + '%';
        document.getElementById('summaryA1C').textContent = stats.estimatedA1C ? stats.estimatedA1C + '%' : '--';
    },

    // Helper: Simple Markdown to HTML converter
    markdownToHTML(text) {
        if (!text) return '';
        return text
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n\n/g, '<br><br>')
            .replace(/\n- (.*?)/g, '<li>$1</li>')
            .replace(/(<li>.*?<\/li>)/g, '<ul>$1</ul>')
            .replace(/<\/ul><ul>/g, '');
    }
};

// Global delete entry helper
window.App = App;

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
