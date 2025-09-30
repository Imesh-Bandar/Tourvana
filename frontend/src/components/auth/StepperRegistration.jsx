import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { FaUser, FaEnvelope, FaLock, FaCheck, FaArrowLeft, FaArrowRight } from 'react-icons/fa';
import api from '../../utils/api';

const StepperRegistration = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);

  const { register, handleSubmit, watch, formState: { errors }, reset } = useForm();

  const steps = [
    { id: 1, title: 'Account Type', icon: FaUser },
    { id: 2, title: 'Basic Info', icon: FaEnvelope },
    { id: 3, title: 'Role Details', icon: FaLock },
    { id: 4, title: 'Complete', icon: FaCheck }
  ];

  const userRoles = [
    {
      id: 'tourist',
      title: 'Tourist',
      description: 'Explore unique tours and experiences',
      icon: '🧳'
    },
    {
      id: 'tour_guide',
      title: 'Tour Guide',
      description: 'Share your expertise and guide travelers',
      icon: '🗺️'
    },
    {
      id: 'food_provider',
      title: 'Food Provider',
      description: 'Offer authentic local cuisine',
      icon: '🍽️'
    },
    {
      id: 'event_manager',
      title: 'Event Provider',
      description: 'Create memorable events and experiences',
      icon: '🎪'
    },
    {
      id: 'hotel_manager',
      title: 'Hotel Manager',
      description: 'Provide comfortable accommodations',
      icon: '🏨'
    }
  ];

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const formData = {
        ...data,
        primary_role: selectedRole,
        password_hash: data.password
      };

      // Remove password confirmation from data
      delete formData.confirmPassword;

      const response = await api.post('/api/auth/register', formData);
      
      if (response.data.success) {
        setRegistrationSuccess(true);
        nextStep();
      }
    } catch (error) {
      console.error('Registration failed:', error);
      alert(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Choose Your Account Type</h2>
              <p className="text-gray-600">Select the type of account that best describes you</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userRoles.map((role) => (
                <div
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className={`p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md ${
                    selectedRole === role.id
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-center">
                    <div className="text-4xl mb-3">{role.icon}</div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{role.title}</h3>
                    <p className="text-sm text-gray-600">{role.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Basic Information</h2>
              <p className="text-gray-600">Tell us about yourself</p>
            </div>

            <form className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                <input
                  type="text"
                  {...register('name', { required: 'Name is required' })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email address"
                />
                {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
                <input
                  type="tel"
                  {...register('contact_number')}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your contact number"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                <input
                  type="password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters'
                    }
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Create a password"
                />
                {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
                <input
                  type="password"
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) => value === watch('password') || 'Passwords do not match'
                  })}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Confirm your password"
                />
                {errors.confirmPassword && <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>}
              </div>
            </form>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Role-Specific Details</h2>
              <p className="text-gray-600">Provide additional information for your role</p>
            </div>

            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">
                {userRoles.find(role => role.id === selectedRole)?.title} Details
              </h3>
              <p className="text-blue-700 text-sm">
                {selectedRole === 'tourist' && 'Tell us about your travel preferences and interests.'}
                {selectedRole === 'tour_guide' && 'Share your experience and specializations.'}
                {selectedRole === 'food_provider' && 'Describe your business and cuisine offerings.'}
                {selectedRole === 'event_manager' && 'Tell us about your organization and event types.'}
                {selectedRole === 'hotel_manager' && 'Provide details about your hotel and facilities.'}
              </p>
            </div>

            {renderRoleSpecificFields()}
          </div>
        );

      case 4:
        return (
          <div className="text-center space-y-6">
            {registrationSuccess ? (
              <>
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <FaCheck className="text-green-600 text-2xl" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">Registration Successful!</h2>
                <p className="text-gray-600">
                  Your account has been created successfully. You can now sign in to your account.
                </p>
                <button
                  onClick={() => window.location.href = '/signin'}
                  className="bg-blue-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Sign In Now
                </button>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900">Review Your Information</h2>
                <p className="text-gray-600">Please review your details before completing registration</p>
                
                <div className="bg-gray-50 p-6 rounded-lg text-left">
                  <h3 className="font-semibold mb-4">Registration Summary</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Role:</span> {userRoles.find(role => role.id === selectedRole)?.title}</p>
                    <p><span className="font-medium">Name:</span> {watch('name')}</p>
                    <p><span className="font-medium">Email:</span> {watch('email')}</p>
                    <p><span className="font-medium">Contact:</span> {watch('contact_number') || 'Not provided'}</p>
                  </div>
                </div>

                <div className="text-sm text-gray-600">
                  <p>By signing up, you agree to our Terms of Service and Privacy Policy</p>
                </div>
              </>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  const renderRoleSpecificFields = () => {
    switch (selectedRole) {
      case 'tourist':
        return (
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Nationality</label>
              <input
                type="text"
                {...register('roles.tourist.nationality')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your nationality"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Language</label>
              <select
                {...register('roles.tourist.preferred_language')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Language</option>
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
                <option value="Sinhala">Sinhala</option>
                <option value="Tamil">Tamil</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
              <div className="grid grid-cols-2 gap-2">
                {['Hiking', 'Photography', 'Local Cuisine', 'Historical Sites', 'Wildlife', 'Adventure Sports'].map((interest) => (
                  <label key={interest} className="flex items-center">
                    <input
                      type="checkbox"
                      value={interest}
                      {...register('roles.tourist.interests')}
                      className="mr-2"
                    />
                    <span className="text-sm">{interest}</span>
                  </label>
                ))}
              </div>
            </div>
          </form>
        );

      case 'tour_guide':
        return (
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
              <select
                {...register('roles.tour_guide.experience_level')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Experience</option>
                <option value="Beginner">Beginner (0-2 years)</option>
                <option value="Intermediate">Intermediate (2-5 years)</option>
                <option value="Expert">Expert (5+ years)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
              <textarea
                {...register('roles.tour_guide.bio')}
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Tell us about your experience and what makes you a great guide"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
              <input
                type="text"
                {...register('roles.tour_guide.license_number')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your tour guide license number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hourly Rate (USD)</label>
              <input
                type="number"
                {...register('roles.tour_guide.hourly_rate')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your hourly rate"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Languages Spoken</label>
              <div className="grid grid-cols-2 gap-2">
                {['English', 'Spanish', 'French', 'German', 'Sinhala', 'Tamil'].map((language) => (
                  <label key={language} className="flex items-center">
                    <input
                      type="checkbox"
                      value={language}
                      {...register('roles.tour_guide.languages_spoken')}
                      className="mr-2"
                    />
                    <span className="text-sm">{language}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Specializations</label>
              <div className="grid grid-cols-2 gap-2">
                {['Historical Tours', 'Cultural Tours', 'Walking Tours', 'Adventure Tours', 'Wildlife Tours', 'Food Tours'].map((spec) => (
                  <label key={spec} className="flex items-center">
                    <input
                      type="checkbox"
                      value={spec}
                      {...register('roles.tour_guide.specializations')}
                      className="mr-2"
                    />
                    <span className="text-sm">{spec}</span>
                  </label>
                ))}
              </div>
            </div>
          </form>
        );

      case 'food_provider':
        return (
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
              <input
                type="text"
                {...register('roles.food_provider.business_name')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your business name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                {...register('roles.food_provider.description')}
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe your food business and what makes it special"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
              <input
                type="text"
                {...register('roles.food_provider.license_number')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your business license number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Types</label>
              <div className="grid grid-cols-2 gap-2">
                {['Italian', 'Chinese', 'Indian', 'Sri Lankan', 'Thai', 'Japanese', 'Mexican', 'Mediterranean'].map((cuisine) => (
                  <label key={cuisine} className="flex items-center">
                    <input
                      type="checkbox"
                      value={cuisine}
                      {...register('roles.food_provider.cuisine_type')}
                      className="mr-2"
                    />
                    <span className="text-sm">{cuisine}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Areas</label>
              <input
                type="text"
                {...register('roles.food_provider.delivery_areas')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Areas you deliver to (comma separated)"
              />
            </div>
          </form>
        );

      case 'event_manager':
        return (
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name</label>
              <input
                type="text"
                {...register('roles.event_manager.organization_name')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your organization name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                {...register('roles.event_manager.description')}
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe your organization and event management services"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
              <input
                type="text"
                {...register('roles.event_manager.license_number')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your event management license number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Event Categories</label>
              <div className="grid grid-cols-2 gap-2">
                {['Concerts', 'Festivals', 'Workshops', 'Corporate Events', 'Cultural Events', 'Sports Events'].map((category) => (
                  <label key={category} className="flex items-center">
                    <input
                      type="checkbox"
                      value={category}
                      {...register('roles.event_manager.event_categories')}
                      className="mr-2"
                    />
                    <span className="text-sm">{category}</span>
                  </label>
                ))}
              </div>
            </div>
          </form>
        );

      case 'hotel_manager':
        return (
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Name</label>
              <input
                type="text"
                {...register('roles.hotel_manager.hotel_name')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your hotel name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                {...register('roles.hotel_manager.description')}
                rows="4"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Describe your hotel and its unique features"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
              <input
                type="text"
                {...register('roles.hotel_manager.license_number')}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Your hotel license number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Facilities</label>
              <div className="grid grid-cols-2 gap-2">
                {['Swimming Pool', 'Fitness Center', 'Free Wi-Fi', 'Parking', 'Restaurant', 'Spa', 'Business Center', 'Conference Room'].map((facility) => (
                  <label key={facility} className="flex items-center">
                    <input
                      type="checkbox"
                      value={facility}
                      {...register('roles.hotel_manager.facilities')}
                      className="mr-2"
                    />
                    <span className="text-sm">{facility}</span>
                  </label>
                ))}
              </div>
            </div>
          </form>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    currentStep >= step.id
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-white border-gray-300 text-gray-500'
                  }`}
                >
                  {currentStep > step.id ? (
                    <FaCheck className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                <span
                  className={`ml-2 text-sm font-medium ${
                    currentStep >= step.id ? 'text-blue-600' : 'text-gray-500'
                  }`}
                >
                  {step.title}
                </span>
                {index < steps.length - 1 && (
                  <div
                    className={`flex-1 h-0.5 mx-4 ${
                      currentStep > step.id ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          {renderStepContent()}

          {/* Navigation Buttons */}
          {!registrationSuccess && (
            <div className="flex justify-between mt-8">
              <button
                type="button"
                onClick={prevStep}
                disabled={currentStep === 1}
                className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${
                  currentStep === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <FaArrowLeft className="mr-2" />
                Previous
              </button>

              {currentStep < 3 && (
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={currentStep === 1 && !selectedRole}
                  className={`flex items-center px-6 py-3 rounded-lg font-medium transition-colors ${
                    (currentStep === 1 && !selectedRole)
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Next
                  <FaArrowRight className="ml-2" />
                </button>
              )}

              {currentStep === 3 && (
                <button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Review
                  <FaArrowRight className="ml-2" />
                </button>
              )}

              {currentStep === 4 && !registrationSuccess && (
                <button
                  type="button"
                  onClick={handleSubmit(onSubmit)}
                  disabled={loading}
                  className="flex items-center px-8 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  {loading ? 'Creating Account...' : 'Complete Registration'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StepperRegistration;