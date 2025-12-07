import React, { useState } from 'react';
import { generateFollowUpQuestions } from '../services/apiService';

const FollowUpQuestions = ({ question, modelAnswer }) => {
  const [followUps, setFollowUps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await generateFollowUpQuestions(question, modelAnswer);
      setFollowUps(result.followUpQuestions || []);
      setExpanded(true);
    } catch (err) {
      setError(err.message || 'Failed to generate follow-up questions');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="followup-questions-section">
      {!expanded ? (
        <button 
          className="generate-followup-btn"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? '⏳ Generating...' : '💡 Generate Follow-up Questions'}
        </button>
      ) : (
        <>
          <div className="followup-header">
            <h4>💡 Follow-up Questions</h4>
            <button 
              className="collapse-btn"
              onClick={() => setExpanded(false)}
            >
              ✕
            </button>
          </div>
          
          {error && <p className="error-text">{error}</p>}
          
          <div className="followup-list">
            {followUps.map((followUp, index) => (
              <div key={index} className="followup-item">
                <div className="followup-number">F{index + 1}</div>
                <div className="followup-content">
                  <p className="followup-question">{followUp.question}</p>
                  <p className="followup-purpose">
                    <strong>Why asked:</strong> {followUp.purpose}
                  </p>
                </div>
              </div>
            ))}
          </div>
          
          <button 
            className="regenerate-followup-btn"
            onClick={handleGenerate}
            disabled={loading}
          >
            🔄 Regenerate Follow-ups
          </button>
        </>
      )}
    </div>
  );
};

export default FollowUpQuestions;