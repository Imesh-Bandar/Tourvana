import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import RoleSelection from '../../components/Auth/RoleSelection';
import BasicInfoForm from '../../components/Auth/BasicInfoForm';
import RoleDetailsForm from '../../components/Auth/RoleDetailsForm';

const SignUpPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    contact_number: '',
    role: '',
    tourist: { nationality: '', preferred_language: '', interests: [] },
    tour_guide: { experience_level: '', bio: '', languages_spoken: [], license_number: '', specializations: [], hourly_rate: '' },
    food_provider: { business_name: '', description: '', cuisine_type: [], license_number: '', delivery_areas: [] },
    event_manager: { organization_name: '', description: '', license_number: '', event_categories: [] },
    hotel_manager: { hotel_name: '', description: '', license_number: '', facilities: [] },
  });

  const nextStep = () => {
    if (currentStep === 1 && !formData.role) {
      setError('Please select a role');
      return;
    }
    if (currentStep === 2) {
      if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
        setError('Please fill in all required fields');
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }
      if (formData.password.length < 6) {
        setError('Password must be at least 6 characters');
        return;
      }
      if (formData.role === 'tourist') {
        handleSubmit();
        return;
      }
    }
    setError('');
    setCurrentStep(prev => prev + 1);
  };

  const prevStep = () => {
    setError('');
    setCurrentStep(prev => prev - 1);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    setLoading(true);
    setError('');

    try {
      // Format the payload to ensure arrays are properly structured
      const payload = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        contact_number: formData.contact_number,
      };

      // Handle role-specific data
      if (formData.role === 'tour_guide') {
        payload.tour_guide = {
          ...formData.tour_guide,
          // Ensure arrays are properly formatted
          languages_spoken: Array.isArray(formData.tour_guide.languages_spoken)
            ? formData.tour_guide.languages_spoken
            : formData.tour_guide.languages_spoken?.split(',').map(lang => lang.trim()) || [],
          specializations: Array.isArray(formData.tour_guide.specializations)
            ? formData.tour_guide.specializations
            : formData.tour_guide.specializations?.split(',').map(spec => spec.trim()) || []
        };
      } else if (formData.role === 'tourist') {
        payload.tourist = {
          ...formData.tourist,
          // Ensure tourist interests are properly formatted
          interests: Array.isArray(formData.tourist.interests)
            ? formData.tourist.interests
            : formData.tourist.interests?.split(',').map(interest => interest.trim()) || []
        };
      } else if (formData.role !== 'tourist') {
        payload[formData.role] = formData[formData.role];
      }

      await register(payload);

      if (formData.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (formData.role === 'tourist') {
        navigate('/tourist/dashboard');
      } else {
        navigate(`/${formData.role}/dashboard`);
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
        <h2 className="text-center text-3xl font-bold text-gray-900">Create your account</h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/signin" className="font-medium text-cyan-600 hover:text-cyan-500">
            Log in
          </Link>
        </p>

        {/* Stepper */}
        <div className="mt-8">
          <div className="flex items-center justify-center">
            {[1, 2, 3].map((step) => (
              <React.Fragment key={step}>
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${currentStep >= step ? 'bg-cyan-600 text-white' : 'bg-gray-300 text-gray-600'}`}>
                    {step}
                  </div>
                  <span className="text-xs mt-2 text-gray-600">
                    {step === 1 && 'Role'}
                    {step === 2 && 'Basic Info'}
                    {step === 3 && 'Details'}
                  </span>
                </div>
                {step < 3 && <div className={`w-16 h-1 mx-2 ${currentStep > step ? 'bg-cyan-600' : 'bg-gray-300'}`} />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-2xl">
        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {currentStep === 1 && <RoleSelection formData={formData} setFormData={setFormData} />}
            {currentStep === 2 && <BasicInfoForm formData={formData} setFormData={setFormData} />}
            {currentStep === 3 && <RoleDetailsForm formData={formData} setFormData={setFormData} />}

            <div className="mt-6 flex justify-between">
              {currentStep > 1 && (
                <button type="button" onClick={prevStep} className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                  Previous
                </button>
              )}

              {currentStep < 3 || formData.role === 'tourist' ? (
                <button type="button" onClick={nextStep} disabled={loading} className="ml-auto px-6 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:opacity-50">
                  {currentStep === 2 && formData.role === 'tourist' ? 'Sign up' : 'Continue'}
                </button>
              ) : (
                <button type="submit" disabled={loading} className="ml-auto px-6 py-3 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:opacity-50">
                  {loading ? 'Creating account...' : 'Sign up'}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUpPage;