import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const schema = yup.object({
  event_manager: yup.object({
    company_name: yup.string().required('Company name is required'),
    event_types: yup.array().of(yup.string()).min(1, 'At least one event type is required'),
    experience_years: yup.number().required('Experience years is required').min(0),
    team_size: yup.number().required('Team size is required').min(1),
    portfolio: yup.array().of(yup.string()),
    certifications: yup.array().of(yup.string()),
    service_areas: yup.array().of(yup.string()).min(1, 'At least one service area is required'),
    equipment_available: yup.array().of(yup.string()),
    pricing_range: yup.object({
      min: yup.number().required('Minimum price is required').min(0),
      max: yup.number().required('Maximum price is required').min(0),
    }),
  }),
});

interface EventManagerFormProps {
  data: any;
  onNext: (data: any) => void;
  onPrevious: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export const EventManagerForm: React.FC<EventManagerFormProps> = ({
  data,
  onNext,
  onPrevious,
  isLastStep,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      event_manager: data.event_manager || {
        event_types: [],
        portfolio: [],
        certifications: [],
        service_areas: [],
        equipment_available: [],
        pricing_range: { min: 0, max: 0 },
      },
    },
  });

  const eventTypeOptions = [
    'Wedding', 'Corporate Event', 'Birthday Party', 'Conference', 'Concert',
    'Festival', 'Exhibition', 'Product Launch', 'Charity Event', 'Sports Event',
    'Workshop', 'Seminar', 'Gala Dinner', 'Award Ceremony', 'Team Building'
  ];

  const equipmentOptions = [
    'Sound System', 'Lighting', 'Stage', 'Projector', 'Screen', 'Microphones',
    'DJ Equipment', 'Tents', 'Tables', 'Chairs', 'Decorations', 'Catering Equipment',
    'Photography Equipment', 'Video Equipment', 'Generators'
  ];

  const serviceAreaOptions = [
    'Colombo', 'Kandy', 'Galle', 'Negombo', 'Nuwara Eliya', 'Bentota',
    'Hikkaduwa', 'Ella', 'Sigiriya', 'Anuradhapura', 'Polonnaruwa', 'Jaffna'
  ];

  const certificationOptions = [
    'Event Management Certification', 'Wedding Planning Certification',
    'Safety Certification', 'First Aid Certification', 'Food Handling License',
    'Alcohol Service License', 'Fire Safety Certification'
  ];

  const selectedEventTypes = watch('event_manager.event_types') || [];
  const selectedEquipment = watch('event_manager.equipment_available') || [];
  const selectedAreas = watch('event_manager.service_areas') || [];
  const selectedCertifications = watch('event_manager.certifications') || [];

  const handleCheckboxChange = (field: string, value: string) => {
    const currentValues = watch(field as any) || [];
    if (currentValues.includes(value)) {
      setValue(field as any, currentValues.filter((v: string) => v !== value));
    } else {
      setValue(field as any, [...currentValues, value]);
    }
  };

  const onSubmit = (formData: any) => {
    onNext(formData);
  };

  return (
    <form id="step-form-1" onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Event Manager Information</h2>
        <p className="text-gray-600">Provide details about your event management services</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-1">
              Company Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="company_name"
              {...register('event_manager.company_name')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.event_manager?.company_name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Elite Events Management"
            />
            {errors.event_manager?.company_name && (
              <p className="mt-1 text-sm text-red-600">{errors.event_manager.company_name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="experience_years" className="block text-sm font-medium text-gray-700 mb-1">
              Years of Experience <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="experience_years"
              {...register('event_manager.experience_years', { valueAsNumber: true })}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.event_manager?.experience_years ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="5"
            />
            {errors.event_manager?.experience_years && (
              <p className="mt-1 text-sm text-red-600">{errors.event_manager.experience_years.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="team_size" className="block text-sm font-medium text-gray-700 mb-1">
              Team Size <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="team_size"
              {...register('event_manager.team_size', { valueAsNumber: true })}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.event_manager?.team_size ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="10"
            />
            {errors.event_manager?.team_size && (
              <p className="mt-1 text-sm text-red-600">{errors.event_manager.team_size.message}</p>
            )}
          </div>
        </div>

        {/* Event Types */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Types <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {eventTypeOptions.map((type) => (
              <label key={type} className="flex items-center">
                <input
                  type="checkbox"
                  value={type}
                  checked={selectedEventTypes.includes(type)}
                  onChange={() => handleCheckboxChange('event_manager.event_types', type)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{type}</span>
              </label>
            ))}
          </div>
          {errors.event_manager?.event_types && (
            <p className="mt-1 text-sm text-red-600">{errors.event_manager.event_types.message}</p>
          )}
        </div>

        {/* Equipment Available */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Equipment Available
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {equipmentOptions.map((equipment) => (
              <label key={equipment} className="flex items-center">
                <input
                  type="checkbox"
                  value={equipment}
                  checked={selectedEquipment.includes(equipment)}
                  onChange={() => handleCheckboxChange('event_manager.equipment_available', equipment)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{equipment}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Certifications */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Certifications
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {certificationOptions.map((cert) => (
              <label key={cert} className="flex items-center">
                <input
                  type="checkbox"
                  value={cert}
                  checked={selectedCertifications.includes(cert)}
                  onChange={() => handleCheckboxChange('event_manager.certifications', cert)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{cert}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Service Areas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Areas <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {serviceAreaOptions.map((area) => (
              <label key={area} className="flex items-center">
                <input
                  type="checkbox"
                  value={area}
                  checked={selectedAreas.includes(area)}
                  onChange={() => handleCheckboxChange('event_manager.service_areas', area)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{area}</span>
              </label>
            ))}
          </div>
          {errors.event_manager?.service_areas && (
            <p className="mt-1 text-sm text-red-600">{errors.event_manager.service_areas.message}</p>
          )}
        </div>

        {/* Pricing Range */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Event Pricing Range</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="min_price" className="block text-sm font-medium text-gray-700 mb-1">
                Minimum Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="min_price"
                step="0.01"
                {...register('event_manager.pricing_range.min', { valueAsNumber: true })}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.event_manager?.pricing_range?.min ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="500"
              />
              {errors.event_manager?.pricing_range?.min && (
                <p className="mt-1 text-sm text-red-600">{errors.event_manager.pricing_range.min.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="max_price" className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Price ($) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="max_price"
                step="0.01"
                {...register('event_manager.pricing_range.max', { valueAsNumber: true })}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.event_manager?.pricing_range?.max ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="50000"
              />
              {errors.event_manager?.pricing_range?.max && (
                <p className="mt-1 text-sm text-red-600">{errors.event_manager.pricing_range.max.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Portfolio URLs */}
        <div>
          <label htmlFor="portfolio" className="block text-sm font-medium text-gray-700 mb-1">
            Portfolio URLs (Optional)
          </label>
          <textarea
            id="portfolio"
            {...register('event_manager.portfolio.0')}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            placeholder="Enter portfolio URLs (one per line)"
          />
          <p className="mt-1 text-xs text-gray-500">Add links to your previous event photos or website</p>
        </div>
      </div>

      <div className="flex justify-between mt-6">
        <button
          type="button"
          onClick={onPrevious}
          className="px-6 py-2 bg-white text-gray-700 border border-gray-300 font-medium rounded-md hover:bg-gray-50"
        >
          Back
        </button>
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {isLastStep ? 'Complete Registration' : 'Continue'}
        </button>
      </div>
    </form>
  );
};