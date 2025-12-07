# 🎯 PrepAI - AI-Powered Interview Preparation Platform

An intelligent, full-stack AI-powered application that generates personalized interview questions and model answers based on your résumé and job description. Built with React, Node.js, MongoDB, and Groq AI with advanced authentication, document management, and AI-powered question enhancement features.

![PrepAI](https://img.shields.io/badge/React-18.x-blue) ![Node.js](https://img.shields.io/badge/Node.js-18.x-green) ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-brightgreen) ![Groq AI](https://img.shields.io/badge/Groq-AI-purple) ![License](https://img.shields.io/badge/License-MIT-yellow)

## ✨ Features

### 🔐 Authentication & User Management
- **OTP-Based Authentication** - Secure, passwordless login system
- **Email Verification** - OTP sent via email for signup and login
- **User Profiles** - Manage your profile with name and stats tracking
- **Session Management** - Persistent authentication with JWT tokens
- **Stats Tracking** - Track total questions generated and sessions

### 📁 Document Management
- **Saved Documents** - Permanently save resumes and job descriptions
- **Recently Used** - Quick access to recently uploaded documents
- **Document Library** - Organized tabs for resumes and job descriptions
- **Quick Load** - One-click document selection for new sessions
- **Multi-Format Support** - PDF, Word (.docx), JSON, and TXT files

### 🤖 AI-Powered Question Generation
- **Smart Question Generation** - Leverages Groq's Llama 3.3 70B model
- **Follow-up Questions** - AI generates 3 deeper follow-up questions with purpose explanations
- **Similar Questions** - AI creates 3 alternative questions testing same concepts
- **Answer Evaluation** - Submit your answer and get AI feedback with scores (0-10)
- **Skill Extraction** - Automatically identifies and prioritizes key skills
- **Validation** - AI validates both résumés and job descriptions

### 💡 Question Enhancement (Phase 2)
- **Follow-up Questions Generator**
  - 3 follow-up questions per original question
  - Purpose explanation for each follow-up
  - Probes deeper, asks for metrics, challenges assumptions
  - Regenerate for new variations

- **Similar Questions Generator**
  - 3 similar questions testing same concepts
  - Different wording and approaches
  - "Why similar" explanations
  - Copy individual questions
  - Regenerate for variety

- **Answer Evaluation System**
  - Submit your practice answer
  - AI-powered feedback and scoring
  - Score out of 10 with emoji indicators
  - Detailed strengths analysis
  - Areas for improvement
  - Actionable suggestions
  - Try multiple answers per question

### ⭐ Advanced Features
- **Favorites System** - Save important questions for later review
- **Dark Mode** - Beautiful dark theme with persistent preference
- **Keyboard Shortcuts** - Efficient navigation with hotkeys
- **Session History** - Save and load previous question sets
- **Multi-Format Export** - PDF, Word (.docx), and JSON exports
- **Skills Visualization** - Coverage analysis with progress bars
- **Dynamic Filtering** - Filter by difficulty, type, or keywords
- **Real-time Search** - Instant keyword highlighting in questions

### ⚙️ Customization Options
- **Difficulty Levels** - Easy, Medium, Hard, or Mixed
- **Interview Types** - Technical, Behavioral, Leadership, or Mixed
- **Question Count** - 5, 8, 10, or 15 questions
- **Multi-Language Support** - Generate questions in 12+ languages

## 🛠️ Tech Stack

### Frontend
- **React.js 18.x** - Modern UI framework with hooks
- **React Router** - Client-side routing
- **Context API** - State management for authentication
- **PDF.js** - Client-side PDF text extraction
- **Mammoth.js** - Word document processing
- **jsPDF** - Professional PDF export
- **docx** - Word document generation with Unicode support
- **Custom Components** - Modular, reusable UI components

### Backend
- **Node.js 18.x** - JavaScript runtime environment
- **Express.js** - Fast, minimalist web framework
- **MongoDB Atlas** - Cloud-hosted NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **Nodemailer** - Email service for OTP delivery
- **Groq AI API** - Llama 3.3 70B for AI features
- **bcrypt** - Password hashing (future enhancement)

### Infrastructure
- **MongoDB Atlas** - Free tier cloud database
- **Email Service** - Gmail SMTP for OTP delivery
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## 📋 Prerequisites

Before you begin, ensure you have:
- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **npm** (v6 or higher) or **yarn** package manager
- **MongoDB Atlas Account** (free tier) - [Sign up here](https://www.mongodb.com/cloud/atlas)
- **Groq API Key** (free tier) - [Get yours here](https://console.groq.com)
- **Gmail Account** for sending OTP emails

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/prepai.git
cd prepai
```

### 2. Backend Setup

Navigate to the backend folder and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:
```bash
touch .env  # On Windows: type nul > .env
```

Add your environment variables to `.env`:
```env
# Server Configuration
PORT=5000

# MongoDB Configuration
MONGODB_URI=your_mongodb_atlas_connection_string

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here

# Groq AI Configuration
GROQ_API_KEY=your_groq_api_key_here

# Email Configuration (Gmail)
EMAIL_USER=your.email@gmail.com
EMAIL_PASS=your_gmail_app_password
```

**Setup Instructions:**

**MongoDB Atlas:**
1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free M0 tier)
3. Click "Connect" → "Connect your application"
4. Copy connection string
5. Replace `<password>` with your database password
6. Replace `<dbname>` with `prepai` or your preferred name

**Groq API Key:**
1. Visit [console.groq.com](https://console.groq.com)
2. Sign up for free account
3. Navigate to API Keys section
4. Create new API key
5. Copy and paste into `.env`

**Gmail App Password:**
1. Enable 2-Factor Authentication on your Google account
2. Go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
3. Create app password for "Mail"
4. Use the 16-character password in EMAIL_PASS

Start the backend server:
```bash
npm run dev
```

You should see: 
```
Server is running on port 5000
MongoDB connected successfully
```

### 3. Frontend Setup

Open a new terminal window, navigate to the frontend folder:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` folder:
```bash
touch .env  # On Windows: type nul > .env
```

Add your environment variables:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Start the development server:
```bash
npm start
```

The app will automatically open at `http://localhost:3000`

## 📖 Usage Guide

### Step 1: Sign Up / Login
1. Enter your email address
2. Click "Continue with Email"
3. Check your email for 6-digit OTP
4. Enter OTP to verify
5. You're logged in!

### Step 2: Upload or Select Documents

**Option A: Upload New**
- Click upload area or drag-and-drop résumé
- Supported: PDF, Word (.docx), JSON, TXT
- Wait for green checkmark
- Click "💾 Save for Later" to save permanently

**Option B: Use Saved Documents**
- Click "📁 Saved Documents" button
- Browse your saved resumes and job descriptions
- Click "✓ Use" to load a document
- Documents are stored permanently in your account

**Option C: Use Recently Used**
- View recently uploaded documents
- Click any recent item to load instantly
- Separate tabs for resumes and job descriptions

### Step 3: Enter Job Description
- Paste complete job description
- Click "💾 Save for Later" if you want to reuse it
- AI validates it's a real job description
- Minimum 50 characters required

### Step 4: Customize Options
- **Difficulty:** Easy/Medium/Hard/Mixed
- **Interview Type:** Technical/Behavioral/Leadership/Mixed
- **Question Count:** 5/8/10/15 questions
- **Language:** Choose from 12+ languages

### Step 5: Generate Questions
- Click "✨ Generate Questions"
- Wait 25-35 seconds for AI processing
- Questions appear with expandable cards
- Click any question to see full answer

### Step 6: Enhance Your Preparation

**Follow-up Questions:**
1. Click "💡 Generate Follow-up Questions"
2. Get 3 deeper questions with purpose explanations
3. Click "🔄 Regenerate" for new follow-ups
4. Practice progressive depth

**Similar Questions:**
1. Click "🔍 Find Similar Questions"
2. Get 3 alternative questions on same topics
3. Copy individual questions with 📋 button
4. Regenerate for more variety

**Answer Evaluation:**
1. Click "📝 Practice & Get Feedback"
2. Type or paste your answer
3. Click "✨ Get AI Feedback"
4. Review your score (0-10) with emoji
5. Read strengths, improvements, and suggestions
6. Try multiple answers to improve

### Step 7: Manage Your Questions

**Favorites:**
- Click ⭐ on any question to save
- Access via "⭐ Favorites" button
- Remove with 🗑️ button

**Export:**
- PDF - Professional format
- Word - Fully editable with Unicode
- JSON - Machine-readable data

**History:**
- Click "📚 History" button
- Load previous sessions
- Compare different question sets

## 🎨 Features Deep Dive

### OTP Authentication System

**Security Features:**
- Passwordless authentication
- 6-digit OTP codes
- 10-minute expiration
- Email delivery via Gmail
- JWT token-based sessions
- 30-day session persistence

**User Experience:**
- Simple email-only signup
- Resend OTP option (60s cooldown)
- Auto-navigation after verification
- Persistent login state
- Clean logout functionality

### Saved Documents System

**Capabilities:**
- Save up to 20 documents (10 resumes + 10 jobs)
- Permanent cloud storage in MongoDB
- Organized tabs for easy browsing
- Date stamps ("Today", "2 days ago", etc.)
- One-click loading into form
- Quick deletion with confirmation

**Benefits:**
- No need to re-upload repeatedly
- Build a library of target positions
- Switch between different roles easily
- Share documents across devices
- Never lose important documents

### Question Enhancement Features

**Follow-up Questions:**
```
Original: "What's your experience with React?"
├─ F1: "How did you handle state management in your largest React project?"
│  Purpose: Probes deeper into practical implementation
├─ F2: "What metrics did you use to measure React app performance?"
│  Purpose: Asks for quantifiable results
└─ F3: "What challenges did you face with React and how did you overcome them?"
   Purpose: Challenges assumptions about expertise
```

**Similar Questions:**
```
Original: "Explain RESTful API design"
├─ S1: "How would you structure endpoints for a user management system?"
│  Why: Tests same REST principles with practical example
├─ S2: "What HTTP methods would you use for CRUD operations?"
│  Why: Different angle on same REST concepts
└─ S3: "How do you handle API versioning in REST?"
   Why: Advanced aspect of same topic
```

**Answer Evaluation:**
```
Your Answer: [Your practice answer here]
↓
AI Analysis
↓
Score: 7/10 ✅
├─ Strengths: [What you did well]
├─ Improvements: [What to enhance]
└─ Suggestions: [Specific tips]
```

### Statistics & Progress

**User Stats:**
- Total questions generated
- Total sessions completed
- Last activity timestamp
- Saved documents count
- Favorites count

**Displayed In:**
- Profile modal
- Dashboard overview
- Session history

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `G` | Generate questions |
| `R` | Reset form |
| `F` | Toggle favorites |
| `S` | Toggle saved documents |
| `H` | Toggle history |
| `D` | Toggle dark mode |
| `P` | Open profile |
| `?` | Show shortcuts help |
| `Esc` | Close modals |

## 🏗️ Project Structure
```
prepai/
├── backend/
│   ├── config/
│   │   └── groqConfig.js              # Groq AI configuration
│   ├── controllers/
│   │   ├── authController.js          # Auth, profile, favorites, saved docs
│   │   └── questionController.js      # Question generation & enhancement
│   ├── middleware/
│   │   └── auth.js                    # JWT verification middleware
│   ├── models/
│   │   └── User.js                    # MongoDB user schema
│   ├── routes/
│   │   ├── authRoutes.js              # Auth & user endpoints
│   │   └── questionRoutes.js          # Question endpoints
│   ├── utils/
│   │   └── email.js                   # OTP email service
│   ├── server.js                      # Express server setup
│   ├── .env                           # Environment variables
│   ├── .gitignore
│   └── package.json
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── logo.png
│   ├── src/
│   │   ├── assets/
│   │   │   └── logo.png
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.jsx           # Login page
│   │   │   │   ├── Signup.jsx          # Signup page
│   │   │   │   └── OTPVerification.jsx # OTP input page
│   │   │   ├── Profile/
│   │   │   │   └── ProfileModal.jsx    # User profile modal
│   │   │   ├── AnswerEvaluation.jsx    # Answer feedback system
│   │   │   ├── CustomAlert.jsx         # Alert modal
│   │   │   ├── CustomConfirm.jsx       # Confirmation modal
│   │   │   ├── DarkModeToggle.jsx
│   │   │   ├── ExportPanel.jsx
│   │   │   ├── FavoritesPanel.jsx      # Saved favorites view
│   │   │   ├── FileUpload.jsx          # Resume upload
│   │   │   ├── FilterPanel.jsx
│   │   │   ├── FollowUpQuestions.jsx   # Follow-up generator
│   │   │   ├── JobDescriptionInput.jsx
│   │   │   ├── KeyboardShortcutsHelp.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── OptionsPanel.jsx
│   │   │   ├── QuestionCard.jsx        # Enhanced with Phase 2
│   │   │   ├── QuestionsList.jsx
│   │   │   ├── RecentlyUsed.jsx        # Recent docs viewer
│   │   │   ├── SavedDocuments.jsx      # Saved docs library
│   │   │   ├── SessionManager.jsx
│   │   │   ├── SimilarQuestions.jsx    # Similar questions generator
│   │   │   └── SkillsVisualization.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx         # Authentication state
│   │   ├── hooks/
│   │   │   └── useKeyboardShortcuts.js
│   │   ├── services/
│   │   │   ├── apiService.js           # Question API calls
│   │   │   ├── authService.js          # Auth API calls
│   │   │   └── pdfService.js
│   │   ├── styles/
│   │   │   └── App.css                 # Complete styling
│   │   ├── utils/
│   │   │   └── fileUtils.js            # File processing
│   │   ├── App.js                      # Main application
│   │   ├── index.js
│   │   └── index.css
│   ├── .env
│   ├── .gitignore
│   └── package.json
├── README.md
└── .gitignore
```

## 🔌 API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Send OTP for signup |
| POST | `/api/auth/verify-otp` | Verify signup OTP |
| POST | `/api/auth/login` | Send OTP for login |
| POST | `/api/auth/verify-login-otp` | Verify login OTP |
| POST | `/api/auth/resend-otp` | Resend OTP code |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |

### User Data Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/recent-resume` | Save recent resume |
| POST | `/api/auth/recent-job` | Save recent job |
| GET | `/api/auth/recent-items` | Get recent items |
| POST | `/api/auth/favorites` | Add to favorites |
| DELETE | `/api/auth/favorites/:id` | Remove favorite |
| GET | `/api/auth/favorites` | Get all favorites |
| PUT | `/api/auth/stats` | Update user stats |

### Saved Documents Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/saved-documents` | Save document permanently |
| GET | `/api/auth/saved-documents` | Get all saved documents |
| DELETE | `/api/auth/saved-documents/:id` | Delete saved document |
| PUT | `/api/auth/saved-documents/:id` | Update saved document |

### Question Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate-questions` | Generate interview questions |
| POST | `/api/extract-skills` | Extract skills from job |
| POST | `/api/validate-job-description` | Validate job description |
| POST | `/api/validate-resume` | Validate resume |
| POST | `/api/generate-followups` | Generate follow-up questions |
| POST | `/api/generate-similar` | Generate similar questions |
| POST | `/api/evaluate-answer` | Evaluate user answer |

### Example Request: Generate Questions

**Request:**
```json
POST /api/generate-questions
{
  "resumeText": "Full resume text...",
  "jobDescription": "Job description text...",
  "difficulty": "mixed",
  "interviewType": "technical",
  "questionCount": 8,
  "language": "English"
}
```

**Response:**
```json
{
  "success": true,
  "questions": [
    {
      "question": "Explain your experience with React.js...",
      "answer": "Comprehensive model answer...",
      "difficulty": "medium",
      "type": "technical",
      "skills": ["React.js", "State Management", "Hooks"]
    }
  ],
  "metadata": {
    "difficulty": "mixed",
    "interviewType": "technical",
    "questionCount": 8,
    "language": "English",
    "generatedAt": "2025-01-01T12:00:00.000Z"
  }
}
```

### Example Request: Evaluate Answer

**Request:**
```json
POST /api/evaluate-answer
{
  "question": "What is your experience with React?",
  "userAnswer": "I have 2 years of experience building React applications..."
}
```

**Response:**
```json
{
  "success": true,
  "evaluation": {
    "score": 7,
    "strengths": "Clear explanation of experience, mentioned specific projects",
    "improvements": "Could include more technical details about state management",
    "suggestions": "Consider discussing specific React patterns you've implemented",
    "feedback": "Good answer overall, demonstrates practical experience"
  }
}
```

## 🎓 How It Works

### Complete User Flow
```
1. Authentication
   ├─ User enters email
   ├─ OTP sent to email
   ├─ User verifies OTP
   └─ JWT token generated
   
2. Document Management
   ├─ Upload resume → Save permanently
   ├─ Enter job description → Save permanently
   └─ Select from saved/recent documents
   
3. Question Generation
   ├─ Validate resume (AI)
   ├─ Validate job description (AI)
   ├─ Extract skills (AI)
   └─ Generate questions (AI)
   
4. Question Enhancement
   ├─ Generate follow-ups (AI)
   ├─ Generate similar questions (AI)
   └─ Evaluate practice answers (AI)
   
5. Organization
   ├─ Add to favorites
   ├─ Save session to history
   └─ Export to PDF/Word/JSON
```

### AI Processing Pipeline
```
User Input
    ↓
Resume Validation (Groq AI)
    ↓
Job Description Validation (Groq AI)
    ↓
Skill Extraction (Groq AI)
    ↓
Question Generation (Groq AI)
    ├─ 60% high-priority skills
    ├─ Difficulty enforcement
    └─ Type enforcement
    ↓
[User selects question]
    ↓
Enhancement Options:
    ├─ Follow-up Questions (Groq AI)
    ├─ Similar Questions (Groq AI)
    └─ Answer Evaluation (Groq AI)
```

## 🌐 Supported Languages

- 🇬🇧 English
- 🇪🇸 Spanish (Español)
- 🇫🇷 French (Français)
- 🇩🇪 German (Deutsch)
- 🇮🇹 Italian (Italiano)
- 🇵🇹 Portuguese (Português)
- 🇨🇳 Chinese (中文)
- 🇯🇵 Japanese (日本語)
- 🇰🇷 Korean (한국어)
- 🇸🇦 Arabic (العربية)
- 🇮🇳 Hindi (हिन्दी)
- 🇷🇺 Russian (Русский)

**Note:** Word export recommended for non-Latin scripts.

## 🛡️ Privacy & Security

### Data Security
- ✅ JWT-based authentication with 30-day sessions
- ✅ OTP codes expire after 10 minutes
- ✅ Passwords hashed with bcrypt (future enhancement)
- ✅ Secure MongoDB Atlas connection
- ✅ Environment variables for sensitive data
- ✅ CORS protection configured

### Data Privacy
- ✅ Files processed locally in browser (never uploaded)
- ✅ Only extracted text sent to server
- ✅ User data stored securely in MongoDB
- ✅ No third-party tracking or analytics
- ✅ GDPR-compliant data handling
- ✅ User can delete account anytime

### What We Store
- Email address (for authentication)
- First and last name (optional)
- Saved documents (resumes and job descriptions)
- Favorites (questions you starred)
- Usage statistics (questions generated, sessions)
- Recent items (last 5 of each type)

### What We DON'T Store
- Passwords (passwordless system)
- Uploaded files (processed client-side)
- Browsing history
- Personal conversations

## 📊 Performance & Limits

### API Limits (Groq Free Tier)
- 30 requests per minute
- 14,400 requests per day
- 20,000 tokens per minute
- Sufficient for personal use

### Application Limits
- Max 20 saved documents (10 resumes + 10 jobs)
- Max 50 favorites per user
- Max 5 recent items of each type
- Session history: 20 most recent

### Performance Tips
- Optimal: 8-10 questions (20-25 seconds)
- Maximum: 15 questions (30-40 seconds)
- Keep resumes under 10MB
- Clear old sessions periodically
- Stable internet required

## 💡 Best Practices

### For Optimal Results

**Resume:**
- Clear sections (Experience, Education, Skills)
- Specific technologies and tools
- Quantified achievements
- Clean, readable formatting

**Job Description:**
- Complete job posting
- Actual responsibilities listed
- Required and preferred qualifications
- Technical skills section

**Question Generation:**
- Use "Mixed" for comprehensive assessment
- Match type to actual interview format
- Start with 8 questions
- Use enhancement features for deeper practice

**Answer Practice:**
- Write answers before getting feedback
- Try multiple versions
- Review strengths and improvements
- Apply suggestions to next answer

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** feature branch (`git checkout -b feature/AmazingFeature`)
3. **Commit** changes (`git commit -m 'Add some AmazingFeature'`)
4. **Push** to branch (`git push origin feature/AmazingFeature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow existing code style
- Add comments for complex logic
- Test thoroughly before submitting
- Update README if adding features
- Include screenshots for UI changes

## 🐛 Known Issues

- PDF export may have font issues with non-Latin scripts (use Word instead)
- Large resumes (>5MB) may take longer to process
- Some email providers may delay OTP delivery
- Safari may have file upload compatibility issues

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## ⭐ Show Your Support

If PrepAI helped you ace your interviews:
- ⭐ **Star** this repository
- 🐛 **Report bugs** to improve it
- 💡 **Suggest features** you'd like
- 📢 **Share** with friends preparing for interviews
- 💬 **Leave feedback** in discussions

---

**Built with ❤️ by Achraf | Happy Interview Prep! 🎉**