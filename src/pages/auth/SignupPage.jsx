import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormInput';

const ROLES = [
  { value: 'customer', label: 'Customer', description: 'Book tours, events, and accommodations' },
  { value: 'event_manager', label: 'Event Manager', description: 'Organize and manage events' },
  { value: 'hotel_manager', label: 'Hotel Manager', description: 'Manage hotel rooms and bookings' },
  { value: 'food_provider', label: 'Food Provider', description: 'Provide food and dining services' },
  { value: 'tour_guide', label: 'Tour Guide', description: 'Guide tourists and provide tours' },
];

export const SignupPage = () => {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [selectedRole, setSelectedRole] = useState('customer');
  const { register, isLoading } = useAuth();
  const navigate = useNavigate();

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm({
    defaultValues: {
      primary_role: 'customer',
    },
  });

  const watchedPassword = watch('password');

  const onSubmit = async (data) => {
    try {
      const roleData = getRoleSpecificData(data);
      await register({
        ...data,
        role_data: roleData,
      });
      navigate('/');
    } catch (error) {
      // Error is handled by the auth context
    }
  };

  const getRoleSpecificData = (data) => {
    switch (data.primary_role) {
      case 'event_manager':
        return {
          company_name: data.company_name,
          experience_years: parseInt(data.experience_years) || 0,
          event_types: data.event_types?.split(',').map(t => t.trim()) || [],
          portfolio_url: data.portfolio_url,
        };
      case 'hotel_manager':
        return {
          hotel_name: data.hotel_name,
          hotel_address: data.hotel_address,
          contact_number: data.contact_number,
          license_number: data.license_number,
        };
      case 'food_provider':
        return {
          restaurant_name: data.restaurant_name,
          cuisine_types: data.cuisine_types?.split(',').map(t => t.trim()) || [],
          location: data.location,
          contact_number: data.contact_number,
        };
      case 'tour_guide':
        return {
          experience_years: parseInt(data.experience_years) || 0,
          languages: data.languages?.split(',').map(t => t.trim()) || [],
          specializations: data.specializations?.split(',').map(t => t.trim()) || [],
          hourly_rate: parseFloat(data.hourly_rate) || 0,
          bio: data.bio,
          location: data.location,
        };
      default:
        return {};
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-medium text-gray-900 mb-4">Choose Your Role</h3>
        <div className="space-y-3">
          {ROLES.map((role) => (
            <label
              key={role.value}
              className={`flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${
                selectedRole === role.value
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-300 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                value={role.value}
                {...registerField('primary_role')}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300"
              />
              <div className="ml-3">
                <div className="font-medium text-gray-900">{role.label}</div>
                <div className="text-sm text-gray-500">{role.description}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => setStep(2)}>
          Next <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <FormInput
        label="Full Name"
        required
        {...registerField('name', {
          required: 'Name is required',
          minLength: {
            value: 2,
            message: 'Name must be at least 2 characters',
          },
        })}
        error={errors.name?.message}
      />

      <FormInput
        label="Email Address"
        type="email"
        required
        {...registerField('email', {
          required: 'Email is required',
          pattern: {
            value: /^\S+@\S+$/i,
            message: 'Invalid email address',
          },
        })}
        error={errors.email?.message}
      />

      <div className="relative">
        <FormInput
          label="Password"
          type={showPassword ? 'text' : 'password'}
          required
          {...registerField('password', {
            required: 'Password is required',
            minLength: {
              value: 6,
              message: 'Password must be at least 6 characters',
            },
          })}
          error={errors.password?.message}
        />
        <button
          type="button"
          className="absolute right-3 top-9 text-gray-400 hover:text-gray-600"
          onClick={() => setShowPassword(!showPassword)}
        >
          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
        </button>
      </div>

      <FormInput
        label="Confirm Password"
        type="password"
        required
        {...registerField('confirmPassword', {
          required: 'Please confirm your password',
          validate: (value) =>
            value === watchedPassword || 'Passwords do not match',
        })}
        error={errors.confirmPassword?.message}
      />

      <div className="flex justify-between">
        <Button variant="secondary" onClick={() => setStep(1)}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back
        </Button>
        <Button onClick={() => setStep(3)}>
          Next <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>
    </div>
  );

  const renderStep3 = () => {
    const role = watch('primary_role');

    if (role === 'customer') {
      return (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              You're all set!
            </h3>
            <p className="text-gray-600">
              As a customer, you can start booking tours, events, and accommodations right away.
            </p>
          </div>

          <div className="flex justify-between">
            <Button variant="secondary" onClick={() => setStep(2)}>
              <ArrowLeft className="mr-2 h-4 w-4" /> Back
            </Button>
            <Button type="submit" loading={isLoading}>
              Create Account
            </Button>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <h3 className="text-lg font-medium text-gray-900">
          {ROLES.find(r => r.value === role)?.label} Details
        </h3>

        {role === 'event_manager' && (
          <>
            <FormInput
              label="Company Name"
              required
              {...registerField('company_name', {
                required: 'Company name is required',
              })}
              error={errors.company_name?.message}
            />
            <FormInput
              label="Years of Experience"
              type="number"
              {...registerField('experience_years')}
              error={errors.experience_years?.message}
            />
            <FormInput
              label="Event Types (comma-separated)"
              placeholder="Corporate, Wedding, Concert"
              {...registerField('event_types')}
              error={errors.event_types?.message}
            />
            <FormInput
              label="Portfolio URL"
              type="url"
              {...registerField('portfolio_url')}
              error={errors.portfolio_url?.message}
            />
          </>
        )}

        {role === 'hotel_manager' && (
          <>
            <FormInput
              label="Hotel Name"
              required
              {...registerField('hotel_name', {
                required: 'Hotel name is required',
              })}
              error={errors.hotel_name?.message}
            />
            <FormInput
              label="Hotel Address"
              required
              {...registerField('hotel_address', {
                required: 'Hotel address is required',
              })}
              error={errors.hotel_address?.message}
            />
            <FormInput
              label="Contact Number"
              required
              {...registerField('contact_number', {
                required: 'Contact number is required',
              })}
              error={errors.contact_number?.message}
            />
            <FormInput
              label="License Number"
              required
              {...registerField('license_number', {
                required: 'License number is required',
              })}
              error={errors.license_number?.message}
            />
          </>
        )}

        {role === 'food_provider' && (
          <>
            <FormInput
              label="Restaurant Name"
              required
              {...registerField('restaurant_name', {
                required: 'Restaurant name is required',
              })}
              error={errors.restaurant_name?.message}
            />
            <FormInput
              label="Cuisine Types (comma-separated)"
              placeholder="Italian, Chinese, Local"
              {...registerField('cuisine_types')}
              error={errors.cuisine_types?.message}
            />
            <FormInput
              label="Location"
              required
              {...registerField('location', {
                required: 'Location is required',
              })}
              error={errors.location?.message}
            />
            <FormInput
              label="Contact Number"
              required
              {...registerField('contact_number', {
                required: 'Contact number is required',
              })}
              error={errors.contact_number?.message}
            />
          </>
        )}

        {role === 'tour_guide' && (
          <>
            <FormInput
              label="Years of Experience"
              type="number"
              {...registerField('experience_years')}
              error={errors.experience_years?.message}
            />
            <FormInput
              label="Languages (comma-separated)"
              placeholder="English, Spanish, French"
              {...registerField('languages')}
              error={errors.languages?.message}
            />
            <FormInput
              label="Specializations (comma-separated)"
              placeholder="Historical tours, Adventure tours"
              {...registerField('specializations')}
              error={errors.specializations?.message}
            />
            <FormInput
              label="Hourly Rate ($)"
              type="number"
              step="0.01"
              {...registerField('hourly_rate')}
              error={errors.hourly_rate?.message}
            />
            <FormInput
              label="Bio"
              {...registerField('bio')}
              error={errors.bio?.message}
            />
            <FormInput
              label="Location"
              required
              {...registerField('location', {
                required: 'Location is required',
              })}
              error={errors.location?.message}
            />
          </>
        )}

        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
          <p className="text-sm text-yellow-800">
            <strong>Note:</strong> Your account will need to be verified by an administrator before you can start providing services.
          </p>
        </div>

        <div className="flex justify-between">
          <Button variant="secondary" onClick={() => setStep(2)}>
            <ArrowLeft className="mr-2 h-4 w-4" /> Back
          </Button>
          <Button type="submit" loading={isLoading}>
            Create Account
          </Button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{' '}
            <Link
              to="/login"
              className="font-medium text-primary-600 hover:text-primary-500"
            >
              sign in to your existing account
            </Link>
          </p>
        </div>

        {/* Progress indicator */}
        <div className="flex items-center justify-center space-x-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className={`h-2 w-8 rounded-full ${
                i <= step ? 'bg-primary-600' : 'bg-gray-300'
              }`}
            />
          ))}
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
          </form>
        </Card>
      </div>
    </div>
  );
};