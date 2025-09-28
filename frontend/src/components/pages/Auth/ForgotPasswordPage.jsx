import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  InputAdornment,
  Alert,
  Fade,
  Divider,
  Chip
} from '@mui/material';
import {
  Email,
  ArrowBack,
  CheckCircle,
  Send
} from '@mui/icons-material';
import { useAuth } from '../../../contexts/AuthContext';
import CustomButton from '../../common/Forms/CustomButton';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await forgotPassword(email);
      
      if (result.success) {
        setSuccess(true);
      } else {
        setError(result.message || 'Failed to send reset email. Please try again.');
      }
    } catch (error) {
      console.error('Forgot password error:', error);
      setError('An error occurred while sending reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = () => {
    setSuccess(false);
    setEmail('');
    setError('');
  };

  if (success) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          display: 'flex',
          alignItems: 'center',
          py: 4
        }}
      >
        <Container maxWidth="sm">
          <Fade in timeout={500}>
            <Paper
              elevation={24}
              sx={{
                p: 4,
                borderRadius: 3,
                background: 'rgba(255, 255, 255, 0.95)',
                backdropFilter: 'blur(10px)',
                textAlign: 'center'
              }}
            >
              <Box sx={{ mb: 4 }}>
                <Box
                  sx={{
                    width: 80,
                    height: 80,
                    borderRadius: '50%',
                    bgcolor: 'success.light',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mx: 'auto',
                    mb: 3
                  }}
                >
                  <CheckCircle sx={{ fontSize: 40, color: 'success.main' }} />
                </Box>
                
                <Typography
                  variant="h4"
                  component="h1"
                  gutterBottom
                  sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent'
                  }}
                >
                  Check Your Email
                </Typography>
                
                <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                  We've sent a password reset link to:
                </Typography>
                
                <Chip
                  label={email}
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 3, fontWeight: 600 }}
                />
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                  Click the link in the email to reset your password. If you don't see the email, 
                  check your spam folder or try again.
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <CustomButton
                  component={Link}
                  to="/signin"
                  variant="contained"
                  startIcon={<ArrowBack />}
                >
                  Back to Sign In
                </CustomButton>
                
                <CustomButton
                  onClick={handleResendEmail}
                  variant="outlined"
                  startIcon={<Send />}
                >
                  Send Another Email
                </CustomButton>
              </Box>
            </Paper>
          </Fade>
        </Container>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        py: 4
      }}
    >
      <Container maxWidth="sm">
        <Fade in timeout={500}>
          <Paper
            elevation={24}
            sx={{
              p: 4,
              borderRadius: 3,
              background: 'rgba(255, 255, 255, 0.95)',
              backdropFilter: 'blur(10px)'
            }}
          >
            {/* Header */}
            <Box sx={{ textAlign: 'center', mb: 4 }}>
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mx: 'auto',
                  mb: 3
                }}
              >
                <Email sx={{ fontSize: 30, color: 'white' }} />
              </Box>
              
              <Typography
                variant="h4"
                component="h1"
                gutterBottom
                sx={{
                  fontWeight: 700,
                  background: 'linear-gradient(45deg, #667eea 30%, #764ba2 90%)',
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}
              >
                Forgot your password?
              </Typography>
              
              <Typography variant="body1" color="text.secondary">
                Enter the email address associated with your account
              </Typography>
            </Box>

            {/* Error Message */}
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            {/* Reset Form */}
            <form onSubmit={handleSubmit}>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <TextField
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  required
                  variant="outlined"
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Email color="action" />
                      </InputAdornment>
                    ),
                  }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                    }
                  }}
                />

                <CustomButton
                  type="submit"
                  loading={loading}
                  variant="contained"
                  size="large"
                  startIcon={<Send />}
                >
                  Send Reset Link
                </CustomButton>
              </Box>
            </form>

            <Divider sx={{ my: 3 }}>
              <Chip label="or" size="small" />
            </Divider>

            {/* Back to Sign In */}
            <CustomButton
              component={Link}
              to="/signin"
              variant="outlined"
              startIcon={<ArrowBack />}
              fullWidth
            >
              Remember your password? Sign in
            </CustomButton>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};

export default ForgotPasswordPage;