import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../contexts/AuthContext';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Avatar,
  Container,
  Fade,
  Divider,
  Paper,
  Grid
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Login,
  PersonAdd,
  VpnKey,
  TravelExplore
} from '@mui/icons-material';

function EnhancedSignInPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message || 'Login failed');
      }
    } catch (error) {
      setError('An error occurred during login');
    } finally {
      setLoading(false);
    }
  };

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
                <TravelExplore className="text-4xl" />
              </Avatar>
              <Typography variant="h3" className="font-bold text-gray-800 mb-2">
                Welcome Back to Tovana
              </Typography>
              <Typography variant="body1" className="text-gray-600">
                Sign in to continue your journey
              </Typography>
            </Box>

            {/* Main Login Card */}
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
                    value={formData.email}
                    onChange={handleChange}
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
                  />

                  <TextField
                    fullWidth
                    name="password"
                    label="Password"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Lock className="text-gray-400" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() => setShowPassword(!showPassword)}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    className="bg-white"
                  />

                  <Box className="text-right">
                    <Link
                      to="/forgot-password"
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
                    >
                      Forgot your password?
                    </Link>
                  </Box>

                  <Button
                    type="submit"
                    fullWidth
                    variant="contained"
                    size="large"
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <Login />}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 py-3"
                  >
                    {loading ? 'Signing In...' : 'Sign In'}
                  </Button>
                </form>

                <Divider className="my-6">
                  <Typography variant="body2" className="text-gray-500">
                    or
                  </Typography>
                </Divider>

                <Box className="text-center">
                  <Typography variant="body2" className="text-gray-600 mb-3">
                    Don't have an account?
                  </Typography>
                  <Button
                    component={Link}
                    to="/signup"
                    variant="outlined"
                    fullWidth
                    size="large"
                    startIcon={<PersonAdd />}
                    className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white"
                  >
                    Create Account
                  </Button>
                </Box>
              </CardContent>
            </Card>

            {/* Features Preview */}
            <Paper elevation={2} className="mt-8 p-6 bg-white/80 backdrop-blur-sm">
              <Typography variant="h6" className="text-center mb-4 font-semibold text-gray-800">
                Why Choose Tovana?
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={4} className="text-center">
                  <TravelExplore className="text-blue-600 text-3xl mb-2" />
                  <Typography variant="body2" className="text-gray-600">
                    Discover Amazing Tours
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} className="text-center">
                  <PersonAdd className="text-green-600 text-3xl mb-2" />
                  <Typography variant="body2" className="text-gray-600">
                    Connect with Local Guides
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={4} className="text-center">
                  <VpnKey className="text-purple-600 text-3xl mb-2" />
                  <Typography variant="body2" className="text-gray-600">
                    Secure & Trusted Platform
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          </Box>
        </Fade>
      </Container>
    </div>
  );
}

export default EnhancedSignInPage;