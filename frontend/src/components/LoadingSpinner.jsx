import React from 'react';

const LoadingSpinner = () => {
  return (
    <div className="loading-container">
      <div className="spinner"></div>
      <p className="loading-text">Processing your request...</p>
      <p className="loading-subtext">Step 1: Validating resume and job description</p>
      <p className="loading-subtext">Step 2: Extracting key skills from job posting</p>
      <p className="loading-subtext">Step 3: Generating targeted interview questions</p>
      <p className="loading-subtext">This may take 25-35 seconds</p>
    </div>
  );
};

export default LoadingSpinner;