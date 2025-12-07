import React, { useState, useEffect, useRef } from 'react';
import { verifyOTP, verifyLoginOTP, resendOTP } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import logoImage from '../../assets/logo.png';

const OTPVerification = ({ email, type, onVerified, onBack }) => {
  const { login } = useAuth();
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendTimer, setResendTimer] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    // Focus input on mount
    inputRef.current?.focus();

    // Start countdown timer
    const timer = setInterval(() => {
      setResendTimer((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(value);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let response;
      if (type === 'signup') {
        response = await verifyOTP(email, otp);
      } else {
        response = await verifyLoginOTP(email, otp);
      }

      login(response.user, response.token);
      onVerified(response.user);
    } catch (err) {
      setError(err.message || 'Invalid OTP. Please try again.');
      setOtp('');
      inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!canResend) return;

    setLoading(true);
    setError('');

    try {
      await resendOTP(email);
      setResendTimer(60);
      setCanResend(false);

      const timer = setInterval(() => {
        setResendTimer((prev) => {
          if (prev <= 1) {
            setCanResend(true);
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError(err.message || 'Failed to resend OTP');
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

      <div className="auth-content otp-content">
        <div className="auth-right otp-centered">
          <div className="auth-form-container">
            <div className="otp-back-button" onClick={onBack}>
              <span>←</span> Back
            </div>

            <div className="auth-branding-small">
              <img src={logoImage} alt="PrepAI Logo" className="auth-logo-small" />
            </div>

            <div className="auth-form-header">
              <h2>Verify Your Email</h2>
              <p>We've sent a 6-digit code to</p>
              <p className="otp-email">{email}</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form otp-form">
              <div className="form-group">
                <label htmlFor="otp">Enter OTP Code</label>
                <input
                  ref={inputRef}
                  type="text"
                  id="otp"
                  className="otp-input-large"
                  value={otp}
                  onChange={handleOtpChange}
                  placeholder="000000"
                  disabled={loading}
                  maxLength={6}
                  autoComplete="off"
                  inputMode="numeric"
                  pattern="[0-9]*"
                />
                <div className="otp-input-indicators">
                  {[...Array(6)].map((_, i) => (
                    <div
                      key={i}
                      className={`otp-indicator ${i < otp.length ? 'filled' : ''}`}
                    />
                  ))}
                </div>
              </div>

              {error && <div className="error-message">{error}</div>}

              <button
                type="submit"
                className="auth-submit-button"
                disabled={loading || otp.length !== 6}
              >
                {loading ? (
                  <>
                    <span className="button-spinner"></span>
                    Verifying...
                  </>
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <span className="button-arrow">→</span>
                  </>
                )}
              </button>
            </form>

            <div className="otp-resend-section">
              {canResend ? (
                <button
                  onClick={handleResend}
                  className="resend-link"
                  disabled={loading}
                >
                  Resend OTP
                </button>
              ) : (
                <p className="resend-timer">
                  Resend OTP in <strong>{resendTimer}s</strong>
                </p>
              )}
            </div>

            <p className="auth-privacy-notice">
              Didn't receive the code? Check your spam folder
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OTPVerification;