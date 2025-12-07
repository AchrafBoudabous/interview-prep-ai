import React, { useState, useEffect } from 'react';
import CustomAlert from './CustomAlert';
import CustomConfirm from './CustomConfirm';

const SessionManager = ({ onLoadSession, currentSession }) => {
  const [sessions, setSessions] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  
  // Alert state
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  // Confirm state
  const [confirmConfig, setConfirmConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'warning'
  });

  useEffect(() => {
    loadSessions();
  }, []);

  const showAlert = (title, message, type = 'info') => {
    setAlertConfig({
      isOpen: true,
      title,
      message,
      type
    });
  };

  const closeAlert = () => {
    setAlertConfig(prev => ({ ...prev, isOpen: false }));
  };

  const showConfirm = (title, message, onConfirm, type = 'warning') => {
    setConfirmConfig({
      isOpen: true,
      title,
      message,
      onConfirm,
      type
    });
  };

  const closeConfirm = () => {
    setConfirmConfig(prev => ({ ...prev, isOpen: false }));
  };

  const loadSessions = () => {
    const savedSessions = localStorage.getItem('prepai_sessions');
    if (savedSessions) {
      setSessions(JSON.parse(savedSessions));
    }
  };

  const saveSession = () => {
    if (!currentSession.questions || currentSession.questions.length === 0) {
      showAlert('No Questions', 'Generate questions first before saving a session.', 'warning');
      return;
    }

    const newSession = {
      id: Date.now(),
      questions: currentSession.questions,
      metadata: currentSession.metadata,
      resumeText: currentSession.resumeText,
      jobDescription: currentSession.jobDescription,
      timestamp: new Date().toISOString()
    };

    const updatedSessions = [newSession, ...sessions];
    setSessions(updatedSessions);
    localStorage.setItem('prepai_sessions', JSON.stringify(updatedSessions));
    
    showAlert('Success!', 'Session saved successfully!', 'success');
  };

  const deleteSession = (sessionId) => {
    showConfirm(
      'Delete Session?',
      'Are you sure you want to delete this session? This action cannot be undone.',
      () => {
        const updatedSessions = sessions.filter(s => s.id !== sessionId);
        setSessions(updatedSessions);
        localStorage.setItem('prepai_sessions', JSON.stringify(updatedSessions));
        showAlert('Deleted', 'Session deleted successfully.', 'info');
      },
      'danger'
    );
  };

  const loadSession = (session) => {
    onLoadSession(session);
    showAlert('Loaded!', 'Session loaded successfully!', 'success');
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <>
      <div className="session-manager">
        <div className="session-controls">
          <button onClick={saveSession} className="save-session-btn">
            💾 Save Current Session
          </button>
          <button 
            onClick={() => setShowHistory(!showHistory)} 
            className="view-history-btn"
          >
            {showHistory ? '📚 Hide History' : '📚 View History'}
          </button>
        </div>

        {showHistory && (
          <div className="session-history">
            <h3>Session History ({sessions.length})</h3>
            {sessions.length === 0 ? (
              <p className="no-sessions">No saved sessions yet. Save your current session to access it later!</p>
            ) : (
              <div className="sessions-list">
                {sessions.map((session) => (
                  <div key={session.id} className="session-item">
                    <div className="session-info">
                      <div className="session-meta">
                        <span className="session-date">{formatDate(session.timestamp)}</span>
                        <span className="session-count">
                          {session.questions.length} questions
                        </span>
                      </div>
                      <div className="session-details">
                        {session.metadata?.difficulty && (
                          <span className="session-badge">
                            {session.metadata.difficulty}
                          </span>
                        )}
                        {session.metadata?.interviewType && (
                          <span className="session-badge">
                            {session.metadata.interviewType}
                          </span>
                        )}
                        {session.metadata?.language && (
                          <span className="session-badge">
                            {session.metadata.language}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="session-actions">
                      <button 
                        onClick={() => loadSession(session)} 
                        className="load-btn"
                      >
                        📂 Load
                      </button>
                      <button 
                        onClick={() => deleteSession(session.id)} 
                        className="delete-btn"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Custom Alert */}
      <CustomAlert
        isOpen={alertConfig.isOpen}
        onClose={closeAlert}
        title={alertConfig.title}
        message={alertConfig.message}
        type={alertConfig.type}
      />

      {/* Custom Confirm */}
      <CustomConfirm
        isOpen={confirmConfig.isOpen}
        onClose={closeConfirm}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        type={confirmConfig.type}
        confirmText="Delete"
        cancelText="Cancel"
      />
    </>
  );
};

export default SessionManager;