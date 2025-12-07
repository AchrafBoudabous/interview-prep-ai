import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import FileUpload from './components/FileUpload';
import JobDescriptionInput from './components/JobDescriptionInput';
import OptionsPanel from './components/OptionsPanel';
import QuestionsList from './components/QuestionsList';
import FilterPanel from './components/FilterPanel';
import LoadingSpinner from './components/LoadingSpinner';
import SessionManager from './components/SessionManager';
import ExportPanel from './components/ExportPanel';
import SkillsVisualization from './components/SkillsVisualization';
import DarkModeToggle from './components/DarkModeToggle';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import OTPVerification from './components/Auth/OTPVerification';
import ProfileModal from './components/Profile/ProfileModal';
import RecentlyUsed from './components/RecentlyUsed';
import FavoritesPanel from './components/FavoritesPanel';
import SavedDocuments from './components/SavedDocuments';
import KeyboardShortcutsHelp from './components/KeyboardShortcutsHelp';
import useKeyboardShortcuts from './hooks/useKeyboardShortcuts';
import { generateInterviewQuestions, extractSkillsFromJob, validateJobDescription, validateResume } from './services/apiService';
import { saveRecentResume, saveRecentJobDescription, updateStats } from './services/authService';
import logo from './assets/logo.png';
import './styles/App.css';

