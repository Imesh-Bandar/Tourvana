import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { useAuth } from '../../../contexts/AuthContext';
import TouristForm from './forms/TouristForm';
import FoodProviderForm from './forms/FoodProviderForm';
import TourGuideForm from './forms/TourGuideForm';
import HotelManagerForm from './forms/HotelManagerForm';
import EventManagerForm from './forms/EventManagerForm';

// Base validation schema
const baseSchema = yup.object({
  name: yup.string().required('Name is required'),
  email: yup.string().email('Invalid email').required('Email is required'),
  password: yup
    .string()
    .required('Password is required')
    .min(8, 'Password must be at least 8 characters')
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
      'Password must contain uppercase, lowercase, number and special character'
    ),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password'), null], 'Passwords must match')
    .required('Confirm password is required'),
  contact_number: yup.string().required('Contact number is required'),
  role: yup.string().required('Role is required'),
});

const SignUpPage = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState('tourist');
  const [verificationFiles, setVerificationFiles] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm({
    resolver: yupResolver(baseSchema),
    defaultValues: {
      role: 'tourist',
      interests: [],
      cuisine_type: [],
      delivery_areas: [],
      languages_spoken: [],
      specializations: [],
      facilities: [],
      event_categories: [],
    },
  });

  const watchRole = watch('role');

  const handleRoleChange = (e) => {
    setSelectedRole(e.target.value);
    setValue('role', e.target.value);
  };

  const handleFileChange = (e) => {
    setVerificationFiles(Array.from(e.target.files));
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Prepare data based on role
      const userData = {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        contact_number: data.contact_number,
      };

      // Add role-specific data
      if (data.role === 'tourist') {
        userData.tourist = {
          nationality: data.nationality,
          preferred_language: data.preferred_language,
          interests: data.interests,
        };
      } else if (data.role === 'food_provider') {
        userData.food_provider = {
          business_name: data.business_name,
          description: data.description,
          cuisine_type: data.cuisine_type,
          license_number: data.license_number,
          delivery_areas: data.delivery_areas,
        };
      } else if (data.role === 'tour_guide') {
        userData.tour_guide = {
          experience_level: data.experience_level,
          bio: data.bio,
          languages_spoken: data.languages_spoken,
          license_number: data.license_number,
          specializations: data.specializations,
          hourly_rate: data.hourly_rate,
        };
        if (verificationFiles.length > 0) {
          userData.verification_documents = verificationFiles;
        }
      } else if (data.role === 'hotel_manager') {
        userData.hotel_manager = {
          hotel_name: data.hotel_name,
          description: data.description,
          license_number: data.license_number,
          facilities: data.facilities,
        };
      } else if (data.role === 'event_manager') {
        userData.event_manager = {
          organization_name: data.organization_name,
          description: data.description,
          license_number: data.license_number,
          event_categories: data.event_categories,
        };
      }

      const result = await registerUser(userData);
      if (result.success) {
        toast.success('Registration successful! Please login.');
        navigate('/signin');
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div>
          <h2 className="text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link
              to="/signin"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              sign in to existing account
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6 bg-white p-8 rounded-lg shadow" onSubmit={handleSubmit(onSubmit)}>
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>
            
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Full Name
                </label>
                <input
                  {...register('name')}
                  type="text"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.name && (
                  <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  {...register('email')}
                  type="email"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Password
                </label>
                <input
                  {...register('password')}
                  type="password"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.password && (
                  <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Confirm Password
                </label>
                <input
                  {...register('confirmPassword')}
                  type="password"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Contact Number
                </label>
                <input
                  {...register('contact_number')}
                  type="tel"
                  placeholder="+94771234567"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                />
                {errors.contact_number && (
                  <p className="mt-1 text-sm text-red-600">{errors.contact_number.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Account Type
                </label>
                <select
                  {...register('role')}
                  onChange={handleRoleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="tourist">Tourist</option>
                  <option value="food_provider">Food Provider</option>
                  <option value="tour_guide">Tour Guide</option>
                  <option value="hotel_manager">Hotel Manager</option>
                  <option value="event_manager">Event Manager</option>
                </select>
              </div>
            </div>
          </div>

          {/* Role-specific forms */}
          {selectedRole === 'tourist' && <TouristForm register={register} errors={errors} />}
          {selectedRole === 'food_provider' && <FoodProviderForm register={register} errors={errors} />}
          {selectedRole === 'tour_guide' && <TourGuideForm register={register} errors={errors} onFileChange={handleFileChange} />}
          {selectedRole === 'hotel_manager' && <HotelManagerForm register={register} errors={errors} />}
          {selectedRole === 'event_manager' && <EventManagerForm register={register} errors={errors} />}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUpPage;