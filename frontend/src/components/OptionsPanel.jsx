import React from 'react';

const OptionsPanel = ({ options, onChange }) => {
  const { difficulty, interviewType, questionCount, language } = options;

  return (
    <div className="options-panel">
      <h3 className="options-title">Customize Your Questions</h3>
      
      <div className="options-grid">
        {/* Difficulty Level */}
        <div className="option-group">
          <label className="option-label">Difficulty Level</label>
          <select 
            className="option-select"
            value={difficulty}
            onChange={(e) => onChange({ ...options, difficulty: e.target.value })}
          >
            <option value="mixed">Mixed (Default)</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>

        {/* Interview Type */}
        <div className="option-group">
          <label className="option-label">Interview Type</label>
          <select 
            className="option-select"
            value={interviewType}
            onChange={(e) => onChange({ ...options, interviewType: e.target.value })}
          >
            <option value="mixed">Mixed (Default)</option>
            <option value="technical">Technical</option>
            <option value="behavioral">Behavioral</option>
            <option value="leadership">Leadership/Management</option>
          </select>
        </div>

        {/* Question Count */}
        <div className="option-group">
          <label className="option-label">Number of Questions</label>
          <select 
            className="option-select"
            value={questionCount}
            onChange={(e) => onChange({ ...options, questionCount: parseInt(e.target.value) })}
          >
            <option value="5">5 Questions</option>
            <option value="8">8 Questions (Default)</option>
            <option value="10">10 Questions</option>
            <option value="15">15 Questions</option>
          </select>
        </div>

        {/* Language */}
        <div className="option-group">
          <label className="option-label">Language</label>
          <select 
            className="option-select"
            value={language}
            onChange={(e) => onChange({ ...options, language: e.target.value })}
          >
            <option value="English">English</option>
            <option value="Spanish">Spanish (Español)</option>
            <option value="French">French (Français)</option>
            <option value="German">German (Deutsch)</option>
            <option value="Italian">Italian (Italiano)</option>
            <option value="Portuguese">Portuguese (Português)</option>
            <option value="Chinese">Chinese (中文)</option>
            <option value="Japanese">Japanese (日本語)</option>
            <option value="Korean">Korean (한국어)</option>
            <option value="Arabic">Arabic (العربية)</option>
            <option value="Hindi">Hindi (हिन्दी)</option>
            <option value="Russian">Russian (Русский)</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default OptionsPanel;