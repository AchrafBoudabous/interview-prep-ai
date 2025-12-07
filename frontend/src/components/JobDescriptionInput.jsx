import React from 'react';

const JobDescriptionInput = ({ value, onChange }) => {
  return (
    <div className="job-description-container">
      <label htmlFor="job-description" className="input-label">
        Job Description
      </label>
      <textarea
        id="job-description"
        className="job-description-textarea"
        placeholder="Paste the job description here..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={8}
      />
    </div>
  );
};

export default JobDescriptionInput;