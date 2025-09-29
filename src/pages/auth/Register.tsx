import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import FileUpload from '@/components/ui/FileUpload';

interface RegisterForm {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  phone: string;
  address: string;
  primary_role: string;
}

interface RoleSpecificData {
  [key: string]: any;
}

const Register: React.FC = () => {
  const { register: registerUser, loading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [roleSpecificData, setRoleSpecificData] = useState<RoleSpecificData>({});
  const [, setDocuments] = useState<File[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    trigger,
  } = useForm<RegisterForm>({
    defaultValues: {
      primary_role: 'customer',
    },
  });

  const selectedRole = watch('primary_role');

  const roleOptions = [
    { value: 'customer', label: 'Customer' },
    { value: 'event_manager', label: 'Event Manager' },
    { value: 'hotel_manager', label: 'Hotel Manager' },
    { value: 'food_provider', label: 'Food Provider' },
    { value: 'tour_guide', label: 'Tour Guide' },
  ];

  const handleNext = async () => {
    const isValid = await trigger(['name', 'email', 'password', 'confirmPassword', 'phone', 'address', 'primary_role']);
    if (isValid) {
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
  };

  const onSubmit = async (data: RegisterForm) => {
    try {
      setError('');
      
      const registrationData = {
        name: data.name,
        email: data.email,
        password: data.password,
        primary_role: data.primary_role,
        phone: data.phone,
        address: data.address,
        role_specific_data: selectedRole !== 'customer' ? roleSpecificData : undefined,
      };

      await registerUser(registrationData);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  const renderRoleSpecificFields = () => {
    switch (selectedRole) {
      case 'event_manager':
        return (
          <div className="space-y-4">
            <Input
              label="Company Name"
              value={roleSpecificData.company_name || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, company_name: e.target.value }))}
              required
            />
            <Input
              label="Business License Number"
              value={roleSpecificData.business_license || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, business_license: e.target.value }))}
              required
            />
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="space-y-4">
            <Input
              label="Hotel Name"
              value={roleSpecificData.hotel_name || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, hotel_name: e.target.value }))}
              required
            />
            <Input
              label="Hotel Address"
              value={roleSpecificData.hotel_address || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, hotel_address: e.target.value }))}
              required
            />
            <Input
              label="Business License Number"
              value={roleSpecificData.business_license || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, business_license: e.target.value }))}
              required
            />
          </div>
        );

      case 'food_provider':
        return (
          <div className="space-y-4">
            <Input
              label="Restaurant Name"
              value={roleSpecificData.restaurant_name || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, restaurant_name: e.target.value }))}
              required
            />
            <Input
              label="Cuisine Types (comma separated)"
              value={roleSpecificData.cuisine_type?.join(', ') || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ 
                ...prev, 
                cuisine_type: e.target.value.split(',').map(s => s.trim()) 
              }))}
              placeholder="Italian, Chinese, Indian"
              required
            />
            <Input
              label="Business License Number"
              value={roleSpecificData.business_license || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, business_license: e.target.value }))}
              required
            />
          </div>
        );

      case 'tour_guide':
        return (
          <div className="space-y-4">
            <Input
              label="Years of Experience"
              type="number"
              value={roleSpecificData.experience_years || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, experience_years: parseInt(e.target.value) }))}
              required
            />
            <Input
              label="Languages (comma separated)"
              value={roleSpecificData.languages?.join(', ') || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ 
                ...prev, 
                languages: e.target.value.split(',').map(s => s.trim()) 
              }))}
              placeholder="English, Spanish, French"
              required
            />
            <Input
              label="Specializations (comma separated)"
              value={roleSpecificData.specializations?.join(', ') || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ 
                ...prev, 
                specializations: e.target.value.split(',').map(s => s.trim()) 
              }))}
              placeholder="Historical tours, Adventure tours"
              required
            />
            <Input
              label="License Number"
              value={roleSpecificData.license_number || ''}
              onChange={(e) => setRoleSpecificData(prev => ({ ...prev, license_number: e.target.value }))}
              required
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h1 className="text-center text-3xl font-bold text-gray-900">
            Create Account
          </h1>
          <p className="mt-2 text-center text-sm text-gray-600">
            Step {step} of 2
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {step === 1 ? 'Basic Information' : 'Role-Specific Information'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
                  {error}
                </div>
              )}

              {step === 1 ? (
                <>
                  <Input
                    label="Full Name"
                    {...register('name', { required: 'Name is required' })}
                    error={errors.name?.message}
                  />

                  <Input
                    label="Email Address"
                    type="email"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Invalid email address',
                      },
                    })}
                    error={errors.email?.message}
                  />

                  <Input
                    label="Password"
                    type="password"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                    error={errors.password?.message}
                  />

                  <Input
                    label="Confirm Password"
                    type="password"
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (value) =>
                        value === watch('password') || 'Passwords do not match',
                    })}
                    error={errors.confirmPassword?.message}
                  />

                  <Input
                    label="Phone Number"
                    type="tel"
                    {...register('phone', { required: 'Phone number is required' })}
                    error={errors.phone?.message}
                  />

                  <Input
                    label="Address"
                    {...register('address', { required: 'Address is required' })}
                    error={errors.address?.message}
                  />

                  <Select
                    label="I want to join as"
                    options={roleOptions}
                    {...register('primary_role', { required: 'Role is required' })}
                    error={errors.primary_role?.message}
                  />

                  <div className="flex space-x-4">
                    <Link to="/login" className="flex-1">
                      <Button variant="outline" className="w-full">
                        Back to Login
                      </Button>
                    </Link>
                    <Button
                      type="button"
                      onClick={handleNext}
                      className="flex-1"
                      disabled={selectedRole === 'customer'}
                    >
                      {selectedRole === 'customer' ? 'Complete Registration' : 'Next'}
                    </Button>
                  </div>

                  {selectedRole === 'customer' && (
                    <Button
                      type="submit"
                      className="w-full"
                      loading={loading}
                    >
                      Create Account
                    </Button>
                  )}
                </>
              ) : (
                <>
                  {renderRoleSpecificFields()}

                  {selectedRole !== 'customer' && (
                    <FileUpload
                      label="Upload Documents (Business License, Certifications, etc.)"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onFileSelect={(file) => setDocuments((prev: File[]) => [...prev, file])}
                      multiple
                    />
                  )}

                  <div className="flex space-x-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleBack}
                      className="flex-1"
                    >
                      Back
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1"
                      loading={loading}
                    >
                      Create Account
                    </Button>
                  </div>
                </>
              )}
            </form>

            {step === 1 && (
              <div className="mt-6">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-gray-300" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-white text-gray-500">
                      Already have an account?
                    </span>
                  </div>
                </div>

                <div className="mt-6">
                  <Link to="/login">
                    <Button variant="outline" className="w-full">
                      Sign In
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Register;