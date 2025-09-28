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
  Stepper,
  Step,
  StepLabel,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Grid,
  Paper,
  Chip,
  IconButton,
  InputAdornment,
  Alert,
  CircularProgress,
  Avatar,
  Container,
  Fade,
  Slide,
  Zoom
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person,
  Email,
  Phone,
  Lock,
  Business,
  Event,
  Restaurant,
  Hotel,
  Tour,
  PersonAdd,
  ArrowBack,
  ArrowForward,
  Check
} from '@mui/icons-material';

function EnhancedSignUpPage() {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
    contact_number: '',
    // Role-specific fields
    tour_guide: {
      experience_level: 'beginner',
      bio: '',
      languages_spoken: ['English'],
      license_number: '',
      specializations: [],
      hourly_rate: 0
    },
    food_provider: {
      business_name: '',
      description: '',
      cuisine_type: [],
      license_number: '',
      delivery_areas: []
    },
    event_manager: {
      organization_name: '',
      description: '',
      license_number: '',
      event_categories: []
    },
    hotel_manager: {
      hotel_name: '',
      description: '',
      license_number: '',
      facilities: []
    },
    tourist: {
      nationality: '',
      preferred_language: '',
      interests: []
    }
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const steps = ['Basic Information', 'Choose Your Role', 'Additional Details'];

  const roles = [
    { 
      value: 'tourist', 
      label: 'Tourist', 
      description: 'Explore and book amazing tours and experiences',
      icon: <Person className="text-2xl" />,
      color: '#4CAF50'
    },
    { 
      value: 'tour_guide', 
      label: 'Tour Guide', 
      description: 'Share your expertise and guide travelers',
      icon: <Tour className="text-2xl" />,
      color: '#2196F3'
    },
    { 
      value: 'food_provider', 
      label: 'Food Provider', 
      description: 'Offer delicious local cuisine and dining experiences',
      icon: <Restaurant className="text-2xl" />,
      color: '#FF9800'
    },
    { 
      value: 'event_manager', 
      label: 'Event Manager', 
      description: 'Create and manage unforgettable events',
      icon: <Event className="text-2xl" />,
      color: '#9C27B0'
    },
    { 
      value: 'hotel_manager', 
      label: 'Hotel Manager', 
      description: 'Provide comfortable accommodations for travelers',
      icon: <Hotel className="text-2xl" />,
      color: '#607D8B'
    }
  ];

  const experienceLevels = ['beginner', 'intermediate', 'advanced', 'expert'];
  const languages = ['English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Chinese', 'Japanese', 'Arabic', 'Hindi', 'Russian'];
  const cuisineTypes = ['Local', 'International', 'Asian', 'European', 'Mediterranean', 'Fast Food', 'Fine Dining', 'Street Food', 'Vegetarian', 'Vegan'];
  const eventCategories = ['Cultural', 'Adventure', 'Corporate', 'Wedding', 'Festival', 'Sports', 'Educational', 'Music', 'Art', 'Food & Wine'];
  const hotelFacilities = ['WiFi', 'Pool', 'Gym', 'Spa', 'Restaurant', 'Bar', 'Parking', 'Pet Friendly', 'Beach Access', 'Mountain View'];
  const interests = ['Adventure', 'Culture', 'Food', 'Nature', 'History', 'Art', 'Sports', 'Photography', 'Music', 'Shopping'];
  const specializations = ['Historical Tours', 'Adventure Tours', 'Cultural Tours', 'Food Tours', 'Nature Tours', 'Photography Tours', 'City Tours', 'Walking Tours'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      const [roleType, field] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [roleType]: {
          ...prev[roleType],
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
    setError('');
  };

  const handleArrayChange = (roleType, field, value, checked) => {
    setFormData(prev => ({
      ...prev,
      [roleType]: {
        ...prev[roleType],
        [field]: checked
          ? [...(prev[roleType][field] || []), value]
          : (prev[roleType][field] || []).filter(item => item !== value)
      }
    }));
  };

  const validateStep = (step) => {
    switch (step) {
      case 0:
        if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
          setError('Please fill in all required fields');
          return false;
        }
        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          return false;
        }
        return true;
      case 1:
        if (!formData.role) {
          setError('Please select a role');
          return false;
        }
        return true;
      case 2:
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const registrationData = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        primary_role: formData.role,
        contact_number: formData.contact_number,
        roles: {
          [formData.role]: formData[formData.role]
        }
      };

      const result = await register(registrationData);
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.message || 'Registration failed');
      }
    } catch (error) {
      setError('An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Fade in timeout={500}>
            <Box>
              <Typography variant="h5" gutterBottom className="text-gray-800 font-semibold mb-6">
                Let's get started with your basic information
              </Typography>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="name"
                    label="Full Name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Person className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                    className="bg-white"
                  />
                </Grid>
                <Grid item xs={12}>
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
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    name="contact_number"
                    label="Contact Number"
                    value={formData.contact_number}
                    onChange={handleChange}
                    variant="outlined"
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Phone className="text-gray-400" />
                        </InputAdornment>
                      ),
                    }}
                    className="bg-white"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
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
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    name="confirmPassword"
                    label="Confirm Password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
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
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            edge="end"
                          >
                            {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                    className="bg-white"
                  />
                </Grid>
              </Grid>
            </Box>
          </Fade>
        );

      case 1:
        return (
          <Slide direction="left" in timeout={500}>
            <Box>
              <Typography variant="h5" gutterBottom className="text-gray-800 font-semibold mb-6">
                Choose your role on Tovana
              </Typography>
              <Grid container spacing={3}>
                {roles.map((role) => (
                  <Grid item xs={12} sm={6} key={role.value}>
                    <Zoom in timeout={300 + roles.indexOf(role) * 100}>
                      <Paper
                        elevation={formData.role === role.value ? 8 : 2}
                        className={`p-6 cursor-pointer transition-all duration-300 hover:shadow-lg ${
                          formData.role === role.value 
                            ? 'ring-2 ring-blue-500 bg-blue-50' 
                            : 'hover:bg-gray-50'
                        }`}
                        onClick={() => setFormData(prev => ({ ...prev, role: role.value }))}
                      >
                        <Box className="flex items-start space-x-4">
                          <Avatar 
                            sx={{ 
                              bgcolor: role.color,
                              width: 56,
                              height: 56
                            }}
                          >
                            {role.icon}
                          </Avatar>
                          <Box className="flex-1">
                            <Typography variant="h6" className="font-semibold text-gray-800">
                              {role.label}
                            </Typography>
                            <Typography variant="body2" className="text-gray-600 mt-1">
                              {role.description}
                            </Typography>
                            {formData.role === role.value && (
                              <Chip 
                                icon={<Check />}
                                label="Selected"
                                color="primary"
                                size="small"
                                className="mt-2"
                              />
                            )}
                          </Box>
                        </Box>
                      </Paper>
                    </Zoom>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Slide>
        );

      case 2:
        return (
          <Slide direction="left" in timeout={500}>
            <Box>
              <Typography variant="h5" gutterBottom className="text-gray-800 font-semibold mb-6">
                Tell us more about yourself
                {formData.role && (
                  <Chip 
                    label={roles.find(r => r.value === formData.role)?.label}
                    color="primary"
                    className="ml-2"
                  />
                )}
              </Typography>
              {renderRoleSpecificFields()}
            </Box>
          </Slide>
        );

      default:
        return null;
    }
  };

  const renderRoleSpecificFields = () => {
    const role = formData.role;
    if (!role) return null;

    switch (role) {
      case 'tour_guide':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth variant="outlined">
                <InputLabel>Experience Level</InputLabel>
                <Select
                  name="tour_guide.experience_level"
                  value={formData.tour_guide.experience_level}
                  onChange={handleChange}
                  label="Experience Level"
                >
                  {experienceLevels.map(level => (
                    <MenuItem key={level} value={level}>
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="tour_guide.hourly_rate"
                label="Hourly Rate ($)"
                type="number"
                value={formData.tour_guide.hourly_rate}
                onChange={handleChange}
                variant="outlined"
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="tour_guide.bio"
                label="Bio"
                multiline
                rows={3}
                value={formData.tour_guide.bio}
                onChange={handleChange}
                variant="outlined"
                placeholder="Tell us about yourself and your experience..."
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="tour_guide.license_number"
                label="License Number"
                value={formData.tour_guide.license_number}
                onChange={handleChange}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" className="mb-2 font-medium">
                Languages Spoken
              </Typography>
              <FormGroup row>
                {languages.map(lang => (
                  <FormControlLabel
                    key={lang}
                    control={
                      <Checkbox
                        checked={formData.tour_guide.languages_spoken.includes(lang)}
                        onChange={(e) => handleArrayChange('tour_guide', 'languages_spoken', lang, e.target.checked)}
                      />
                    }
                    label={lang}
                    className="mr-4"
                  />
                ))}
              </FormGroup>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" className="mb-2 font-medium">
                Specializations
              </Typography>
              <FormGroup row>
                {specializations.map(spec => (
                  <FormControlLabel
                    key={spec}
                    control={
                      <Checkbox
                        checked={formData.tour_guide.specializations.includes(spec)}
                        onChange={(e) => handleArrayChange('tour_guide', 'specializations', spec, e.target.checked)}
                      />
                    }
                    label={spec}
                    className="mr-4"
                  />
                ))}
              </FormGroup>
            </Grid>
          </Grid>
        );

      case 'food_provider':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="food_provider.business_name"
                label="Business Name"
                value={formData.food_provider.business_name}
                onChange={handleChange}
                variant="outlined"
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="food_provider.license_number"
                label="License Number"
                value={formData.food_provider.license_number}
                onChange={handleChange}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="food_provider.description"
                label="Business Description"
                multiline
                rows={3}
                value={formData.food_provider.description}
                onChange={handleChange}
                variant="outlined"
                placeholder="Describe your food business..."
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" className="mb-2 font-medium">
                Cuisine Types
              </Typography>
              <FormGroup row>
                {cuisineTypes.map(cuisine => (
                  <FormControlLabel
                    key={cuisine}
                    control={
                      <Checkbox
                        checked={formData.food_provider.cuisine_type.includes(cuisine)}
                        onChange={(e) => handleArrayChange('food_provider', 'cuisine_type', cuisine, e.target.checked)}
                      />
                    }
                    label={cuisine}
                    className="mr-4"
                  />
                ))}
              </FormGroup>
            </Grid>
          </Grid>
        );

      case 'event_manager':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="event_manager.organization_name"
                label="Organization Name"
                value={formData.event_manager.organization_name}
                onChange={handleChange}
                variant="outlined"
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="event_manager.license_number"
                label="License Number"
                value={formData.event_manager.license_number}
                onChange={handleChange}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="event_manager.description"
                label="Organization Description"
                multiline
                rows={3}
                value={formData.event_manager.description}
                onChange={handleChange}
                variant="outlined"
                placeholder="Describe your event management services..."
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" className="mb-2 font-medium">
                Event Categories
              </Typography>
              <FormGroup row>
                {eventCategories.map(category => (
                  <FormControlLabel
                    key={category}
                    control={
                      <Checkbox
                        checked={formData.event_manager.event_categories.includes(category)}
                        onChange={(e) => handleArrayChange('event_manager', 'event_categories', category, e.target.checked)}
                      />
                    }
                    label={category}
                    className="mr-4"
                  />
                ))}
              </FormGroup>
            </Grid>
          </Grid>
        );

      case 'hotel_manager':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="hotel_manager.hotel_name"
                label="Hotel Name"
                value={formData.hotel_manager.hotel_name}
                onChange={handleChange}
                variant="outlined"
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="hotel_manager.license_number"
                label="License Number"
                value={formData.hotel_manager.license_number}
                onChange={handleChange}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                name="hotel_manager.description"
                label="Hotel Description"
                multiline
                rows={3}
                value={formData.hotel_manager.description}
                onChange={handleChange}
                variant="outlined"
                placeholder="Describe your hotel..."
              />
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" className="mb-2 font-medium">
                Facilities
              </Typography>
              <FormGroup row>
                {hotelFacilities.map(facility => (
                  <FormControlLabel
                    key={facility}
                    control={
                      <Checkbox
                        checked={formData.hotel_manager.facilities.includes(facility)}
                        onChange={(e) => handleArrayChange('hotel_manager', 'facilities', facility, e.target.checked)}
                      />
                    }
                    label={facility}
                    className="mr-4"
                  />
                ))}
              </FormGroup>
            </Grid>
          </Grid>
        );

      case 'tourist':
        return (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                name="tourist.nationality"
                label="Nationality"
                value={formData.tourist.nationality}
                onChange={handleChange}
                variant="outlined"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth variant="outlined">
                <InputLabel>Preferred Language</InputLabel>
                <Select
                  name="tourist.preferred_language"
                  value={formData.tourist.preferred_language}
                  onChange={handleChange}
                  label="Preferred Language"
                >
                  {languages.map(lang => (
                    <MenuItem key={lang} value={lang}>{lang}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle1" className="mb-2 font-medium">
                Interests
              </Typography>
              <FormGroup row>
                {interests.map(interest => (
                  <FormControlLabel
                    key={interest}
                    control={
                      <Checkbox
                        checked={formData.tourist.interests.includes(interest)}
                        onChange={(e) => handleArrayChange('tourist', 'interests', interest, e.target.checked)}
                      />
                    }
                    label={interest}
                    className="mr-4"
                  />
                ))}
              </FormGroup>
            </Grid>
          </Grid>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <Container maxWidth="md" className="py-8">
        {/* Header */}
        <Box className="text-center mb-8">
          <Avatar 
            sx={{ 
              bgcolor: 'primary.main',
              width: 64,
              height: 64,
              margin: '0 auto',
              mb: 2
            }}
          >
            <PersonAdd className="text-3xl" />
          </Avatar>
          <Typography variant="h3" className="font-bold text-gray-800 mb-2">
            Join Tovana Today
          </Typography>
          <Typography variant="body1" className="text-gray-600">
            Already have an account?{' '}
            <Link
              to="/signin"
              className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              Sign in here
            </Link>
          </Typography>
        </Box>

        {/* Stepper */}
        <Paper elevation={3} className="mb-6 p-4 bg-white/80 backdrop-blur-sm">
          <Stepper activeStep={activeStep} alternativeLabel>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>
        </Paper>

        {/* Main Form Card */}
        <Card elevation={6} className="bg-white/90 backdrop-blur-sm">
          <CardContent className="p-8">
            {error && (
              <Alert severity="error" className="mb-4">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              {renderStepContent(activeStep)}

              {/* Navigation Buttons */}
              <Box className="flex justify-between mt-8">
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  startIcon={<ArrowBack />}
                  variant="outlined"
                  size="large"
                >
                  Back
                </Button>
                
                {activeStep === steps.length - 1 ? (
                  <Button
                    type="submit"
                    variant="contained"
                    size="large"
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : <PersonAdd />}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    variant="contained"
                    size="large"
                    endIcon={<ArrowForward />}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  >
                    Next
                  </Button>
                )}
              </Box>
            </form>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}

export default EnhancedSignUpPage;