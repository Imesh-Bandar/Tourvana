import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../../contexts/AuthContext';
import { FaEye, FaEyeSlash, FaUser, FaUserTie, FaUtensils, FaCalendarAlt, FaHotel } from 'react-icons/fa';
import { ROLES, ROLE_DISPLAY_NAMES } from '../../../utils/auth';
import LoadingSpinner from '../../common/LoadingSpinner';

const SignUpPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('tourist');
  const { register: registerUser, isAuthenticated, loading, error } = useAuth();
  const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: { role: 'tourist' }
  });

  const watchPassword = watch('password');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const roleIcons = {
    [ROLES.TOURIST]: <FaUser className="h-5 w-5" />,
    [ROLES.TOUR_GUIDE]: <FaUserTie className="h-5 w-5" />,
    [ROLES.FOOD_PROVIDER]: <FaUtensils className="h-5 w-5" />,
    [ROLES.EVENT_MANAGER]: <FaCalendarAlt className="h-5 w-5" />,
    [ROLES.HOTEL_MANAGER]: <FaHotel className="h-5 w-5" />,
  };

  const onSubmit = async (data) => {
    const userData = {
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      contact_number: data.contact_number,
    };

    // Add role-specific data
    if (data.role === ROLES.TOUR_GUIDE) {
      userData.tour_guide = {
        experience_level: data.experience_level || 'beginner',
        bio: data.bio || '',
        languages_spoken: data.languages_spoken ? data.languages_spoken.split(',').map(lang => lang.trim()) : ['English'],
      };
    } else if (data.role === ROLES.TOURIST) {
      userData.tourist = {
        nationality: data.nationality || '',
        preferred_language: data.preferred_language || '',
        interests: data.interests ? data.interests.split(',').map(interest => interest.trim()) : [],
      };
    }

    const result = await registerUser(userData);
    if (result.success) {
      navigate('/', { replace: true });
    }
  };

  if (isAuthenticated) {
    return <LoadingSpinner />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-600">
            <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/signin" className="font-medium text-blue-600 hover:text-blue-500 transition duration-200">
              Sign in here
            </Link>
          </p>
        </div>

        <div className="bg-white py-8 px-6 shadow-xl rounded-lg">
          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                <p className="text-sm">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Full Name *
                </label>
                <input
                  {...register('name', {
                    required: 'Name is required',
                    minLength: { value: 2, message: 'Name must be at least 2 characters' }
                  })}
                  type="text"
                  className={`mt-1 block w-full px-3 py-2 border ${
                    errors.name ? 'border-red-300' : 'border-gray-300'
                  } rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>}
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address *
                </label>
                <input
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  type="email"
                  className={`mt-1 block w-full px-3 py-2 border ${
                    errors.email ? 'border-red-300' : 'border-gray-300'
                  } rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Enter your email"
                />
                {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="contact_number" className="block text-sm font-medium text-gray-700">
                Contact Number
              </label>
              <input
                {...register('contact_number')}
                type="tel"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                placeholder="Enter your contact number"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password *
                </label>
                <div className="mt-1 relative">
                  <input
                    {...register('password', {
                      required: 'Password is required',
                      minLength: { value: 8, message: 'Password must be at least 8 characters' }
                    })}
                    type={showPassword ? 'text' : 'password'}
                    className={`block w-full px-3 py-2 pr-10 border ${
                      errors.password ? 'border-red-300' : 'border-gray-300'
                    } rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FaEyeSlash className="h-4 w-4 text-gray-400" /> : <FaEye className="h-4 w-4 text-gray-400" />}
                  </button>
                </div>
                {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password *
                </label>
                <input
                  {...register('confirmPassword', {
                    required: 'Please confirm your password',
                    validate: (value) => value === watchPassword || 'Passwords do not match'
                  })}
                  type="password"
                  className={`mt-1 block w-full px-3 py-2 border ${
                    errors.confirmPassword ? 'border-red-300' : 'border-gray-300'
                  } rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500`}
                  placeholder="Confirm your password"
                />
                {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Select Your Role *</label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {Object.entries(ROLES).filter(([key]) => key !== 'ADMIN').map(([key, value]) => (
                  <label key={value} className="relative">
                    <input
                      {...register('role', { required: 'Please select a role' })}
                      type="radio"
                      value={value}
                      className="sr-only"
                      onChange={(e) => setSelectedRole(e.target.value)}
                    />
                    <div className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                      selectedRole === value ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-300 hover:border-gray-400'
                    }`}>
                      <div className="flex-shrink-0 mr-3">{roleIcons[value]}</div>
                      <div className="text-sm font-medium">{ROLE_DISPLAY_NAMES[value]}</div>
                    </div>
                  </label>
                ))}
              </div>
              {errors.role && <p className="mt-1 text-sm text-red-600">{errors.role.message}</p>}
            </div>

            {selectedRole === ROLES.TOUR_GUIDE && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Experience Level</label>
                  <select {...register('experience_level')} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg">
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="expert">Expert</option>
                    <option value="master">Master</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Bio</label>
                  <textarea {...register('bio')} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="Tell us about yourself" />
                </div>
              </div>
            )}

            {selectedRole === ROLES.TOURIST && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Nationality</label>
                  <input {...register('nationality')} type="text" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="Your nationality" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Interests (comma-separated)</label>
                  <input {...register('interests')} type="text" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-lg" placeholder="Adventure, Culture, Food" />
                </div>
              </div>
            )}

            <div className="flex items-center">
              <input
                {...register('terms', { required: 'You must accept the terms and conditions' })}
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-900">
                I agree to the Terms and Conditions and Privacy Policy
              </label>
            </div>
            {errors.terms && <p className="mt-1 text-sm text-red-600">{errors.terms.message}</p>}

            <div>
              <button
                type="submit"
                disabled={isSubmitting || loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
              >
                {(isSubmitting || loading) ? (
                  <>
                    <LoadingSpinner size="small" className="mr-2" />
                    Creating Account...
                  </>
                ) : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;