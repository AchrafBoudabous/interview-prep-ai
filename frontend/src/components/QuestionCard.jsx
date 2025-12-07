import React, { useState } from 'react';
import { addToFavorites, removeFromFavorites } from '../services/authService';
import CustomAlert from './CustomAlert';
import FollowUpQuestions from './FollowUpQuestions';
import SimilarQuestions from './SimilarQuestions';
import AnswerEvaluation from './AnswerEvaluation';

const QuestionCard = ({ question, answer, difficulty, type, skills, number, isFavorited, questionId: initialQuestionId, onFavoriteToggle }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isFavorite, setIsFavorite] = useState(isFavorited || false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [questionId, setQuestionId] = useState(initialQuestionId);
  
  // Alert state
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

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

  const handleCopy = () => {
    const text = `Q: ${question}\n\nA: ${answer}`;
    navigator.clipboard.writeText(text);
    showAlert('Copied!', 'Question and answer copied to clipboard', 'success');
  };

  const highlightKeywords = (text) => {
    if (!skills || skills.length === 0) return text;
    
    let highlightedText = text;
    skills.forEach(skill => {
      const regex = new RegExp(`\\b${skill}\\b`, 'gi');
      highlightedText = highlightedText.replace(regex, `<mark>${skill}</mark>`);
    });
    
    return highlightedText;
  };

  const handleFavoriteToggle = async () => {
    setFavoriteLoading(true);
    try {
      if (isFavorite && questionId) {
        // Remove from favorites
        await removeFromFavorites(questionId);
        setIsFavorite(false);
        setQuestionId(null);
        showAlert('Removed', 'Question removed from favorites', 'info');
        if (onFavoriteToggle) onFavoriteToggle(questionId, false);
      } else {
        // Add to favorites
        const result = await addToFavorites({
          question,
          answer,
          difficulty,
          type,
          skills: skills || []
        });
        
        // Get the questionId from the newly added favorite
        const addedQuestion = result.favorites[0];
        setQuestionId(addedQuestion.questionId);
        setIsFavorite(true);
        showAlert('Added!', 'Question added to favorites', 'success');
        if (onFavoriteToggle) onFavoriteToggle(addedQuestion.questionId, true);
      }
    } catch (error) {
      console.error('Favorite toggle error:', error);
      
      // Show user-friendly error message
      if (error.message.includes('already in favorites')) {
        showAlert('Already Favorited', 'This question is already in your favorites!', 'warning');
      } else {
        showAlert('Error', error.message || 'Failed to update favorites', 'error');
      }
    } finally {
      setFavoriteLoading(false);
    }
  };

  return (
    <>
      <div className={`question-card difficulty-${difficulty}`}>
        <div className="question-header" onClick={() => setIsExpanded(!isExpanded)}>
          <div className="question-number">Q{number}</div>
          <div className="question-content">
            <p 
              className="question-text"
              dangerouslySetInnerHTML={{ __html: highlightKeywords(question) }}
            />
            <div className="question-badges">
              <span className={`badge badge-difficulty difficulty-${difficulty}`}>
                {difficulty}
              </span>
              <span className="badge badge-type">
                {type === 'technical' && '💻'}
                {type === 'behavioral' && '🧠'}
                {type === 'leadership' && '👔'}
                {' '}{type}
              </span>
            </div>
          </div>
          <div className="question-actions">
            <button
              className={`favorite-button ${isFavorite ? 'favorited' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                handleFavoriteToggle();
              }}
              disabled={favoriteLoading}
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              {favoriteLoading ? '⏳' : (isFavorite ? '⭐' : '☆')}
            </button>
            <span className="expand-icon">{isExpanded ? '−' : '+'}</span>
          </div>
        </div>
        
        {isExpanded && (
          <div className="answer-section">
            <p className="answer-label">Model Answer:</p>
            <p className="answer-text">{answer}</p>
            
            {skills && skills.length > 0 && (
              <div className="skills-tags">
                <span className="skills-label">Skills:</span>
                {skills.map((skill, idx) => (
                  <span key={idx} className="skill-tag">{skill}</span>
                ))}
              </div>
            )}
            
            <button onClick={handleCopy} className="copy-button">
              📋 Copy Q&A
            </button>

            {/* Enhanced Features */}
            <div className="question-enhancements">
              {/* Answer Evaluation */}
              <AnswerEvaluation 
                question={question}
                modelAnswer={answer}
              />

              {/* Follow-up Questions */}
              <FollowUpQuestions 
                question={question}
                modelAnswer={answer}
              />

              {/* Similar Questions */}
              <SimilarQuestions 
                question={question}
                skills={skills}
                difficulty={difficulty}
                type={type}
              />
            </div>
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
    </>
  );
};

export default QuestionCard;