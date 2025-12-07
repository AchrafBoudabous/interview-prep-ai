import React, { useState } from 'react';
import { evaluateAnswer } from '../services/apiService';

const AnswerEvaluation = ({ question, modelAnswer }) => {
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [error, setError] = useState('');

  const handleEvaluate = async () => {
    if (!userAnswer.trim()) {
      setError('Please enter your answer first');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const result = await evaluateAnswer(question, userAnswer, modelAnswer);
      setEvaluation(result.evaluation);
    } catch (err) {
      setError(err.message || 'Failed to evaluate answer');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUserAnswer('');
    setEvaluation(null);
    setShowInput(false);
    setError('');
  };

  const getScoreColor = (score) => {
    if (score >= 8) return '#28a745';
    if (score >= 6) return '#ffc107';
    if (score >= 4) return '#ff9800';
    return '#dc3545';
  };

  const getScoreEmoji = (score) => {
    if (score >= 9) return '🌟';
    if (score >= 7) return '✅';
    if (score >= 5) return '👍';
    if (score >= 3) return '📝';
    return '💪';
  };

  return (
    <div className="answer-evaluation-section">
      {!showInput && !evaluation ? (
        <button 
          className="evaluate-answer-btn"
          onClick={() => setShowInput(true)}
        >
          📝 Practice & Get Feedback
        </button>
      ) : !evaluation ? (
        <>
          <div className="evaluation-header">
            <h4>📝 Your Answer</h4>
            <button 
              className="collapse-btn"
              onClick={() => setShowInput(false)}
            >
              ✕
            </button>
          </div>
          
          <textarea
            className="answer-textarea"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            placeholder="Type or paste your answer here..."
            rows="8"
          />
          
          {error && <p className="error-text">{error}</p>}
          
          <div className="evaluation-actions">
            <button 
              className="submit-answer-btn"
              onClick={handleEvaluate}
              disabled={loading || !userAnswer.trim()}
            >
              {loading ? '⏳ Evaluating...' : '✨ Get AI Feedback'}
            </button>
            <button 
              className="cancel-answer-btn"
              onClick={() => setShowInput(false)}
            >
              Cancel
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="evaluation-header">
            <h4>📊 Evaluation Results</h4>
            <button 
              className="collapse-btn"
              onClick={handleReset}
            >
              ✕
            </button>
          </div>
          
          <div className="evaluation-results">
            {/* Score */}
            <div className="evaluation-score">
              <div 
                className="score-circle"
                style={{ borderColor: getScoreColor(evaluation.score) }}
              >
                <span className="score-emoji">{getScoreEmoji(evaluation.score)}</span>
                <span 
                  className="score-number"
                  style={{ color: getScoreColor(evaluation.score) }}
                >
                  {evaluation.score}/10
                </span>
                <span className="score-label">{evaluation.scoreLabel}</span>
              </div>
            </div>

            {/* Overall Feedback */}
            <div className="feedback-section">
              <h5>💬 Overall Feedback</h5>
              <p>{evaluation.overallFeedback}</p>
            </div>

            {/* Strengths */}
            {evaluation.strengths && evaluation.strengths.length > 0 && (
              <div className="feedback-section strengths">
                <h5>✅ Strengths</h5>
                <ul>
                  {evaluation.strengths.map((strength, index) => (
                    <li key={index}>{strength}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Areas for Improvement */}
            {evaluation.improvements && evaluation.improvements.length > 0 && (
              <div className="feedback-section improvements">
                <h5>📈 Areas for Improvement</h5>
                <ul>
                  {evaluation.improvements.map((improvement, index) => (
                    <li key={index}>{improvement}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Suggestions */}
            {evaluation.suggestions && (
              <div className="feedback-section suggestions">
                <h5>💡 Suggestions</h5>
                <p>{evaluation.suggestions}</p>
              </div>
            )}

            {/* Your Answer */}
            <div className="feedback-section your-answer">
              <h5>📝 Your Answer</h5>
              <p className="user-answer-display">{userAnswer}</p>
            </div>
          </div>

          <button 
            className="try-again-btn"
            onClick={handleReset}
          >
            🔄 Try Another Answer
          </button>
        </>
      )}
    </div>
  );
};

export default AnswerEvaluation;