function AppContent() {
  const { user, isLoggedIn, loading: authLoading, refreshUser } = useAuth();
  
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [questions, setQuestions] = useState([]);
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Auth state
  const [authView, setAuthView] = useState('login'); // 'login', 'signup', 'otp'
  const [otpEmail, setOtpEmail] = useState('');
  const [otpType, setOtpType] = useState(''); // 'login' or 'signup'
  const [showProfileModal, setShowProfileModal] = useState(false);

  // New features state
  const [showFavorites, setShowFavorites] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showSavedDocuments, setShowSavedDocuments] = useState(false);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);

  // Options state
  const [options, setOptions] = useState({
    difficulty: 'mixed',
    interviewType: 'mixed',
    questionCount: 8,
    language: 'English'
  });

  // Filter state
  const [filters, setFilters] = useState({
    difficulty: 'all',
    type: 'all',
    searchTerm: ''
  });

  // Load dark mode preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('darkMode');
    if (savedTheme === 'true') {
      setIsDarkMode(true);
      document.body.classList.add('dark-mode');
    }
  }, []);

  // Toggle dark mode
  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.body.classList.toggle('dark-mode');
    localStorage.setItem('darkMode', !isDarkMode);
  };

  // Keyboard shortcuts
  const shortcuts = [
    { 
      key: 'g', 
      action: () => {
        if (resumeText && jobDescription && !loading) {
          handleGenerate();
        }
      }
    },
    { 
      key: 'r', 
      action: () => {
        if (resumeText || jobDescription || questions.length > 0) {
          handleReset();
        }
      }
    },
    { 
      key: 'f', 
      action: () => setShowFavorites(!showFavorites)
    },
    { 
      key: 'h', 
      action: () => setShowHistory(!showHistory)
    },
    { 
      key: 's', 
      action: () => setShowSavedDocuments(!showSavedDocuments)
    },
    { 
      key: 'd', 
      action: toggleDarkMode
    },
    { 
      key: 'p', 
      action: () => setShowProfileModal(!showProfileModal)
    },
    { 
      key: '?', 
      action: () => setShowKeyboardHelp(!showKeyboardHelp)
    },
    { 
      key: 'Escape', 
      action: () => {
        setShowFavorites(false);
        setShowHistory(false);
        setShowSavedDocuments(false);
        setShowKeyboardHelp(false);
        setShowProfileModal(false);
      }
    },
  ];

  useKeyboardShortcuts(shortcuts);

  const handleFileValidationError = (errorMessage) => {
    const errorHtml = (
      <div>
        <strong>❌ File Processing Error</strong>
        <p>{errorMessage}</p>
      </div>
    );
    setError(errorHtml);
  };

  const handleResumeProcessed = async (text, fileName) => {
    setResumeText(text);
    
    // Save to recent resumes
    if (text && fileName && isLoggedIn) {
      try {
        await saveRecentResume(fileName, text);
      } catch (err) {
        console.error('Failed to save recent resume:', err);
      }
    }
  };

  const handleJobDescriptionChange = async (text) => {
    setJobDescription(text);
    
    // Save to recent job descriptions (with a title extracted from first line or default)
    if (text && text.length > 50 && isLoggedIn) {
      const firstLine = text.split('\n')[0].trim();
      const title = firstLine.length > 5 && firstLine.length < 100 
        ? firstLine 
        : 'Job Description';
      
      try {
        await saveRecentJobDescription(title, text);
      } catch (err) {
        console.error('Failed to save recent job description:', err);
      }
    }
  };

  const handleSelectResume = (text, fileName) => {
    setResumeText(text);
  };

  const handleSelectJobDescription = (text, title) => {
    setJobDescription(text);
  };

  const handleSelectDocument = (doc) => {
    if (doc.type === 'resume') {
      setResumeText(doc.text);
    } else if (doc.type === 'job_description') {
      setJobDescription(doc.text);
    }
  };

  const handleGenerate = async () => {
    if (!resumeText || !jobDescription) {
      const errorHtml = (
        <div>
          <strong>❌ Missing Required Information</strong>
          <p>Please upload your résumé and enter a job description to continue.</p>
        </div>
      );
      setError(errorHtml);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Step 1: Validate resume
      const resumeValidation = await validateResume(resumeText);
      
      if (!resumeValidation.isValid) {
        setLoading(false);
        
        const errorHtml = (
          <div>
            <strong>❌ Resume Validation Failed</strong>
            <p>{resumeValidation.message}</p>
            <p><strong>Detected type:</strong> {resumeValidation.detectedType}</p>
            <p><strong>Please upload a valid resume/CV containing:</strong></p>
            <ul>
              <li>Personal information</li>
              <li>Work experience or employment history</li>
              <li>Education background</li>
              <li>Skills section</li>
            </ul>
          </div>
        );
        
        setError(errorHtml);
        return;
      }

      // Step 2: Validate job description
      const jobValidation = await validateJobDescription(jobDescription);
      
      if (!jobValidation.isValid) {
        setLoading(false);
        
        const errorHtml = (
          <div>
            <strong>❌ Job Description Validation Failed</strong>
            <p>{jobValidation.message}</p>
            <p><strong>Detected type:</strong> {jobValidation.detectedType}</p>
            <p><strong>Please provide a complete job description including:</strong></p>
            <ul>
              <li>Job title and role</li>
              <li>Key responsibilities</li>
              <li>Required skills and qualifications</li>
            </ul>
          </div>
        );
        
        setError(errorHtml);
        return;
      }

      // Step 3: Continue with generation
      setQuestions([]);
      setMetadata(null);

      // Generate questions and extract skills in parallel
      const [questionsResponse, skillsResponse] = await Promise.all([
        generateInterviewQuestions(resumeText, jobDescription, options),
        extractSkillsFromJob(jobDescription)
      ]);
      
      setQuestions(questionsResponse.questions);
      setMetadata({
        ...questionsResponse.metadata,
        extractedSkills: skillsResponse.skills || []
      });

      // Update user stats
      try {
        console.log('Updating stats with', questionsResponse.questions.length, 'questions');
        const result = await updateStats(questionsResponse.questions.length);
        console.log('Stats updated:', result);
        
        // Refresh user data to show updated stats
        await refreshUser();
        console.log('User refreshed');
      } catch (err) {
        console.error('Failed to update stats:', err);
      }
      
      // Reset filters when new questions are generated
      setFilters({
        difficulty: 'all',
        type: 'all',
        searchTerm: ''
      });
    } catch (err) {
      const errorHtml = (
        <div>
          <strong>❌ Generation Failed</strong>
          <p>{err.message || 'Failed to generate questions. Please try again.'}</p>
          <p>If the problem persists, try:</p>
          <ul>
            <li>Reducing the number of questions</li>
            <li>Simplifying the job description</li>
            <li>Checking your internet connection</li>
          </ul>
        </div>
      );
      setError(errorHtml);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResumeText('');
    setJobDescription('');
    setQuestions([]);
    setMetadata(null);
    setError(null);
    setFilters({
      difficulty: 'all',
      type: 'all',
      searchTerm: ''
    });
    setOptions({
      difficulty: 'mixed',
      interviewType: 'mixed',
      questionCount: 8,
      language: 'English'
    });
  };

  const handleLoadSession = (session) => {
    setQuestions(session.questions);
    setMetadata(session.metadata);
    setResumeText(session.resumeText || '');
    setJobDescription(session.jobDescription || '');
    setFilters({
      difficulty: 'all',
      type: 'all',
      searchTerm: ''
    });
    if (session.metadata) {
      setOptions({
        difficulty: session.metadata.difficulty || 'mixed',
        interviewType: session.metadata.interviewType || 'mixed',
        questionCount: session.metadata.questionCount || 8,
        language: session.metadata.language || 'English'
      });
    }
    setShowHistory(false); // Close history after loading
  };

  // Auth handlers
  const handleOTPSent = (email, type) => {
    setOtpEmail(email);
    setOtpType(type);
    setAuthView('otp');
  };

  const handleOTPVerified = (userData) => {
    // User is now logged in via AuthContext
  };

  const getUserDisplayName = () => {
    if (user?.firstName || user?.lastName) {
      return `${user.firstName} ${user.lastName}`.trim();
    }
    return user?.email?.split('@')[0] || 'User';
  };

  const currentSession = {
    questions,
    metadata,
    resumeText,
    jobDescription
  };

  // Show auth screens if not logged in
  if (!isLoggedIn && !authLoading) {
    if (authView === 'otp') {
      return (
        <OTPVerification
          email={otpEmail}
          type={otpType}
          onVerified={handleOTPVerified}
          onBack={() => setAuthView(otpType === 'signup' ? 'signup' : 'login')}
        />
      );
    }

    if (authView === 'signup') {
      return (
        <Signup
          onSwitchToLogin={() => setAuthView('login')}
          onOTPSent={handleOTPSent}
        />
      );
    }

    return (
      <Login
        onSwitchToSignup={() => setAuthView('signup')}
        onOTPSent={handleOTPSent}
      />
    );
  }

  // Show loading while checking auth
  if (authLoading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading PrepAI...</p>
      </div>
    );
  }

  // Main app interface (for logged-in users)
  return (
    <div className="App">
      <header className="app-header">
        <div className="header-content">
          <div className="header-branding">
            <img src={logo} alt="PrepAI Logo" className="app-logo" />
            <div className="header-text">
              <h1>PrepAI</h1>
              <p className="tagline">Accelerate Your Interview Success</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
              className="user-menu-button"
              onClick={() => setShowProfileModal(true)}
              title="Profile (P)"
            >
              <span>👤</span>
              <span>{getUserDisplayName()}</span>
            </button>
            <DarkModeToggle isDarkMode={isDarkMode} onToggle={toggleDarkMode} />
          </div>
        </div>
      </header>

      <main className="app-main">
        <div className="input-section">
          <FileUpload 
            onFileProcessed={handleResumeProcessed} 
            onValidationError={handleFileValidationError}
            label="Upload Your Resume (PDF, DOCX, TXT)"
            accept=".pdf,.docx,.doc,.txt"
            type="resume"
          />
          <JobDescriptionInput 
            value={jobDescription} 
            onChange={handleJobDescriptionChange} 
          />
          
          {/* Recently Used Section */}
          <RecentlyUsed
            onSelectResume={handleSelectResume}
            onSelectJobDescription={handleSelectJobDescription}
          />
          
          <OptionsPanel options={options} onChange={setOptions} />
          
          <div className="button-group">
            <button 
              className="generate-button" 
              onClick={handleGenerate}
              disabled={loading || !resumeText || !jobDescription}
              title="Generate Questions (G)"
            >
              {loading ? 'Generating...' : '✨ Generate Questions'}
            </button>
            
            {(resumeText || jobDescription || questions.length > 0) && (
              <button 
                className="reset-button" 
                onClick={handleReset}
                title="Reset (R)"
              >
                🔄 Reset
              </button>
            )}
          </div>

          {error && (
            <div className="error-banner">
              {error}
            </div>
          )}
        </div>

        {loading && <LoadingSpinner />}
        
        {/* Action Buttons Row - Always show when logged in */}
        {!loading && (
          <div className="action-buttons-row">
            <button 
              className="action-button favorites-btn"
              onClick={() => setShowFavorites(!showFavorites)}
              title="View Favorites (F)"
            >
              ⭐ Favorites
            </button>
            <button 
              className="action-button saved-docs-btn"
              onClick={() => setShowSavedDocuments(!showSavedDocuments)}
              title="Saved Documents (S)"
            >
              📁 Saved Documents
            </button>
            <button 
              className="action-button history-btn"
              onClick={() => setShowHistory(!showHistory)}
              title="View History (H)"
            >
              📚 History
            </button>
          </div>
        )}

        {/* Show Favorites Panel */}
        {showFavorites && (
          <FavoritesPanel
            isOpen={showFavorites}
            onClose={() => setShowFavorites(false)}
          />
        )}

        {/* Show Saved Documents Panel */}
        {showSavedDocuments && (
          <SavedDocuments
            onSelectDocument={handleSelectDocument}
            onClose={() => setShowSavedDocuments(false)}
          />
        )}

        {/* Show History when button clicked */}
        {showHistory && (
          <SessionManager 
            onLoadSession={handleLoadSession}
            currentSession={currentSession}
          />
        )}
        
        {!loading && questions.length > 0 && !showFavorites && !showHistory && !showSavedDocuments && (
          <>
            <ExportPanel questions={questions} metadata={metadata} />
            
            <SkillsVisualization 
              questions={questions} 
              extractedSkills={metadata?.extractedSkills || []} 
            />
            
            <FilterPanel 
              filters={filters}
              onFilterChange={setFilters}
              questions={questions}
            />
            
            <QuestionsList questions={questions} filters={filters} />
          </>
        )}
      </main>

      <footer className="app-footer">
        <p>PrepAI • Accelerate Your Interview Success</p>
      </footer>

      {/* Modals */}
      <ProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
      />

      <KeyboardShortcutsHelp
        isOpen={showKeyboardHelp}
        onClose={() => setShowKeyboardHelp(false)}
      />

      {/* Keyboard Shortcuts Help Button */}
      <button
        className="shortcuts-help-button"
        onClick={() => setShowKeyboardHelp(true)}
        title="Keyboard Shortcuts (?)"
      >
        ?
      </button>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;