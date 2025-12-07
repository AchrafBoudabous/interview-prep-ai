import React from 'react';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, fallback }) => {
  const { isLoggedIn, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return fallback || null;
  }

  return children;
};

export default ProtectedRoute;