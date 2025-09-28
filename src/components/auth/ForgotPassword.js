import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaEnvelope, FaHome, FaArrowLeft } from 'react-icons/fa';
import './Auth.css';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { forgotPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await forgotPassword(email);

    if (result.success) {
      setSubmitted(true);
    }
    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <FaHome className="logo-icon" />
            <h1>Check your email</h1>
          </div>
          
          <div className="success-message">
            <div className="success-icon">✉️</div>
            <p>We've sent a password reset link to:</p>
            <p className="email-display">{email}</p>
            <p className="instruction-text">
              Please check your email and click on the link to reset your password.
              The link will expire in 1 hour.
            </p>
          </div>

          <div className="auth-footer">
            <p>Didn't receive the email? Check your spam folder or</p>
            <button 
              className="resend-btn"
              onClick={() => {
                setSubmitted(false);
                setEmail('');
              }}
            >
              Try again
            </button>
          </div>

          <Link to="/login" className="back-link">
            <FaArrowLeft /> Back to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <FaHome className="logo-icon" />
          <h1>Forgot your password?</h1>
          <p className="subtitle">
            Enter your email address and we'll send you a link to reset your password.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <FaEnvelope className="input-icon" />
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="submit-btn"
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send reset link'}
          </button>

          <div className="auth-footer">
            <Link to="/login" className="back-link">
              <FaArrowLeft /> Back to login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;