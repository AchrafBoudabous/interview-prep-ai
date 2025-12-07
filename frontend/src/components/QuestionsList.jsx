import React, { useState, useEffect } from 'react';
import { getFavorites } from '../services/authService';
import QuestionCard from './QuestionCard';
import CustomAlert from './CustomAlert';

const QuestionsList = ({ questions, filters }) => {
  const [favorites, setFavorites] = useState([]);
  const [loadingFavorites, setLoadingFavorites] = useState(true);
  const [alertConfig, setAlertConfig] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'info'
  });

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const data = await getFavorites();
      setFavorites(data.favorites || []);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    } finally {
      setLoadingFavorites(false);
    }
  };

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

  const handleCopyAll = () => {
    const allQA = questions
      .map((q, index) => `Q${index + 1}: ${q.question}\n\nA: ${q.answer}\n\n---\n`)
      .join('\n');
    
    navigator.clipboard.writeText(allQA);
    showAlert('Copied!', 'All questions and answers copied to clipboard', 'success');
  };

  const handleFavoriteToggle = (questionId, isFavorited) => {
    // Reload favorites after toggle
    loadFavorites();
  };

  // Check if a question is favorited
  const isQuestionFavorited = (question) => {
    return favorites.some(fav => fav.question === question);
  };

  // Get questionId if question is favorited
  const getQuestionId = (question) => {
    const fav = favorites.find(fav => fav.question === question);
    return fav ? fav.questionId : null;
  };

  // Filter questions
  const filteredQuestions = questions.filter(q => {
    if (filters.difficulty !== 'all' && q.difficulty !== filters.difficulty) {
      return false;
    }
    if (filters.type !== 'all' && q.type !== filters.type) {
      return false;
    }
    if (filters.searchTerm) {
      const searchLower = filters.searchTerm.toLowerCase();
      return (
        q.question.toLowerCase().includes(searchLower) ||
        q.answer.toLowerCase().includes(searchLower) ||
        (q.skills && q.skills.some(skill => skill.toLowerCase().includes(searchLower)))
      );
    }
    return true;
  });

  if (filteredQuestions.length === 0 && filters.searchTerm) {
    return (
      <div className="questions-list-container">
        <div className="no-results">
          <p>No questions match your search criteria.</p>
          <p>Try adjusting your filters or search term.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="questions-list-container">
        <div className="questions-header">
          <h2>Generated Questions ({filteredQuestions.length})</h2>
          {filteredQuestions.length > 0 && (
            <button onClick={handleCopyAll} className="copy-all-button">
              📋 Copy All
            </button>
          )}
        </div>
        
        {loadingFavorites ? (
          <p>Loading favorites...</p>
        ) : (
          <div className="questions-list">
            {filteredQuestions.map((q, index) => (
              <QuestionCard
                key={index}
                question={q.question}
                answer={q.answer}
                difficulty={q.difficulty}
                type={q.type}
                skills={q.skills}
                number={index + 1}
                questionId={getQuestionId(q.question)}
                isFavorited={isQuestionFavorited(q.question)}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))}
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

export default QuestionsList;