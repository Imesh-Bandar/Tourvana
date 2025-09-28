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
  IconButton,
  InputAdornment,
  Divider,
  Checkbox,
  FormControlLabel,
  CircularProgress,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Email,
  Lock,
  Login as LoginIcon,
  Google,
  Facebook,
  Apple,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { authAPI } from '../services/api';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'rememberMe' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login({
        email: formData.email,
        password: formData.password,
      });

      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        if (formData.rememberMe) {
          localStorage.setItem('rememberMe', 'true');
        }
        navigate('/dashboard');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider: string) => {
    // Implement social login logic here
    console.log(`Login with ${provider}`);
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 50 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: {
      opacity: 1,
      x: 0,
      transition: { duration: 0.3 },
    },
  };

  return (
    <Container maxWidth="sm" className="min-h-screen flex items-center justify-center py-12">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full"
      >
        <Paper className="p-8 glass-morphism shadow-2xl">
          <motion.div variants={itemVariants}>
            <Box className="text-center mb-8">
              <Typography variant="h3" className="gradient-text font-bold mb-2">
                🏝️ Tovana
              </Typography>
              <Typography variant="h5" className="mb-2 font-semibold">
                Welcome Back
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Log in to continue your journey
              </Typography>
            </Box>
          </motion.div>

          <form onSubmit={handleSubmit}>
            <motion.div variants={itemVariants} className="space-y-4">
              <TextField
                fullWidth
                name="email"
                type="email"
                label="Email"
                value={formData.email}
                onChange={handleChange}
                required
                className="bg-white/80 rounded-lg"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email className="text-gray-500" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                name="password"
                type={showPassword ? 'text' : 'password'}
                label="Password"
                value={formData.password}
                onChange={handleChange}
                required
                className="bg-white/80 rounded-lg"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock className="text-gray-500" />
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
              />
            </motion.div>

            <motion.div
              variants={itemVariants}
              className="flex justify-between items-center mt-4 mb-6"
            >
              <FormControlLabel
                control={
                  <Checkbox
                    name="rememberMe"
                    checked={formData.rememberMe}
                    onChange={handleChange}
                    color="primary"
                  />
                }
                label="Remember me"
                className="text-sm"
              />
              <Link
                to="/forgot-password"
                className="text-primary-600 hover:text-primary-700 text-sm font-medium"
              >
                Forgot password?
              </Link>
            </motion.div>

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <Alert severity="error" className="mb-4 animate-fade-in">
                  {error}
                </Alert>
              </motion.div>
            )}

            <motion.div variants={itemVariants}>
              <Button
                type="submit"
                fullWidth
                variant="contained"
                disabled={loading}
                className="py-3 text-lg font-semibold bg-gradient-to-r from-primary-600 to-secondary-600 hover:from-primary-700 hover:to-secondary-700 transform hover:scale-105 transition-all duration-300"
                startIcon={loading ? <CircularProgress size={20} /> : <LoginIcon />}
              >
                {loading ? 'Logging in...' : 'Log In'}
              </Button>
            </motion.div>
          </form>

          <motion.div variants={itemVariants}>
            <Divider className="my-6">
              <Typography variant="body2" color="text.secondary">
                OR
              </Typography>
            </Divider>
          </motion.div>

          <motion.div variants={itemVariants} className="space-y-3">
            <Button
              fullWidth
              variant="outlined"
              onClick={() => handleSocialLogin('google')}
              className="py-2 hover:bg-gray-50 transform hover:scale-105 transition-all duration-300"
              startIcon={<Google className="text-red-500" />}
            >
              Continue with Google
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => handleSocialLogin('facebook')}
              className="py-2 hover:bg-gray-50 transform hover:scale-105 transition-all duration-300"
              startIcon={<Facebook className="text-blue-600" />}
            >
              Continue with Facebook
            </Button>
            <Button
              fullWidth
              variant="outlined"
              onClick={() => handleSocialLogin('apple')}
              className="py-2 hover:bg-gray-50 transform hover:scale-105 transition-all duration-300"
              startIcon={<Apple />}
            >
              Continue with Apple
            </Button>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Divider className="my-6" />
          </motion.div>

          <motion.div variants={itemVariants}>
            <Typography variant="body2" className="text-center">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="text-primary-600 hover:text-primary-700 font-semibold"
              >
                Sign up
              </Link>
            </Typography>
          </motion.div>

          <motion.div variants={itemVariants} className="mt-4">
            <Box className="flex justify-center space-x-4 text-sm">
              <Link
                to="/explore"
                className="text-gray-600 hover:text-gray-800"
              >
                Explore
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                to="/support"
                className="text-gray-600 hover:text-gray-800"
              >
                Support
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                to="/bookings"
                className="text-gray-600 hover:text-gray-800"
              >
                Bookings
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                to="/trips"
                className="text-gray-600 hover:text-gray-800"
              >
                Trips
              </Link>
              <span className="text-gray-400">•</span>
              <Link
                to="/messages"
                className="text-gray-600 hover:text-gray-800"
              >
                Messages
              </Link>
            </Box>
          </motion.div>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default Login;