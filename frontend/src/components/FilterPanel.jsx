import React from 'react';

const FilterPanel = ({ filters, onFilterChange, questions }) => {
  const { difficulty, type, searchTerm } = filters;

  // Count questions by difficulty and type
  const counts = {
    easy: questions.filter(q => q.difficulty === 'easy').length,
    medium: questions.filter(q => q.difficulty === 'medium').length,
    hard: questions.filter(q => q.difficulty === 'hard').length,
    technical: questions.filter(q => q.type === 'technical').length,
    behavioral: questions.filter(q => q.type === 'behavioral').length,
    leadership: questions.filter(q => q.type === 'leadership').length,
  };

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>Filter Questions</h3>
      </div>

      <div className="filter-controls">
        {/* Difficulty Filter */}
        <div className="filter-group">
          <label className="filter-label">Difficulty</label>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${difficulty === 'all' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, difficulty: 'all' })}
            >
              All ({questions.length})
            </button>
            <button
              className={`filter-btn difficulty-easy ${difficulty === 'easy' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, difficulty: 'easy' })}
            >
              Easy ({counts.easy})
            </button>
            <button
              className={`filter-btn difficulty-medium ${difficulty === 'medium' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, difficulty: 'medium' })}
            >
              Medium ({counts.medium})
            </button>
            <button
              className={`filter-btn difficulty-hard ${difficulty === 'hard' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, difficulty: 'hard' })}
            >
              Hard ({counts.hard})
            </button>
          </div>
        </div>

        {/* Type Filter */}
        <div className="filter-group">
          <label className="filter-label">Type</label>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${type === 'all' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, type: 'all' })}
            >
              All
            </button>
            <button
              className={`filter-btn ${type === 'technical' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, type: 'technical' })}
            >
              Technical ({counts.technical})
            </button>
            <button
              className={`filter-btn ${type === 'behavioral' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, type: 'behavioral' })}
            >
              Behavioral ({counts.behavioral})
            </button>
            <button
              className={`filter-btn ${type === 'leadership' ? 'active' : ''}`}
              onClick={() => onFilterChange({ ...filters, type: 'leadership' })}
            >
              Leadership ({counts.leadership})
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="filter-group">
          <label className="filter-label">Search Keywords</label>
          <input
            type="text"
            className="search-input"
            placeholder="Search in questions..."
            value={searchTerm}
            onChange={(e) => onFilterChange({ ...filters, searchTerm: e.target.value })}
          />
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;