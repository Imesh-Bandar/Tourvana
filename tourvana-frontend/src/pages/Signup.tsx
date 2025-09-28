import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { MultiStepForm } from '../components/common/MultiStepForm';
import { BasicInfoStep } from '../components/forms/BasicInfoStep';
import { TourGuideForm } from '../components/forms/TourGuideForm';
import { FoodProviderForm } from '../components/forms/FoodProviderForm';
import { HotelManagerForm } from '../components/forms/HotelManagerForm';
import { EventManagerForm } from '../components/forms/EventManagerForm';
import { RegisterCredentials } from '../types/auth.types';
import toast from 'react-hot-toast';

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<RegisterCredentials>>({});

  const handleBasicInfoComplete = (data: any) => {
    setFormData(data);
    
    // If tourist role is selected, complete registration immediately
    if (data.role === 'tourist') {
      handleRegistration(data);
    }
  };

  const handleRegistration = async (data: RegisterCredentials) => {
    setIsLoading(true);
    try {
      // Remove confirmPassword from the data sent to API
      const { confirmPassword, ...registrationData } = data;
      await register(registrationData);
      toast.success('Registration successful! Welcome to Tourvana!');
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Registration error:', error);
      toast.error(error.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Dynamic steps based on selected role
  const getStepsForRole = (role: string) => {
    const baseStep = {
      id: 'basic-info',
      title: 'Basic Information',
      component: BasicInfoStep,
    };

    switch (role) {
      case 'tour_guide':
        return [
          baseStep,
          {
            id: 'tour-guide-info',
            title: 'Tour Guide Details',
            component: TourGuideForm,
          },
        ];
      case 'food_provider':
        return [
          baseStep,
          {
            id: 'food-provider-info',
            title: 'Food Provider Details',
            component: FoodProviderForm,
          },
        ];
      case 'hotel_manager':
        return [
          baseStep,
          {
            id: 'hotel-manager-info',
            title: 'Hotel Details',
            component: HotelManagerForm,
          },
        ];
      case 'event_manager':
        return [
          baseStep,
          {
            id: 'event-manager-info',
            title: 'Event Manager Details',
            component: EventManagerForm,
          },
        ];
      default:
        return [baseStep];
    }
  };

  // Single step form for initial data collection
  const [showMultiStep, setShowMultiStep] = useState(false);
  const [selectedRole, setSelectedRole] = useState<string>('');

  const BasicInfoWrapper: React.FC<any> = (props) => {
    const handleNext = (data: any) => {
      setFormData(data);
      setSelectedRole(data.role);
      
      if (data.role === 'tourist') {
        handleRegistration(data);
      } else {
        setShowMultiStep(true);
        props.onNext(data);
      }
    };

    return <BasicInfoStep {...props} onNext={handleNext} />;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="flex flex-col items-center">
            <svg className="animate-spin h-12 w-12 text-blue-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-lg font-medium text-gray-700">Creating your account...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
              <span className="text-2xl font-bold text-white">T</span>
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Join Tourvana</h1>
          <p className="mt-2 text-lg text-gray-600">
            {showMultiStep 
              ? `Complete your ${selectedRole.replace('_', ' ')} profile`
              : 'Create your account and start your journey'
            }
          </p>
        </div>

        {/* Form Container */}
        {showMultiStep && selectedRole ? (
          <MultiStepForm
            steps={getStepsForRole(selectedRole)}
            onComplete={handleRegistration}
            initialData={formData}
          />
        ) : (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <BasicInfoWrapper
                data={formData}
                onNext={(data: any) => {
                  setFormData(data);
                  setSelectedRole(data.role);
                  if (data.role !== 'tourist') {
                    setShowMultiStep(true);
                  }
                }}
                isFirstStep={true}
                isLastStep={false}
              />
            </div>
            
            {/* Footer Links */}
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">
                Already have an account?{' '}
                <a href="/login" className="font-medium text-blue-600 hover:text-blue-500">
                  Sign in
                </a>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};