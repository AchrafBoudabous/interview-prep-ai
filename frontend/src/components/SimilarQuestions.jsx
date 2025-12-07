import React, { useState } from 'react';
import { generateSimilarQuestions } from '../services/apiService';

const SimilarQuestions = ({ question, skills, difficulty, type }) => {
  const [similarQuestions, setSimilarQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await generateSimilarQuestions(question, skills, difficulty, type);
      setSimilarQuestions(result.similarQuestions || []);
      setExpanded(true);
    } catch (err) {
      setError(err.message || 'Failed to generate similar questions');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (questionText) => {
    navigator.clipboard.writeText(questionText);
  };

  return (
    <div className="similar-questions-section">
      {!expanded ? (
        <button 
          className="generate-similar-btn"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? '⏳ Finding...' : '🔍 Find Similar Questions'}
        </button>
      ) : (
        <>
          <div className="similar-header">
            <h4>🔍 Similar Questions</h4>
            <button 
              className="collapse-btn"
              onClick={() => setExpanded(false)}
            >
              ✕
            </button>
          </div>
          
          {error && <p className="error-text">{error}</p>}
          
          <div className="similar-list">
            {similarQuestions.map((similar, index) => (
              <div key={index} className="similar-item">
                <div className="similar-content">
                  <p className="similar-question">{similar.question}</p>
                  <p className="similar-explanation">
                    <strong>Why similar:</strong> {similar.similarity}
                  </p>
                </div>
                <button 
                  className="copy-similar-btn"
                  onClick={() => handleCopy(similar.question)}
                  title="Copy question"
                >
                  📋
                </button>
              </div>
            ))}
          </div>
          
          <button 
            className="regenerate-similar-btn"
            onClick={handleGenerate}
            disabled={loading}
          >
            🔄 Find More Similar Questions
          </button>
        </>
      )}
    </div>
  );
};

export default SimilarQuestions;