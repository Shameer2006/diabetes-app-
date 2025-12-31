// ===== GEMINI AI MODULE =====
// Handles all interactions with Google Gemini API

const GeminiAI = {
    baseURL: 'https://generativelanguage.googleapis.com/v1beta/models',
    model: 'gemini-1.5-flash',

    // Get API key from storage
    getApiKey() {
        return Storage.getApiKey();
    },

    // Check if API key is configured
    isConfigured() {
        return !!this.getApiKey();
    },

    // Analyze glucose report image using OCR
    async analyzeGlucoseReport(imageBase64) {
        const apiKey = this.getApiKey();
        if (!apiKey) {
            throw new Error('Gemini API key not configured. Please add it in Settings.');
        }

        const prompt = `You are a medical data extraction specialist. Analyze this glucose/diabetes lab report image and extract ALL available information in JSON format.

Extract:
1. Patient information (name, age, gender, patient ID if visible)
2. Report details (collection date, report date, lab name)
3. All glucose readings with:
   - Exact values in mg/dL
   - Date and time of reading
   - Test type (Fasting, Random, Post-meal, etc.)
4. A1C value if present
5. Average glucose if calculated

Return ONLY valid JSON in this exact format:
{
  "patient_name": "string or null",
  "age": "string or null",
  "report_date": "YYYY-MM-DD or null",
  "glucose_readings": [
    {
      "value": number,
      "date": "YYYY-MM-DD",
      "time": "HH:MM" or null,
      "type": "Fasting|Random|Post-meal|etc",
      "timestamp": "YYYY-MM-DDTHH:MM:SS"
    }
  ],
  "a1c": number or null,
  "average_glucose": number or null
}`;

        try {
            // Extract mime type and base64 data
            const [mimeInfo, base64Data] = imageBase64.split(',');
            const mimeType = mimeInfo.split(':')[1].split(';')[0];

            const response = await fetch(
                `${this.baseURL}/${this.model}:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{
                            parts: [
                                { text: prompt },
                                {
                                    inline_data: {
                                        mime_type: mimeType,
                                        data: base64Data
                                    }
                                }
                            ]
                        }],
                        generationConfig: {
                            temperature: 0.1,
                            maxOutputTokens: 2048
                        }
                    })
                }
            );

            if (!response.ok) {
                const error = await response.text();
                throw new Error(`Gemini API error: ${error}`);
            }

            const data = await response.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

            if (!text) {
                throw new Error('No response from Gemini API');
            }

            // Parse JSON from response
            let cleanText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            return JSON.parse(cleanText);

        } catch (error) {
            console.error('Error analyzing report:', error);
            throw error;
        }
    },

    // Generate personalized diet plan
    async generateDietPlan(glucoseData) {
        const apiKey = this.getApiKey();
        if (!apiKey) {
            throw new Error('Gemini API key not configured');
        }

        const a1c = glucoseData.a1c || 'Not provided';
        const avgGlucose = glucoseData.average_glucose || 'Not provided';
        const readingsCount = glucoseData.glucose_readings?.length || 0;

        const prompt = `You are a certified diabetes educator and nutritionist. Based on this patient's glucose report data, create a personalized diet plan.

Patient Data:
- A1C: ${a1c}
- Average Glucose: ${avgGlucose} mg/dL
- Recent Readings: ${readingsCount} readings

Create a comprehensive, actionable diet plan including:
1. **Meal Timing Strategy** - When to eat for optimal glucose control
2. **Carbohydrate Distribution** - How to spread carbs throughout the day
3. **Breakfast Suggestions** (3-4 specific meal ideas with approximate carbs)
4. **Lunch Suggestions** (3-4 specific meal ideas with approximate carbs)
5. **Dinner Suggestions** (3-4 specific meal ideas with approximate carbs)
6. **Healthy Snacks** (5-6 options)
7. **Foods to Avoid or Limit** based on glucose levels
8. **Portion Size Guidelines**

Be specific, practical, and encouraging. Format with clear headings and bullet points.`;

        try {
            const response = await fetch(
                `${this.baseURL}/${this.model}:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: {
                            temperature: 0.7,
                            maxOutputTokens: 3072
                        }
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Failed to generate diet plan');
            }

            const data = await response.json();
            return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to generate diet plan';

        } catch (error) {
            console.error('Error generating diet plan:', error);
            throw error;
        }
    },

    // Get AI advice for diabetes management
    async getAdvice(question, context = {}) {
        const apiKey = this.getApiKey();
        if (!apiKey) {
            throw new Error('Gemini API key not configured');
        }

        const { glucoseReadings = [], profile = {} } = context;

        let contextInfo = '';
        if (glucoseReadings.length > 0) {
            const recentReadings = glucoseReadings.slice(-5);
            contextInfo += `\n\nRecent glucose readings: ${JSON.stringify(recentReadings)}`;
        }
        if (profile.diabetesType) {
            contextInfo += `\n\nDiabetes Type: ${profile.diabetesType}`;
        }

        const prompt = `You are a knowledgeable and empathetic diabetes care advisor.

Patient Context:${contextInfo}

User Question: ${question}

Provide helpful, actionable advice. Be:
- Clear and easy to understand
- Practical and specific
- Encouraging and supportive
- Reminder to consult healthcare provider for medical decisions

Keep response concise but informative.`;

        try {
            const response = await fetch(
                `${this.baseURL}/${this.model}:generateContent?key=${apiKey}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: {
                            temperature: 0.7,
                            maxOutputTokens: 1024
                        }
                    })
                }
            );

            if (!response.ok) {
                throw new Error('Failed to get AI advice');
            }

            const data = await response.json();
            return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to generate response';

        } catch (error) {
            console.error('Error getting AI advice:', error);
            throw error;
        }
    },

    // Generate daily insight
    async generateDailyInsight(glucoseReadings) {
        if (!this.isConfigured()) {
            return 'Configure your Gemini API key in Settings to get personalized AI insights.';
        }

        if (glucoseReadings.length === 0) {
            return 'Start logging your glucose readings to receive personalized AI insights and recommendations.';
        }

        try {
            const recentReadings = glucoseReadings.slice(-10);
            const avgGlucose = recentReadings.reduce((sum, r) => sum + r.value, 0) / recentReadings.length;

            const prompt = `Based on these recent glucose readings (average: ${avgGlucose.toFixed(1)} mg/dL), provide ONE brief, encouraging insight or tip for managing diabetes today. Keep it to 1-2 sentences. Be positive and actionable.

Recent readings: ${JSON.stringify(recentReadings)}`;

            const response = await fetch(
                `${this.baseURL}/${this.model}:generateContent?key=${this.getApiKey()}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }],
                        generationConfig: {
                            temperature: 0.8,
                            maxOutputTokens: 150
                        }
                    })
                }
            );

            const data = await response.json();
            return data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Keep up the great work managing your diabetes!';

        } catch (error) {
            console.error('Error generating insight:', error);
            return 'Keep monitoring your glucose levels and maintaining healthy habits!';
        }
    }
};

// Make available globally
window.GeminiAI = GeminiAI;
