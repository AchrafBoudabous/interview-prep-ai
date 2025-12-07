import React, { useState, useEffect } from 'react';
import { getFavorites } from '../services/authService';
import QuestionCard from './QuestionCard';

const FavoritesPanel = ({ isOpen, onClose }) => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadFavorites();
    }
  }, [isOpen]);

  const loadFavorites = async () => {
    setLoading(true);
    try {
      const data = await getFavorites();
      setFavorites(data.favorites || []);
    } catch (error) {
      console.error('Failed to load favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFavoriteToggle = async (questionId, isFavorited) => {
    if (!isFavorited) {
      // Question was unfavorited, reload the list
      await loadFavorites();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="favorites-panel">
      <div className="favorites-header">
        <h2>⭐ Favorite Questions ({favorites.length})</h2>
        <button className="close-favorites-btn" onClick={onClose}>
          Close
        </button>
      </div>

      {loading ? (
        <div className="loading-container">
          <div className="spinner-small"></div>
          <p>Loading favorites...</p>
        </div>
      ) : favorites.length === 0 ? (
        <div className="no-favorites">
          <p>No favorite questions yet.</p>
          <p>Click the ⭐ icon on any question to add it to favorites!</p>
        </div>
      ) : (
        <div className="questions-list">
          {favorites.map((fav, index) => (
            <QuestionCard
              key={fav.questionId}
              question={fav.question}
              answer={fav.answer}
              difficulty={fav.difficulty}
              type={fav.type}
              skills={fav.skills}
              number={index + 1}
              isFavorited={true}
              questionId={fav.questionId}
              onFavoriteToggle={handleFavoriteToggle}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoritesPanel;