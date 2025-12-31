# Smart Diabetes Management

A comprehensive web application that helps people with diabetes interpret glucose data, manage lifestyle, track medications, and receive AI-powered insights using Google Gemini API.

## Features

### 🆕 Glucose Report Upload & OCR
- Upload lab reports, CGM screenshots, or glucose meter photos
- AI automatically extracts all glucose readings
- Generates personalized diet plans based on your data
- Auto-populates dashboard with imported readings

### 📊 Core Features
- **Glucose Tracking**: Log and monitor blood glucose readings
- **AI Diabetes Advisor**: Get personalized insights powered by Gemini AI
- **Medication Management**: Track medications with smart reminders
- **Lifestyle Tracking**: Monitor food intake, activity, and sleep
- **Data Visualization**: Interactive charts showing trends and patterns
- **Export Reports**: Generate comprehensive health summaries

## Tech Stack

- **Frontend**: Vanilla HTML, CSS, JavaScript
- **Charts**: Chart.js for data visualization
- **AI**: Google Gemini API for OCR and personalized advice
- **Storage**: Browser LocalStorage for data persistence

## Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Google Gemini API key ([Get one here](https://makersuite.google.com/app/apikey))

### Installation

1. Clone or download this project

2. Open `index.html` in your browser
   - Simply double-click the file, or
   - Use a local server:
     ```bash
     # Python 3
     python -m http.server 8000
     
     # Node.js (with http-server)
     npx http-server
     ```

3. Configure your Gemini API key:
   - Go to Settings
   - Enter your API key
   - Click Save

### First-Time Setup

1. **Set Your Details** (Settings page)
   - Enter your name
   - Select diabetes type
   - Configure target glucose ranges

2. **Add Gemini API Key** (Settings page)
   - Required for AI features and OCR
   - Stored securely in your browser

3. **Start Tracking**
   - Log your first glucose reading
   - Upload a glucose report for OCR
   - Track meals and activities

## Usage Guide

### Dashboard
- View current glucose levels and trends
- Check medication schedule
- Monitor lifestyle metrics (carbs, steps, sleep)
- See AI-generated daily insights

### Upload Glucose Reports
1. Navigate to **Reports** → **Upload Report**
2. Drag & drop or click to upload image
3. Click "Analyze Report with AI"
4. Review extracted data
5. Get personalized diet recommendations

**Supported formats**: JPEG, PNG, PDF

### Logging Data
- **Glucose**: Click "Log Entry" to add readings
- **Meals**: Track food intake with carb counting
- **Activity**: Log daily steps
- **Sleep**: Record sleep duration

### AI Diabetes Advisor
- Click the chatbot icon (bottom right)
- Ask questions about diabetes management
- Get personalized meal suggestions
- Understand glucose patterns

## Privacy & Data

- All data stored locally in your browser
- No data sent to external servers (except Gemini AI for analysis)
- Images processed by Gemini but not permanently stored
- Clear your browser data to reset the app

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Edge 90+
- ✅ Safari 14+

##  Features in Detail

### Glucose Report OCR
- Extracts patient information
- Identifies all glucose readings with dates/times
- Captures A1C values
- Reads reference ranges
- Automatically saves data to your logs

### Personalized Diet Plans
AI analyzes your glucose data to provide:
- Meal timing recommendations
- Specific food suggestions for breakfast, lunch, dinner
- Healthy snack options
- Foods to avoid based on your readings
- Portion size guidelines
- Carb distribution strategy

### Data Visualization
- 24-hour glucose trend chart
- Time-in-range donut chart
- Weekly summary graphs
- A1C trend visualization

## Troubleshooting

### "Failed to analyze report"
- Check that your Gemini API key is correctly entered in Settings
- Ensure image is clear and text is legible
- Try re-uploading the image

### Charts not displaying
- Make sure Chart.js is loaded (check browser console)
- Refresh the page
- Clear browser cache

### Data not saving
- Check that browser allows localStorage
- Don't use incognito/private mode
- Ensure you're not blocking cookies/storage

## Important Medical Disclaimer

⚠️ This application is a tracking and management tool, NOT a replacement for professional medical advice. Always consult with your healthcare provider for medical decisions, treatment plans, and medication adjustments.

## License

MIT License - Free to use and modify

## Support

For issues or questions:
- Check the [implementation_plan.md](../implementation_plan.md) for technical details
- Review browser console for error messages
- Ensure Gemini API key is valid

---

**Built with care for people managing diabetes** 💙

Version 1.0 - December 2025
