import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  InputAdornment,
  Alert,
  CircularProgress,
  Avatar,
  Container,
  Fade,
  Paper
} from '@mui/material';
import {
  Email,
  Send,
  ArrowBack,
  VpnKey,
  CheckCircle
} from '@mui/icons-material';

function EnhancedForgotPasswordPage() {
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
        setError(result.message || 'Failed to send reset email');
      }
    } catch (error) {
      setError('An error occurred while sending the reset email');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
        <Container maxWidth="sm" className="py-16">
          <Fade in timeout={800}>
            <Box>
              <Box className="text-center mb-8">
                <Avatar 
                  sx={{ 
                    bgcolor: 'success.main',
                    width: 80,
                    height: 80,
                    margin: '0 auto',
                    mb: 3
                  }}
                >
                  <CheckCircle className="text-4xl" />
                </Avatar>
                <Typography variant="h4" className="font-bold text-gray-800 mb-2">
                  Check Your Email
                </Typography>
                <Typography variant="body1" className="text-gray-600">
                  We've sent a password reset link to your email
                </Typography>
              </Box>

              <Card elevation={8} className="bg-white/95 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <Typography variant="body1" className="text-gray-700 mb-6">
                    We've sent a password reset link to <strong>{email}</strong>. 
                    Please check your inbox and follow the instructions to reset your password.
                  </Typography>

                  <Box className="space-y-4">
                    <Button
                      component={Link}
                      to="/signin"
                      variant="contained"
                      fullWidth
                      size="large"
                      startIcon={<ArrowBack />}
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    >
                      Back to Sign In
                    </Button>

                    <Button
                      onClick={() => {
                        setSuccess(false);
                        setEmail('');
                      }}
                      variant="outlined"
                      fullWidth
                      size="large"
                    >
                      Send Another Email
                    </Button>
                  </Box>

                  <Paper elevation={1} className="mt-6 p-4 bg-blue-50">
                    <Typography variant="body2" className="text-blue-800">
                      <strong>Didn't receive the email?</strong> Check your spam folder or try again with a different email address.
                    </Typography>
                  </Paper>
                </CardContent>
              </Card>
            </Box>
          </Fade>
        </Container>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Container maxWidth="sm" className="py-16">
        <Fade in timeout={800}>
          <Box>
            {/* Header */}
            <Box className="text-center mb-8">
              <Avatar 
                sx={{ 
                  bgcolor: 'primary.main',
                  width: 80,
                  height: 80,
                  margin: '0 auto',
                  mb: 3
                }}
              >
                <VpnKey className="text-4xl" />
              </Avatar>
              <Typography variant="h4" className="font-bold text-gray-800 mb-2">
                Forgot Your Password?
              </Typography>
              <Typography variant="body1" className="text-gray-600">
                No worries! Enter your email and we'll send you a reset link
              </Typography>
            </Box>

            {/* Main Card */}
            <Card elevation={8} className="bg-white/95 backdrop-blur-sm">
              <CardContent className="p-8">
                {error && (
                  <Alert severity="error" className="mb-4">
                    {error}
                  </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <TextField
                    fullWidth
                    name="email"
                    label="Email Address"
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
                          <Email className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                    className="bg-white"
                    helperText="Enter the email address associated with your account"
                  />

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <Send />}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 py-3"
                  >
                    {loading ? 'Sending Reset Link...' : 'Send Reset Link'}
                  </Button>
                </form>

                <Box className="mt-6 text-center">
                  <Button
                    component={Link}
                    to="/signin"
                    variant="text"
                    startIcon={<ArrowBack />}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Back to Sign In
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {/* Help Section */}
            <Paper elevation={2} className="mt-8 p-6 bg-white/80 backdrop-blur-sm">
              <Typography variant="h6" className="text-center mb-3 font-semibold text-gray-800">
                Need Help?
              </Typography>
              <Typography variant="body2" className="text-center text-gray-600">
                If you're still having trouble accessing your account, please contact our support team.
                We're here to help you get back to exploring with Tovana!
              </Typography>
            </Paper>
          </Box>
        </Fade>
      </Container>
    </div>
  );
}

export default EnhancedForgotPasswordPage;