import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuth } from '../contexts/AuthContext';
import { User, MapPin, Utensils, Calendar, Building, Users } from 'lucide-react';
import './Signup.css';

interface SignupFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  contact_number: string;
  role: string;
  // Role-specific fields
  tour_guide?: {
    languages: string[];
    experience_years: number;
    specialties: string[];
    bio: string;
    hourly_rate: number;
  };
  food_provider?: {
    restaurant_name: string;
    cuisine_types: string[];
    delivery_radius: number;
    operating_hours: string;
    license_number: string;
  };
  event_manager?: {
    company_name: string;
    event_types: string[];
    experience_years: number;
    portfolio_url: string;
    capacity_limit: number;
  };
  hotel_manager?: {
    hotel_name: string;
    star_rating: number;
    total_rooms: number;
    amenities: string[];
    license_number: string;
  };
  tourist?: {
    interests: string[];
    travel_preferences: string[];
    emergency_contact: string;
  };
}

const roleSchema = yup.object({
  name: yup.string().required('Full name is required'),
  email: yup.string().email('Invalid email format').required('Email is required'),
  password: yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
  confirmPassword: yup.string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
  contact_number: yup.string().required('Contact number is required'),
  role: yup.string().required('Please select a role'),
});

const Signup: React.FC = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<SignupFormData>({
    resolver: yupResolver(roleSchema),
  });

  const roles = [
    { id: 'tourist', name: 'Tourist', icon: Users, description: 'Explore and book travel experiences' },
    { id: 'food_provider', name: 'Food Provider', icon: Utensils, description: 'Offer food services and packages' },
    { id: 'hotel_manager', name: 'Hotel Manager', icon: Building, description: 'Manage hotel accommodations' },
    { id: 'event_provider', name: 'Event Provider', icon: Calendar, description: 'Organize and manage events' },
    { id: 'tour_guide', name: 'Tour Guide', icon: MapPin, description: 'Provide guided tours and experiences' },
  ];

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    setValue('role', roleId);
    setCurrentStep(2);
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    setError('');

    try {
      // Prepare role-specific data
      const roleData = {
        ...data,
        [selectedRole]: data[selectedRole as keyof SignupFormData] || {},
      };

      await registerUser(roleData);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderRoleSelection = () => (
    <div className="role-selection">
      <h2>Select Your Role</h2>
      <p>Choose the role that best describes you</p>
      <div className="role-grid">
        {roles.map((role) => {
          const IconComponent = role.icon;
          return (
            <button
              key={role.id}
              type="button"
              className={`role-card ${selectedRole === role.id ? 'selected' : ''}`}
              onClick={() => handleRoleSelect(role.id)}
            >
              <IconComponent size={32} />
              <h3>{role.name}</h3>
              <p>{role.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );

  const renderBasicInfo = () => (
    <div className="basic-info">
      <h2>Basic Information</h2>
      <p>Tell us about yourself</p>
      
      <div className="form-group">
        <label htmlFor="name">Full Name</label>
        <input
          type="text"
          id="name"
          placeholder="Full name"
          {...register('name')}
          className={errors.name ? 'error' : ''}
        />
        {errors.name && <span className="field-error">{errors.name.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          placeholder="Email"
          {...register('email')}
          className={errors.email ? 'error' : ''}
        />
        {errors.email && <span className="field-error">{errors.email.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="contact_number">Contact Number</label>
        <input
          type="tel"
          id="contact_number"
          placeholder="Contact number"
          {...register('contact_number')}
          className={errors.contact_number ? 'error' : ''}
        />
        {errors.contact_number && <span className="field-error">{errors.contact_number.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          placeholder="Password"
          {...register('password')}
          className={errors.password ? 'error' : ''}
        />
        {errors.password && <span className="field-error">{errors.password.message}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="confirmPassword">Confirm Password</label>
        <input
          type="password"
          id="confirmPassword"
          placeholder="Confirm password"
          {...register('confirmPassword')}
          className={errors.confirmPassword ? 'error' : ''}
        />
        {errors.confirmPassword && <span className="field-error">{errors.confirmPassword.message}</span>}
      </div>
    </div>
  );

  const renderRoleSpecificInfo = () => {
    switch (selectedRole) {
      case 'tour_guide':
        return (
          <div className="role-specific-info">
            <h2>Tour Guide Information</h2>
            <p>Tell us about your tour guide experience</p>
            
            <div className="form-group">
              <label htmlFor="languages">Languages (comma-separated)</label>
              <input
                type="text"
                id="languages"
                placeholder="English, Spanish, French"
                {...register('tour_guide.languages')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="experience_years">Years of Experience</label>
              <input
                type="number"
                id="experience_years"
                placeholder="5"
                {...register('tour_guide.experience_years')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="specialties">Specialties (comma-separated)</label>
              <input
                type="text"
                id="specialties"
                placeholder="Historical tours, Nature walks, Cultural experiences"
                {...register('tour_guide.specialties')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                placeholder="Tell us about yourself and your experience..."
                rows={4}
                {...register('tour_guide.bio')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="hourly_rate">Hourly Rate ($)</label>
              <input
                type="number"
                id="hourly_rate"
                placeholder="50"
                {...register('tour_guide.hourly_rate')}
              />
            </div>
          </div>
        );

      case 'food_provider':
        return (
          <div className="role-specific-info">
            <h2>Food Provider Information</h2>
            <p>Tell us about your food business</p>
            
            <div className="form-group">
              <label htmlFor="restaurant_name">Restaurant Name</label>
              <input
                type="text"
                id="restaurant_name"
                placeholder="Restaurant name"
                {...register('food_provider.restaurant_name')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="cuisine_types">Cuisine Types (comma-separated)</label>
              <input
                type="text"
                id="cuisine_types"
                placeholder="Italian, Chinese, Mexican"
                {...register('food_provider.cuisine_types')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="delivery_radius">Delivery Radius (km)</label>
              <input
                type="number"
                id="delivery_radius"
                placeholder="10"
                {...register('food_provider.delivery_radius')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="operating_hours">Operating Hours</label>
              <input
                type="text"
                id="operating_hours"
                placeholder="9:00 AM - 10:00 PM"
                {...register('food_provider.operating_hours')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="license_number">License Number</label>
              <input
                type="text"
                id="license_number"
                placeholder="License number"
                {...register('food_provider.license_number')}
              />
            </div>
          </div>
        );

      case 'event_provider':
        return (
          <div className="role-specific-info">
            <h2>Event Manager Information</h2>
            <p>Tell us about your event management business</p>
            
            <div className="form-group">
              <label htmlFor="company_name">Company Name</label>
              <input
                type="text"
                id="company_name"
                placeholder="Company name"
                {...register('event_manager.company_name')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="event_types">Event Types (comma-separated)</label>
              <input
                type="text"
                id="event_types"
                placeholder="Weddings, Corporate events, Parties"
                {...register('event_manager.event_types')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="experience_years">Years of Experience</label>
              <input
                type="number"
                id="experience_years"
                placeholder="3"
                {...register('event_manager.experience_years')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="portfolio_url">Portfolio URL</label>
              <input
                type="url"
                id="portfolio_url"
                placeholder="https://yourportfolio.com"
                {...register('event_manager.portfolio_url')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="capacity_limit">Maximum Event Capacity</label>
              <input
                type="number"
                id="capacity_limit"
                placeholder="500"
                {...register('event_manager.capacity_limit')}
              />
            </div>
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="role-specific-info">
            <h2>Hotel Manager Information</h2>
            <p>Tell us about your hotel</p>
            
            <div className="form-group">
              <label htmlFor="hotel_name">Hotel Name</label>
              <input
                type="text"
                id="hotel_name"
                placeholder="Hotel name"
                {...register('hotel_manager.hotel_name')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="star_rating">Star Rating</label>
              <select id="star_rating" {...register('hotel_manager.star_rating')}>
                <option value="">Select rating</option>
                <option value="1">1 Star</option>
                <option value="2">2 Stars</option>
                <option value="3">3 Stars</option>
                <option value="4">4 Stars</option>
                <option value="5">5 Stars</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="total_rooms">Total Rooms</label>
              <input
                type="number"
                id="total_rooms"
                placeholder="50"
                {...register('hotel_manager.total_rooms')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="amenities">Amenities (comma-separated)</label>
              <input
                type="text"
                id="amenities"
                placeholder="WiFi, Pool, Gym, Restaurant"
                {...register('hotel_manager.amenities')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="license_number">License Number</label>
              <input
                type="text"
                id="license_number"
                placeholder="License number"
                {...register('hotel_manager.license_number')}
              />
            </div>
          </div>
        );

      case 'tourist':
        return (
          <div className="role-specific-info">
            <h2>Tourist Information</h2>
            <p>Tell us about your travel preferences</p>
            
            <div className="form-group">
              <label htmlFor="interests">Interests (comma-separated)</label>
              <input
                type="text"
                id="interests"
                placeholder="History, Nature, Food, Culture"
                {...register('tourist.interests')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="travel_preferences">Travel Preferences (comma-separated)</label>
              <input
                type="text"
                id="travel_preferences"
                placeholder="Budget travel, Luxury, Adventure, Family-friendly"
                {...register('tourist.travel_preferences')}
              />
            </div>

            <div className="form-group">
              <label htmlFor="emergency_contact">Emergency Contact</label>
              <input
                type="text"
                id="emergency_contact"
                placeholder="Emergency contact number"
                {...register('tourist.emergency_contact')}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-header">
        <div className="signup-nav">
          <div className="logo">
            <div className="logo-icon">T</div>
            <span>Tovana</span>
          </div>
          <div className="nav-links">
            <Link to="/explore">Explore</Link>
            <Link to="/support">Support</Link>
            <Link to="/login" className="login-btn">Log in</Link>
          </div>
        </div>
      </div>

      <div className="signup-content">
        <div className="signup-form-container">
          <div className="signup-form">
            <h1 className="signup-title">Create your account</h1>
            
            <div className="step-indicator">
              <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>1</div>
              <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>2</div>
              <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3</div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <form onSubmit={handleSubmit(onSubmit)}>
              {currentStep === 1 && renderRoleSelection()}
              {currentStep === 2 && renderBasicInfo()}
              {currentStep === 3 && renderRoleSpecificInfo()}

              <div className="form-actions">
                {currentStep > 1 && (
                  <button
                    type="button"
                    className="back-button"
                    onClick={handleBack}
                  >
                    Back
                  </button>
                )}
                
                {currentStep < 3 ? (
                  <button
                    type="button"
                    className="next-button"
                    onClick={handleNext}
                    disabled={!selectedRole || (currentStep === 2 && Object.keys(errors).length > 0)}
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="signup-button"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Creating Account...' : 'Sign up'}
                  </button>
                )}
              </div>
            </form>

            <div className="terms">
              <p>By signing up, you agree to our <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;