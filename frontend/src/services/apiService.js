const API_BASE_URL = 'http://localhost:5000/api';

export const generateInterviewQuestions = async (
  resumeText, 
  jobDescription, 
  options = {}
) => {
  try {
    const response = await fetch(`${API_BASE_URL}/generate-questions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        resumeText,
        jobDescription,
        difficulty: options.difficulty || 'mixed',
        interviewType: options.interviewType || 'mixed',
        questionCount: options.questionCount || 8,
        language: options.language || 'English'
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to generate questions');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const extractSkillsFromJob = async (jobDescription) => {
  try {
    const response = await fetch(`${API_BASE_URL}/extract-skills`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jobDescription
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to extract skills');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const validateJobDescription = async (jobDescription) => {
  try {
    const response = await fetch(`${API_BASE_URL}/validate-job-description`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jobDescription
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to validate job description');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

export const validateResume = async (resumeText) => {
  try {
    const response = await fetch(`${API_BASE_URL}/validate-resume`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        resumeText
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to validate resume');
    }

    return data;
  } catch (error) {
    console.error('API Error:', error);
    throw error;
  }
};

// Generate follow-up questions
export const generateFollowUpQuestions = async (question, answer, context = '') => {
  try {
    const response = await fetch(`${API_BASE_URL}/generate-followups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, answer, context })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to generate follow-up questions');
    }

    return data;
  } catch (error) {
    console.error('Generate follow-up questions error:', error);
    throw error;
  }
};

// Generate similar questions
export const generateSimilarQuestions = async (question, skills, difficulty, type) => {
  try {
    const response = await fetch(`${API_BASE_URL}/generate-similar`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, skills, difficulty, type })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to generate similar questions');
    }

    return data;
  } catch (error) {
    console.error('Generate similar questions error:', error);
    throw error;
  }
};

// Evaluate answer
export const evaluateAnswer = async (question, userAnswer, modelAnswer) => {
  try {
    const response = await fetch(`${API_BASE_URL}/evaluate-answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, userAnswer, modelAnswer })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to evaluate answer');
    }

    return data;
  } catch (error) {
    console.error('Evaluate answer error:', error);
    throw error;
  }
};