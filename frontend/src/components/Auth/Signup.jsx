import React, { useState } from 'react';
import { signup } from '../../services/authService';
import logoImage from '../../assets/logo.png';

const Signup = ({ onSwitchToLogin, onOTPSent }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);

    try {
      await signup(email);
      onOTPSent(email, 'signup');
    } catch (err) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <div className="auth-content">
        <div className="auth-left">
          <div className="auth-branding">
            <img src={logoImage} alt="PrepAI Logo" className="auth-logo" />
            <h1 className="auth-brand-title">PrepAI</h1>
            <p className="auth-tagline">Accelerate Your Interview Success</p>
          </div>

          <div className="auth-features">
            <div className="feature-item">
              <div className="feature-icon">🚀</div>
              <div className="feature-text">
                <h3>Get Started in Seconds</h3>
                <p>No password needed. Just enter your email and start preparing</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">💼</div>
              <div className="feature-text">
                <h3>Tailored to Your Goals</h3>
                <p>Upload your resume and job description for personalized questions</p>
              </div>
            </div>

            <div className="feature-item">
              <div className="feature-icon">🎓</div>
              <div className="feature-text">
                <h3>Learn from Experts</h3>
                <p>AI-powered insights based on thousands of successful interviews</p>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-container">
            <div className="auth-form-header">
              <h2>Create Your Account</h2>
              <p>Start your journey to interview success today</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <div className="input-wrapper">
                  <span className="input-icon">📧</span>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="button-spinner"></span>
                    Creating Account...
                  </>
                ) : (
                  <>
                    <span>Get Started Free</span>
                    <span className="button-arrow">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="auth-divider">
              <span>Already have an account?</span>
            </div>

            <button
              onClick={onSwitchToLogin}
              className="auth-switch-button"
              disabled={loading}
            >
              Sign in instead
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;