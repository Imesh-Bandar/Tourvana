import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Fade,
  Divider,
  Chip,
  Button,
  Grid
} from '@mui/material';
import {
  Person as PersonIcon,
  Business as BusinessIcon,
  Hotel as HotelIcon,
  Event as EventIcon,
  DirectionsWalk as GuideIcon
} from '@mui/icons-material';
import RoleSelector from './RoleSelector';
import VendorFormFields from './VendorFormFields';
import CustomButton from './CustomButton';
import { validateForm } from '../../../utils/validation';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const steps = ['Select Role', 'Personal Information', 'Complete Registration'];

const VendorRegistrationForm = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedRole, setSelectedRole] = useState('');
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    // Role-specific fields will be added dynamically
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const roleIcons = {
    'tourist': <PersonIcon sx={{ fontSize: 40 }} />,
    'food-provider': <BusinessIcon sx={{ fontSize: 40 }} />,
    'hotel-manager': <HotelIcon sx={{ fontSize: 40 }} />,
    'event-provider': <EventIcon sx={{ fontSize: 40 }} />,
    'tour-guide': <GuideIcon sx={{ fontSize: 40 }} />
  };

  const roleDescriptions = {
    'tourist': 'Explore destinations and book services',
    'food-provider': 'Offer food services and packages',
    'hotel-manager': 'Manage hotel bookings and services',
    'event-provider': 'Organize and manage events',
    'tour-guide': 'Provide guided tours and experiences'
  };

  const handleRoleSelect = (role) => {
    setSelectedRole(role);
    setErrors({});
    setError('');
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else if (type === 'date') {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    setError('');
  };

  const handleNext = () => {
    if (activeStep === 0) {
      if (!selectedRole) {
        setError('Please select a role to continue');
        return;
      }
      setError('');
      setActiveStep(1);
    } else if (activeStep === 1) {
      const validation = validateForm(formData, selectedRole);
      if (!validation.isValid) {
        setErrors(validation.errors);
        setError('Please fix the errors below');
        return;
      }
      setErrors({});
      setError('');
      setActiveStep(2);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
    setError('');
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const validation = validateForm(formData, selectedRole);
      if (!validation.isValid) {
        setErrors(validation.errors);
        setError('Please fix the errors below');
        setLoading(false);
        return;
      }

      // Prepare registration data
      const registrationData = {
        name: formData.fullName,
        email: formData.email,
        password: formData.password,
        role: selectedRole,
        contact_number: formData.phone,
        ...formData
      };

      // Remove confirmPassword from the data
      delete registrationData.confirmPassword;

      const result = await register(registrationData);
      
      if (result.success) {
        setSuccess('Account created successfully! Redirecting...');
        setTimeout(() => {
          navigate('/dashboard');
        }, 2000);
      } else {
        setError(result.message || 'Registration failed. Please try again.');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError('An error occurred during registration. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 3 }}>
            <RoleSelector
              selectedRole={selectedRole}
              onRoleSelect={handleRoleSelect}
              error={error}
            />
          </Box>
        );

      case 1:
        return (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Personal Information
            </Typography>
            <VendorFormFields
              role={selectedRole}
              formData={formData}
              handleChange={handleChange}
              errors={errors}
            />
          </Box>
        );

      case 2:
        return (
          <Box sx={{ mt: 3 }}>
            <Typography variant="h6" gutterBottom>
              Account Security
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box sx={{ p: 3, bgcolor: 'grey.50', borderRadius: 2 }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item>
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: '50%',
                        bgcolor: 'primary.main',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white'
                      }}
                    >
                      {roleIcons[selectedRole]}
                    </Box>
                  </Grid>
                  <Grid item xs>
                    <Typography variant="h6" gutterBottom>
                      {selectedRole.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {roleDescriptions[selectedRole]}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>
              
              <Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Email: {formData.email}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Name: {formData.fullName}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Phone: {formData.phone}
                </Typography>
              </Box>
              
              <Divider />
              
              <Typography variant="body2" color="text.secondary">
                By creating an account, you agree to our Terms of Service and Privacy Policy.
                Your account will be reviewed and approved by our team before you can start using the platform.
              </Typography>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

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
      <Container maxWidth="md">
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
                Create your account
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Join Tovana and start your journey
              </Typography>
            </Box>

            {/* Progress Stepper */}
            <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            {/* Error/Success Messages */}
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}
            {success && (
              <Alert severity="success" sx={{ mb: 3 }}>
                {success}
              </Alert>
            )}

            {/* Form Content */}
            <form onSubmit={handleSubmit}>
              {renderStepContent(activeStep)}

              {/* Navigation Buttons */}
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <CustomButton
                  variant="outlined"
                  onClick={handleBack}
                  disabled={activeStep === 0}
                  fullWidth={false}
                  sx={{ minWidth: 120 }}
                >
                  Back
                </CustomButton>

                {activeStep === steps.length - 1 ? (
                  <CustomButton
                    type="submit"
                    loading={loading}
                    fullWidth={false}
                    sx={{ minWidth: 120 }}
                  >
                    Create Account
                  </CustomButton>
                ) : (
                  <CustomButton
                    onClick={handleNext}
                    fullWidth={false}
                    sx={{ minWidth: 120 }}
                  >
                    Next
                  </CustomButton>
                )}
              </Box>
            </form>

            {/* Sign In Link */}
            <Box sx={{ textAlign: 'center', mt: 3 }}>
              <Typography variant="body2" color="text.secondary">
                Already have an account?{' '}
                <Button
                  component="a"
                  href="/signin"
                  sx={{
                    color: '#667eea',
                    textDecoration: 'none',
                    fontWeight: 600,
                    textTransform: 'none'
                  }}
                >
                  Sign in here
                </Button>
              </Typography>
            </Box>
          </Paper>
        </Fade>
      </Container>
    </Box>
  );
};

export default VendorRegistrationForm;