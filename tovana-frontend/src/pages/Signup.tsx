import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Stepper,
  Step,
  StepLabel,
  Alert,
  IconButton,
  InputAdornment,
  Divider,
  Chip,
  Avatar,
  Fade,
  Zoom,
  CircularProgress,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  ArrowBack,
  ArrowForward,
  Check,
  Person,
  Email,
  Lock,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import CustomInput from '../components/CustomInput';
import { vendorConfigs } from '../config/vendorConfig';
import { authAPI } from '../services/api';

const steps = ['Select Account Type', 'Basic Information', 'Vendor Details', 'Review & Submit'];

const Signup: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [selectedVendor, setSelectedVendor] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const { control, handleSubmit, watch, formState: { errors, touchedFields }, getValues, trigger } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      vendorData: {},
    },
  });

  const password = watch('password');

  const handleVendorSelect = (vendorType: string) => {
    setSelectedVendor(vendorType);
    setTimeout(() => setActiveStep(1), 500);
  };

  const handleNext = async () => {
    let fieldsToValidate: string[] = [];
    
    if (activeStep === 1) {
      fieldsToValidate = ['fullName', 'email', 'password', 'confirmPassword'];
    }
    
    const isValid = fieldsToValidate.length === 0 || await trigger(fieldsToValidate as any);
    
    if (isValid) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
    if (activeStep === 1) {
      setSelectedVendor('');
    }
  };

  const onSubmit = async (data: any) => {
    setLoading(true);
    setError('');
    
    try {
      const signupData = {
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        vendorType: selectedVendor,
        vendorSpecificData: data.vendorData,
      };
      
      await authAPI.signup(signupData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderVendorSelection = () => (
    <Fade in={activeStep === 0} timeout={500}>
      <Box>
        <Typography variant="h5" className="text-center mb-8 gradient-text font-bold">
          Choose Your Account Type
        </Typography>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(vendorConfigs).map(([key, config]) => (
            <motion.div
              key={key}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Paper
                className={`p-6 cursor-pointer transition-all duration-300 hover:shadow-2xl ${
                  selectedVendor === key ? 'ring-4 ring-primary-500 bg-primary-50' : 'hover:bg-gray-50'
                }`}
                onClick={() => handleVendorSelect(key)}
                sx={{
                  background: selectedVendor === key 
                    ? `linear-gradient(135deg, ${config.color}20 0%, ${config.color}10 100%)`
                    : 'white',
                }}
              >
                <Box className="text-center space-y-4">
                  <Avatar
                    sx={{
                      bgcolor: config.color,
                      width: 80,
                      height: 80,
                      margin: '0 auto',
                      fontSize: '2.5rem',
                    }}
                  >
                    {config.icon}
                  </Avatar>
                  <Typography variant="h6" className="font-semibold">
                    {config.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {config.description}
                  </Typography>
                  {selectedVendor === key && (
                    <Chip
                      label="Selected"
                      color="primary"
                      icon={<Check />}
                      className="animate-bounce-in"
                    />
                  )}
                </Box>
              </Paper>
            </motion.div>
          ))}
        </div>
      </Box>
    </Fade>
  );

  const renderBasicInfo = () => (
    <Zoom in={activeStep === 1} timeout={500}>
      <Box className="space-y-6">
        <Typography variant="h5" className="text-center mb-6 gradient-text font-bold">
          Basic Information
        </Typography>
        
        <Controller
          name="fullName"
          control={control}
          rules={{
            required: 'Full name is required',
            minLength: { value: 2, message: 'Name must be at least 2 characters' },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Full Name"
              error={!!errors.fullName}
              helperText={errors.fullName?.message}
              className="bg-white/80"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person />
                  </InputAdornment>
                ),
              }}
            />
          )}
        />

        <Controller
          name="email"
          control={control}
          rules={{
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address',
            },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Email"
              type="email"
              error={!!errors.email}
              helperText={errors.email?.message}
              className="bg-white/80"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email />
                  </InputAdornment>
                ),
              }}
            />
          )}
        />

        <Controller
          name="password"
          control={control}
          rules={{
            required: 'Password is required',
            minLength: { value: 8, message: 'Password must be at least 8 characters' },
            pattern: {
              value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
              message: 'Password must contain uppercase, lowercase, number and special character',
            },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Password"
              type={showPassword ? 'text' : 'password'}
              error={!!errors.password}
              helperText={errors.password?.message}
              className="bg-white/80"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}
        />

        <Controller
          name="confirmPassword"
          control={control}
          rules={{
            required: 'Please confirm your password',
            validate: (value) => value === password || 'Passwords do not match',
          }}
          render={({ field }) => (
            <TextField
              {...field}
              fullWidth
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword?.message}
              className="bg-white/80"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          )}
        />
      </Box>
    </Zoom>
  );

  const renderVendorDetails = () => {
    const vendorConfig = vendorConfigs[selectedVendor];
    if (!vendorConfig) return null;

    return (
      <Fade in={activeStep === 2} timeout={500}>
        <Box className="space-y-6">
          <Typography variant="h5" className="text-center mb-6 gradient-text font-bold">
            {vendorConfig.name} Details
          </Typography>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vendorConfig.fields.map((field) => (
              <div key={field.name} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
                <Controller
                  name={`vendorData.${field.name}`}
                  control={control}
                  rules={{
                    required: field.required ? `${field.label} is required` : false,
                    pattern: field.validation?.pattern
                      ? {
                          value: field.validation.pattern,
                          message: field.helperText || `Invalid ${field.label}`,
                        }
                      : undefined,
                    minLength: field.validation?.minLength
                      ? {
                          value: field.validation.minLength,
                          message: `Minimum ${field.validation.minLength} characters`,
                        }
                      : undefined,
                    min: field.validation?.min
                      ? {
                          value: field.validation.min,
                          message: `Minimum value is ${field.validation.min}`,
                        }
                      : undefined,
                  }}
                  render={({ field: controllerField, fieldState }) => (
                    <CustomInput
                      field={field}
                      value={controllerField.value}
                      onChange={controllerField.onChange}
                      error={fieldState.error?.message}
                      touched={fieldState.isTouched}
                    />
                  )}
                />
              </div>
            ))}
          </div>
        </Box>
      </Fade>
    );
  };

  const renderReview = () => {
    const formData = getValues();
    const vendorConfig = vendorConfigs[selectedVendor];

    return (
      <Fade in={activeStep === 3} timeout={500}>
        <Box className="space-y-6">
          <Typography variant="h5" className="text-center mb-6 gradient-text font-bold">
            Review Your Information
          </Typography>
          
          <Paper className="p-6 bg-gray-50">
            <Typography variant="h6" className="mb-4 font-semibold">
              Basic Information
            </Typography>
            <Box className="space-y-2">
              <Typography><strong>Name:</strong> {formData.fullName}</Typography>
              <Typography><strong>Email:</strong> {formData.email}</Typography>
              <Typography><strong>Account Type:</strong> {vendorConfig?.name}</Typography>
            </Box>
          </Paper>

          <Paper className="p-6 bg-gray-50">
            <Typography variant="h6" className="mb-4 font-semibold">
              {vendorConfig?.name} Details
            </Typography>
            <Box className="space-y-2">
              {vendorConfig?.fields.map((field) => {
                const value = formData.vendorData[field.name];
                if (!value) return null;
                
                return (
                  <Typography key={field.name}>
                    <strong>{field.label}:</strong>{' '}
                    {field.type === 'file' ? value.name : 
                     field.type === 'checkbox' ? (value ? 'Yes' : 'No') :
                     field.type === 'select' ? 
                       field.options?.find(opt => opt.value === value)?.label || value :
                       value}
                  </Typography>
                );
              })}
            </Box>
          </Paper>

          {error && (
            <Alert severity="error" className="animate-fade-in">
              {error}
            </Alert>
          )}

          {success && (
            <Alert severity="success" className="animate-fade-in">
              Account created successfully! Redirecting to login...
            </Alert>
          )}
        </Box>
      </Fade>
    );
  };

  const getStepContent = () => {
    switch (activeStep) {
      case 0:
        return renderVendorSelection();
      case 1:
        return renderBasicInfo();
      case 2:
        return renderVendorDetails();
      case 3:
        return renderReview();
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="lg" className="py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Paper className="p-8 glass-morphism">
          <Box className="mb-8">
            <Typography variant="h3" className="text-center mb-2 gradient-text font-bold">
              🏝️ Tovana
            </Typography>
            <Typography variant="subtitle1" className="text-center text-gray-600">
              Create your account and start your journey
            </Typography>
          </Box>

          <Stepper activeStep={activeStep} className="mb-8">
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <form onSubmit={handleSubmit(onSubmit)}>
            <AnimatePresence mode="wait">
              {getStepContent()}
            </AnimatePresence>

            <Box className="mt-8 flex justify-between">
              <Button
                disabled={activeStep === 0}
                onClick={handleBack}
                startIcon={<ArrowBack />}
                variant="outlined"
                className="hover:scale-105 transition-transform"
              >
                Back
              </Button>

              {activeStep === steps.length - 1 ? (
                <Button
                  type="submit"
                  variant="contained"
                  disabled={loading}
                  className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:scale-105 transition-transform"
                  endIcon={loading ? <CircularProgress size={20} /> : <Check />}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  variant="contained"
                  disabled={activeStep === 0 && !selectedVendor}
                  className="bg-gradient-to-r from-primary-600 to-secondary-600 hover:scale-105 transition-transform"
                  endIcon={<ArrowForward />}
                >
                  Next
                </Button>
              )}
            </Box>
          </form>

          <Divider className="my-6" />

          <Typography variant="body2" className="text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 hover:text-primary-700 font-semibold">
              Log in
            </Link>
          </Typography>
        </Paper>
      </motion.div>
    </Container>
  );
};

export default Signup;