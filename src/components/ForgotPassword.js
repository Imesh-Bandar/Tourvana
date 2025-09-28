import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate password reset - in real app, this would make an API call
    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full">
          <div className="card text-center">
            <div className="mb-6">
              <div className="text-6xl mb-4">📧</div>
              <h2 className="text-3xl font-bold mb-4">
                Check your email
              </h2>
              <p className="text-gray-600">
                We've sent a password reset link to <strong>{email}</strong>
              </p>
            </div>
            
            <div className="text-center">
              <span className="text-gray-600">Didn't receive the email? </span>
              <button 
                onClick={() => setIsSubmitted(false)}
                className="text-link"
              >
                Try again
              </button>
            </div>
            
            <div className="text-center mt-6">
              <Link to="/login" className="text-link">
                ← Back to Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        <div className="card">
          <h2 className="text-3xl font-bold text-center mb-6">
            Forgot your password?
          </h2>
          
          <p className="text-gray-600 text-center mb-6">
            Enter the email address associated with your account.
          </p>
          
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="form-input"
                placeholder="Email"
                required
              />
            </div>
            
            <button type="submit" className="btn btn-primary w-full">
              Send reset link
            </button>
          </form>
          
          <div className="text-center mt-6">
            <span className="text-gray-600">Remember your password? </span>
            <Link to="/login" className="text-link">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;