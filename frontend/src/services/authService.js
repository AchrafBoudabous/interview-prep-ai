const API_BASE_URL = 'http://localhost:5000/api/auth';

// Helper function to get auth token
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

// Helper function to set auth token
const setAuthToken = (token) => {
  localStorage.setItem('authToken', token);
};

// Helper function to remove auth token
const removeAuthToken = () => {
  localStorage.removeItem('authToken');
};

// Signup - Send OTP to email
export const signup = async (email) => {
  try {
    const response = await fetch(`${API_BASE_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Signup failed');
    }

    return data;
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
};

// Verify OTP after signup
export const verifyOTP = async (email, otp) => {
  try {
    const response = await fetch(`${API_BASE_URL}/verify-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'OTP verification failed');
    }

    // Store token
    if (data.token) {
      setAuthToken(data.token);
    }

    return data;
  } catch (error) {
    console.error('OTP verification error:', error);
    throw error;
  }
};

// Login - Send OTP to email
export const login = async (email) => {
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

// Verify login OTP
export const verifyLoginOTP = async (email, otp) => {
  try {
    const response = await fetch(`${API_BASE_URL}/verify-login-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, otp })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'OTP verification failed');
    }

    // Store token
    if (data.token) {
      setAuthToken(data.token);
    }

    return data;
  } catch (error) {
    console.error('Login OTP verification error:', error);
    throw error;
  }
};

// Get current user profile
export const getProfile = async () => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/me`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get profile');
    }

    return data;
  } catch (error) {
    console.error('Get profile error:', error);
    throw error;
  }
};

// Update user profile
export const updateProfile = async (profileData) => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(profileData)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update profile');
    }

    return data;
  } catch (error) {
    console.error('Update profile error:', error);
    throw error;
  }
};

// Resend OTP
export const resendOTP = async (email) => {
  try {
    const response = await fetch(`${API_BASE_URL}/resend-otp`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to resend OTP');
    }

    return data;
  } catch (error) {
    console.error('Resend OTP error:', error);
    throw error;
  }
};

// Logout
export const logout = () => {
  removeAuthToken();
};

// Check if user is authenticated
export const isAuthenticated = () => {
  return !!getAuthToken();
};

// Save recent resume
export const saveRecentResume = async (name, text) => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/recent-resume`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ name, text })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to save resume');
    }

    return data;
  } catch (error) {
    console.error('Save recent resume error:', error);
    throw error;
  }
};

// Save recent job description
export const saveRecentJobDescription = async (title, text) => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/recent-job`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ title, text })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to save job description');
    }

    return data;
  } catch (error) {
    console.error('Save recent job description error:', error);
    throw error;
  }
};

// Get recent items
export const getRecentItems = async () => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/recent-items`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get recent items');
    }

    return data;
  } catch (error) {
    console.error('Get recent items error:', error);
    throw error;
  }
};

// Add to favorites
export const addToFavorites = async (question) => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(question)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to add to favorites');
    }

    return data;
  } catch (error) {
    console.error('Add to favorites error:', error);
    throw error;
  }
};

// Remove from favorites
export const removeFromFavorites = async (questionId) => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/favorites/${questionId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to remove from favorites');
    }

    return data;
  } catch (error) {
    console.error('Remove from favorites error:', error);
    throw error;
  }
};

// Get favorites
export const getFavorites = async () => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/favorites`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get favorites');
    }

    return data;
  } catch (error) {
    console.error('Get favorites error:', error);
    throw error;
  }
};

// Update user stats
export const updateStats = async (questionsGenerated) => {
  try {
    const token = getAuthToken();

    const response = await fetch(`${API_BASE_URL}/stats`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ questionsGenerated })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update stats');
    }

    return data;
  } catch (error) {
    console.error('Update stats error:', error);
    throw error;
  }
};

// Save a document permanently
// Save a document permanently
export const saveDocument = async (type, name, text, tags = []) => {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/saved-documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ type, name, text, tags })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to save document');
    }

    return data;
  } catch (error) {
    console.error('Save document error:', error);
    throw error;
  }
};

// Get all saved documents
export const getSavedDocuments = async (type = null) => {
  try {
    const token = getAuthToken();
    const params = type ? `?type=${type}` : '';
    
    const response = await fetch(`${API_BASE_URL}/saved-documents${params}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to get saved documents');
    }

    return data;
  } catch (error) {
    console.error('Get saved documents error:', error);
    throw error;
  }
};

// Delete a saved document
export const deleteSavedDocument = async (documentId) => {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/saved-documents/${documentId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete document');
    }

    return data;
  } catch (error) {
    console.error('Delete saved document error:', error);
    throw error;
  }
};

// Update a saved document
export const updateSavedDocument = async (documentId, updates) => {
  try {
    const token = getAuthToken();
    
    const response = await fetch(`${API_BASE_URL}/saved-documents/${documentId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(updates)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Failed to update document');
    }

    return data;
  } catch (error) {
    console.error('Update saved document error:', error);
    throw error;
  }
};

export { getAuthToken, setAuthToken, removeAuthToken };