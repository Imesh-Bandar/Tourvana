import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Alert,
  InputAdornment,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Email,
  ArrowBack,
  Send,
  VpnKey,
  CheckCircle,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { authAPI } from '../services/api';

const steps = ['Enter Email', 'Verify Code', 'Reset Password'];

const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [email, setEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      await authAPI.forgotPassword({ email });
      setSuccess('Verification code sent to your email!');
      setTimeout(() => {
        setActiveStep(1);
        setSuccess('');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Simulate code verification
    setTimeout(() => {
      if (verificationCode.length === 6) {
        setActiveStep(2);
      } else {
        setError('Invalid verification code');
      }
      setLoading(false);
    }, 1500);
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await authAPI.resetPassword(verificationCode, newPassword);
      setSuccess('Password reset successfully!');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <motion.form
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            onSubmit={handleEmailSubmit}
            className="space-y-6"
          >
            <Box className="text-center mb-6">
              <Email className="text-6xl text-primary-600 mb-4" />
              <Typography variant="h5" className="font-semibold mb-2">
                Forgot Your Password?
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enter your email address and we'll send you a verification code
              </Typography>
            </Box>

            <TextField
              fullWidth
              type="email"
              label="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="bg-white/80"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email />
                  </InputAdornment>
                ),
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading || !email}
              className="py-3 bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700"
              endIcon={loading ? <CircularProgress size={20} /> : <Send />}
            >
              {loading ? 'Sending...' : 'Send Verification Code'}
            </Button>
          </motion.form>
        );

      case 1:
        return (
          <motion.form
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            onSubmit={handleCodeVerification}
            className="space-y-6"
          >
            <Box className="text-center mb-6">
              <VpnKey className="text-6xl text-primary-600 mb-4" />
              <Typography variant="h5" className="font-semibold mb-2">
                Enter Verification Code
              </Typography>
              <Typography variant="body2" color="text.secondary">
                We sent a 6-digit code to {email}
              </Typography>
            </Box>

            <TextField
              fullWidth
              label="Verification Code"
              value={verificationCode}
              onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              required
              placeholder="000000"
              className="bg-white/80"
              inputProps={{
                maxLength: 6,
                style: { textAlign: 'center', fontSize: '1.5rem', letterSpacing: '0.5rem' },
              }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading || verificationCode.length !== 6}
              className="py-3 bg-gradient-to-r from-primary-600 to-secondary-600"
              endIcon={loading && <CircularProgress size={20} />}
            >
              {loading ? 'Verifying...' : 'Verify Code'}
            </Button>

            <Button
              fullWidth
              variant="text"
              onClick={() => handleEmailSubmit(new Event('submit') as any)}
              disabled={loading}
              className="text-primary-600"
            >
              Resend Code
            </Button>
          </motion.form>
        );

      case 2:
        return (
          <motion.form
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            onSubmit={handlePasswordReset}
            className="space-y-6"
          >
            <Box className="text-center mb-6">
              <CheckCircle className="text-6xl text-green-600 mb-4" />
              <Typography variant="h5" className="font-semibold mb-2">
                Reset Your Password
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Enter your new password below
              </Typography>
            </Box>

            <TextField
              fullWidth
              type="password"
              label="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="bg-white/80"
              helperText="At least 8 characters with uppercase, lowercase, number and special character"
            />

            <TextField
              fullWidth
              type="password"
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="bg-white/80"
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              disabled={loading || !newPassword || !confirmPassword}
              className="py-3 bg-gradient-to-r from-primary-600 to-secondary-600"
              endIcon={loading && <CircularProgress size={20} />}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </Button>
          </motion.form>
        );

      default:
        return null;
    }
  };

  return (
    <Container maxWidth="sm" className="min-h-screen flex items-center justify-center py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full"
      >
        <Paper className="p-8 glass-morphism shadow-2xl">
          <Box className="mb-6">
            <Typography variant="h3" className="text-center gradient-text font-bold mb-6">
              🏝️ Tovana
            </Typography>
            
            <Stepper activeStep={activeStep} className="mb-6">
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {error && (
            <Alert severity="error" className="mb-4 animate-fade-in">
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" className="mb-4 animate-fade-in">
              {success}
            </Alert>
          )}

          <AnimatePresence mode="wait">
            {renderStepContent()}
          </AnimatePresence>

          <Box className="mt-6 flex justify-center">
            <Button
              startIcon={<ArrowBack />}
              onClick={() => navigate('/login')}
              className="text-gray-600 hover:text-gray-800"
            >
              Back to Login
            </Button>
          </Box>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default ForgotPassword;