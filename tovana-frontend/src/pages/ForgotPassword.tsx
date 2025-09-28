import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../contexts/AuthContext';
import { Mail, ArrowLeft } from 'lucide-react';
import './ForgotPassword.css';

interface ForgotPasswordFormData {
  email: string;
}

const schema = yup.object({
  email: yup.string().email('Invalid email format').required('Email is required'),
});

const ForgotPassword: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');
  const { forgotPassword } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: ForgotPasswordFormData) => {
    setIsLoading(true);
    setError('');

    try {
      await forgotPassword(data.email);
      setIsSubmitted(true);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="forgot-password-container">
        <div className="forgot-password-header">
          <div className="forgot-password-title">Forgot password</div>
        </div>
        
        <div className="forgot-password-content">
          <div className="forgot-password-nav">
            <div className="logo">
              <div className="logo-icon">T</div>
              <span>Tovana</span>
            </div>
          </div>

          <div className="forgot-password-form-container">
            <div className="forgot-password-form">
              <div className="success-message">
                <div className="success-icon">✓</div>
                <h1>Check your email</h1>
                <p>We've sent password reset instructions to your email address.</p>
                <p>Please check your inbox and follow the instructions to reset your password.</p>
              </div>

              <div className="form-actions">
                <Link to="/login" className="back-to-login">
                  <ArrowLeft size={16} />
                  Back to Sign in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="forgot-password-container">
      <div className="forgot-password-header">
        <div className="forgot-password-title">Forgot password</div>
      </div>
      
      <div className="forgot-password-content">
        <div className="forgot-password-nav">
          <div className="logo">
            <div className="logo-icon">T</div>
            <span>Tovana</span>
          </div>
        </div>

        <div className="forgot-password-form-container">
          <div className="forgot-password-form">
            <h1 className="forgot-password-form-title">Forgot your password?</h1>
            <p className="forgot-password-description">
              Enter the email address associated with your account
            </p>
            
            {error && <div className="error-message">{error}</div>}
            
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="form-group">
                <div className="input-container">
                  <Mail className="input-icon" size={20} />
                  <input
                    type="email"
                    placeholder="Email"
                    {...register('email')}
                    className={errors.email ? 'error' : ''}
                  />
                </div>
                {errors.email && <span className="field-error">{errors.email.message}</span>}
              </div>

              <button
                type="submit"
                className="send-reset-button"
                disabled={isLoading}
              >
                {isLoading ? 'Sending...' : 'Send reset link'}
              </button>
            </form>

            <div className="remember-password">
              <span>Remember your password? </span>
              <Link to="/login">Sign in</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;