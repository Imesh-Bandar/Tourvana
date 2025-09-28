import React, { useState } from 'react';
import { FaArrowLeft, FaArrowRight } from 'react-icons/fa';

const MultiStepProviderForm = ({ role, onSubmit, onBack, isLoading }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [errors, setErrors] = useState({});

  const getStepsConfig = () => {
    switch (role) {
      case 'tour_guide':
        return {
          title: 'Tour Guide Registration',
          icon: '🗺️',
          steps: [
            {
              title: 'Experience & Expertise',
              fields: [
                { name: 'experience_years', label: 'Years of Experience', type: 'number', required: true },
                { name: 'languages', label: 'Languages (comma-separated)', type: 'text', required: true, placeholder: 'English, Sinhala, Tamil' },
                { name: 'specializations', label: 'Specializations (comma-separated)', type: 'text', required: true, placeholder: 'Cultural tours, Adventure tours, Historical sites' },
                { name: 'bio', label: 'Bio/Description', type: 'textarea', required: true, placeholder: 'Tell us about yourself and your guiding experience...' }
              ]
            },
            {
              title: 'Location & Availability',
              fields: [
                { name: 'location', label: 'Primary Location', type: 'text', required: true, placeholder: 'Colombo, Sri Lanka' },
                { name: 'service_areas', label: 'Service Areas (comma-separated)', type: 'text', required: true, placeholder: 'Colombo, Kandy, Galle' },
                { name: 'available_days', label: 'Available Days (comma-separated)', type: 'text', required: true, placeholder: 'Monday, Tuesday, Wednesday' },
                { name: 'rate_per_day', label: 'Rate per Day (USD)', type: 'number', required: true }
              ]
            },
            {
              title: 'Certifications & Documents',
              fields: [
                { name: 'license_number', label: 'Tour Guide License Number', type: 'text', required: true },
                { name: 'certifications', label: 'Certifications (comma-separated)', type: 'text', required: false, placeholder: 'First Aid, Tourism Board Certification' },
                { name: 'portfolio_url', label: 'Portfolio/Website URL', type: 'url', required: false },
                { name: 'references', label: 'References', type: 'textarea', required: false, placeholder: 'Contact information for references...' }
              ]
            }
          ]
        };

      case 'food_provider':
        return {
          title: 'Food Provider Registration',
          icon: '🍽️',
          steps: [
            {
              title: 'Business Information',
              fields: [
                { name: 'business_name', label: 'Business/Restaurant Name', type: 'text', required: true },
                { name: 'cuisine_types', label: 'Cuisine Types (comma-separated)', type: 'text', required: true, placeholder: 'Sri Lankan, Indian, Chinese' },
                { name: 'business_description', label: 'Business Description', type: 'textarea', required: true, placeholder: 'Describe your food business...' },
                { name: 'establishment_year', label: 'Year Established', type: 'number', required: true }
              ]
            },
            {
              title: 'Location & Service Details',
              fields: [
                { name: 'address', label: 'Business Address', type: 'text', required: true },
                { name: 'service_type', label: 'Service Type', type: 'select', required: true, options: [
                  { value: 'restaurant', label: 'Restaurant' },
                  { value: 'catering', label: 'Catering Service' },
                  { value: 'food_truck', label: 'Food Truck' },
                  { value: 'home_based', label: 'Home-based Kitchen' }
                ]},
                { name: 'delivery_areas', label: 'Delivery Areas (comma-separated)', type: 'text', required: true, placeholder: 'Colombo 1, Colombo 2, Colombo 3' },
                { name: 'operating_hours', label: 'Operating Hours', type: 'text', required: true, placeholder: '9:00 AM - 10:00 PM' }
              ]
            },
            {
              title: 'Licenses & Certifications',
              fields: [
                { name: 'business_license', label: 'Business License Number', type: 'text', required: true },
                { name: 'food_safety_certificate', label: 'Food Safety Certificate Number', type: 'text', required: true },
                { name: 'health_permit', label: 'Health Permit Number', type: 'text', required: true },
                { name: 'tax_registration', label: 'Tax Registration Number', type: 'text', required: false }
              ]
            }
          ]
        };

      case 'event_manager':
        return {
          title: 'Event Manager Registration',
          icon: '🎉',
          steps: [
            {
              title: 'Professional Experience',
              fields: [
                { name: 'company_name', label: 'Company/Organization Name', type: 'text', required: true },
                { name: 'experience_years', label: 'Years of Experience', type: 'number', required: true },
                { name: 'event_types', label: 'Event Types (comma-separated)', type: 'text', required: true, placeholder: 'Weddings, Corporate events, Cultural shows' },
                { name: 'portfolio_description', label: 'Portfolio Description', type: 'textarea', required: true, placeholder: 'Describe your event management experience...' }
              ]
            },
            {
              title: 'Service Areas & Capacity',
              fields: [
                { name: 'service_locations', label: 'Service Locations (comma-separated)', type: 'text', required: true, placeholder: 'Colombo, Kandy, Galle' },
                { name: 'max_event_capacity', label: 'Maximum Event Capacity', type: 'number', required: true },
                { name: 'team_size', label: 'Team Size', type: 'number', required: true },
                { name: 'equipment_available', label: 'Equipment Available', type: 'textarea', required: true, placeholder: 'Sound systems, lighting, decorations...' }
              ]
            },
            {
              title: 'Business Details',
              fields: [
                { name: 'business_registration', label: 'Business Registration Number', type: 'text', required: true },
                { name: 'insurance_details', label: 'Insurance Details', type: 'text', required: true },
                { name: 'website_url', label: 'Website URL', type: 'url', required: false },
                { name: 'social_media', label: 'Social Media Links', type: 'text', required: false, placeholder: 'Facebook, Instagram URLs' }
              ]
            }
          ]
        };

      case 'hotel_manager':
        return {
          title: 'Hotel Manager Registration',
          icon: '🏨',
          steps: [
            {
              title: 'Hotel Information',
              fields: [
                { name: 'hotel_name', label: 'Hotel Name', type: 'text', required: true },
                { name: 'hotel_type', label: 'Hotel Type', type: 'select', required: true, options: [
                  { value: 'hotel', label: 'Hotel' },
                  { value: 'resort', label: 'Resort' },
                  { value: 'guesthouse', label: 'Guesthouse' },
                  { value: 'villa', label: 'Villa' },
                  { value: 'hostel', label: 'Hostel' }
                ]},
                { name: 'star_rating', label: 'Star Rating', type: 'select', required: true, options: [
                  { value: '1', label: '1 Star' },
                  { value: '2', label: '2 Stars' },
                  { value: '3', label: '3 Stars' },
                  { value: '4', label: '4 Stars' },
                  { value: '5', label: '5 Stars' }
                ]},
                { name: 'description', label: 'Hotel Description', type: 'textarea', required: true, placeholder: 'Describe your hotel and amenities...' }
              ]
            },
            {
              title: 'Location & Facilities',
              fields: [
                { name: 'address', label: 'Hotel Address', type: 'text', required: true },
                { name: 'total_rooms', label: 'Total Number of Rooms', type: 'number', required: true },
                { name: 'room_types', label: 'Room Types Available (comma-separated)', type: 'text', required: true, placeholder: 'Standard, Deluxe, Suite' },
                { name: 'amenities', label: 'Amenities (comma-separated)', type: 'text', required: true, placeholder: 'WiFi, Pool, Restaurant, Spa' }
              ]
            },
            {
              title: 'Registration & Licensing',
              fields: [
                { name: 'tourism_license', label: 'Tourism Board License Number', type: 'text', required: true },
                { name: 'business_registration', label: 'Business Registration Number', type: 'text', required: true },
                { name: 'fire_safety_certificate', label: 'Fire Safety Certificate', type: 'text', required: true },
                { name: 'health_certificate', label: 'Health Department Certificate', type: 'text', required: false }
              ]
            }
          ]
        };

      default:
        return { title: 'Provider Registration', icon: '📝', steps: [] };
    }
  };

  const config = getStepsConfig();
  const totalSteps = config.steps.length;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateCurrentStep = () => {
    const currentStepConfig = config.steps[currentStep - 1];
    const newErrors = {};

    currentStepConfig.fields.forEach(field => {
      if (field.required && !formData[field.name]?.toString().trim()) {
        newErrors[field.name] = `${field.label} is required`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setErrors({});
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateCurrentStep()) {
      // Process form data based on role
      const processedData = processFormData(formData, role);
      onSubmit({ [role]: processedData });
    }
  };

  const processFormData = (data, role) => {
    const processed = { ...data };
    
    // Convert comma-separated strings to arrays
    const arrayFields = {
      tour_guide: ['languages', 'specializations', 'service_areas', 'available_days', 'certifications'],
      food_provider: ['cuisine_types', 'delivery_areas'],
      event_manager: ['event_types', 'service_locations'],
      hotel_manager: ['room_types', 'amenities']
    };

    if (arrayFields[role]) {
      arrayFields[role].forEach(field => {
        if (processed[field]) {
          processed[field] = processed[field].split(',').map(item => item.trim()).filter(item => item);
        }
      });
    }

    return processed;
  };

  const renderField = (field) => {
    const value = formData[field.name] || '';
    const error = errors[field.name];

    if (field.type === 'textarea') {
      return (
        <div key={field.name}>
          <label htmlFor={field.name} className="block text-sm font-medium text-gray-700">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          <textarea
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleInputChange}
            placeholder={field.placeholder}
            rows={3}
            className={`mt-1 block w-full px-3 py-2 border ${
              error ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          />
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      );
    }

    if (field.type === 'select') {
      return (
        <div key={field.name}>
          <label htmlFor={field.name} className="block text-sm font-medium text-gray-700">
            {field.label} {field.required && <span className="text-red-500">*</span>}
          </label>
          <select
            id={field.name}
            name={field.name}
            value={value}
            onChange={handleInputChange}
            className={`mt-1 block w-full px-3 py-2 border ${
              error ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          >
            <option value="">Select {field.label}</option>
            {field.options.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
        </div>
      );
    }

    return (
      <div key={field.name}>
        <label htmlFor={field.name} className="block text-sm font-medium text-gray-700">
          {field.label} {field.required && <span className="text-red-500">*</span>}
        </label>
        <input
          id={field.name}
          name={field.name}
          type={field.type}
          value={value}
          onChange={handleInputChange}
          placeholder={field.placeholder}
          className={`mt-1 block w-full px-3 py-2 border ${
            error ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
        />
        {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
      </div>
    );
  };

  const currentStepConfig = config.steps[currentStep - 1];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
            <span className="text-2xl">{config.icon}</span>
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {config.title}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Step {currentStep} of {totalSteps}: {currentStepConfig?.title}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          ></div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          <div className="space-y-4">
            {currentStepConfig?.fields.map(renderField)}
          </div>

          <div className="flex justify-between">
            <button
              type="button"
              onClick={currentStep === 1 ? onBack : handlePrevious}
              className="flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              <FaArrowLeft className="mr-2 h-4 w-4" />
              {currentStep === 1 ? 'Back to Basic Info' : 'Previous'}
            </button>

            {currentStep < totalSteps ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Next
                <FaArrowRight className="ml-2 h-4 w-4" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={isLoading}
                className="flex items-center px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating account...
                  </>
                ) : (
                  'Complete Registration'
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default MultiStepProviderForm;