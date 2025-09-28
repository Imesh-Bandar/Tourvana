import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const schema = yup.object({
  tour_guide: yup.object({
    languages: yup.array().of(yup.string()).min(1, 'At least one language is required'),
    specializations: yup.array().of(yup.string()).min(1, 'At least one specialization is required'),
    experience_years: yup.number().required('Experience years is required').min(0),
    license_number: yup.string().required('License number is required'),
    bio: yup.string().required('Bio is required').min(50, 'Bio must be at least 50 characters'),
    hourly_rate: yup.number().required('Hourly rate is required').min(0),
    available_days: yup.array().of(yup.string()).min(1, 'Select at least one available day'),
    service_areas: yup.array().of(yup.string()).min(1, 'At least one service area is required'),
  }),
});

interface TourGuideFormProps {
  data: any;
  onNext: (data: any) => void;
  onPrevious: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export const TourGuideForm: React.FC<TourGuideFormProps> = ({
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
      tour_guide: data.tour_guide || {
        languages: [],
        specializations: [],
        available_days: [],
        service_areas: [],
      },
    },
  });

  const languages = ['English', 'Spanish', 'French', 'German', 'Chinese', 'Japanese', 'Arabic', 'Hindi', 'Portuguese', 'Russian'];
  const specializations = ['Historical Tours', 'Adventure Tours', 'Cultural Tours', 'Food Tours', 'Nature Tours', 'City Tours', 'Photography Tours', 'Wildlife Tours'];
  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const serviceAreas = ['Colombo', 'Kandy', 'Galle', 'Sigiriya', 'Ella', 'Nuwara Eliya', 'Yala', 'Mirissa', 'Anuradhapura', 'Polonnaruwa'];

  const selectedLanguages = watch('tour_guide.languages') || [];
  const selectedSpecializations = watch('tour_guide.specializations') || [];
  const selectedDays = watch('tour_guide.available_days') || [];
  const selectedAreas = watch('tour_guide.service_areas') || [];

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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Tour Guide Information</h2>
        <p className="text-gray-600">Provide details about your tour guide services</p>
      </div>

      <div className="space-y-6">
        {/* Languages */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Languages Spoken <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {languages.map((lang) => (
              <label key={lang} className="flex items-center">
                <input
                  type="checkbox"
                  value={lang}
                  checked={selectedLanguages.includes(lang)}
                  onChange={() => handleCheckboxChange('tour_guide.languages', lang)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{lang}</span>
              </label>
            ))}
          </div>
          {errors.tour_guide?.languages && (
            <p className="mt-1 text-sm text-red-600">{errors.tour_guide.languages.message}</p>
          )}
        </div>

        {/* Specializations */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tour Specializations <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {specializations.map((spec) => (
              <label key={spec} className="flex items-center">
                <input
                  type="checkbox"
                  value={spec}
                  checked={selectedSpecializations.includes(spec)}
                  onChange={() => handleCheckboxChange('tour_guide.specializations', spec)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{spec}</span>
              </label>
            ))}
          </div>
          {errors.tour_guide?.specializations && (
            <p className="mt-1 text-sm text-red-600">{errors.tour_guide.specializations.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="experience_years" className="block text-sm font-medium text-gray-700 mb-1">
              Years of Experience <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="experience_years"
              {...register('tour_guide.experience_years', { valueAsNumber: true })}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.tour_guide?.experience_years ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="5"
            />
            {errors.tour_guide?.experience_years && (
              <p className="mt-1 text-sm text-red-600">{errors.tour_guide.experience_years.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="license_number" className="block text-sm font-medium text-gray-700 mb-1">
              License Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="license_number"
              {...register('tour_guide.license_number')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.tour_guide?.license_number ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="TG-123456"
            />
            {errors.tour_guide?.license_number && (
              <p className="mt-1 text-sm text-red-600">{errors.tour_guide.license_number.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="hourly_rate" className="block text-sm font-medium text-gray-700 mb-1">
              Hourly Rate ($) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="hourly_rate"
              step="0.01"
              {...register('tour_guide.hourly_rate', { valueAsNumber: true })}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.tour_guide?.hourly_rate ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="50"
            />
            {errors.tour_guide?.hourly_rate && (
              <p className="mt-1 text-sm text-red-600">{errors.tour_guide.hourly_rate.message}</p>
            )}
          </div>
        </div>

        {/* Bio */}
        <div>
          <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">
            Professional Bio <span className="text-red-500">*</span>
          </label>
          <textarea
            id="bio"
            {...register('tour_guide.bio')}
            rows={4}
            className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
              errors.tour_guide?.bio ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Tell us about your experience as a tour guide..."
          />
          {errors.tour_guide?.bio && (
            <p className="mt-1 text-sm text-red-600">{errors.tour_guide.bio.message}</p>
          )}
        </div>

        {/* Available Days */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Available Days <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {weekDays.map((day) => (
              <label key={day} className="flex items-center">
                <input
                  type="checkbox"
                  value={day}
                  checked={selectedDays.includes(day)}
                  onChange={() => handleCheckboxChange('tour_guide.available_days', day)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{day}</span>
              </label>
            ))}
          </div>
          {errors.tour_guide?.available_days && (
            <p className="mt-1 text-sm text-red-600">{errors.tour_guide.available_days.message}</p>
          )}
        </div>

        {/* Service Areas */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service Areas <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {serviceAreas.map((area) => (
              <label key={area} className="flex items-center">
                <input
                  type="checkbox"
                  value={area}
                  checked={selectedAreas.includes(area)}
                  onChange={() => handleCheckboxChange('tour_guide.service_areas', area)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{area}</span>
              </label>
            ))}
          </div>
          {errors.tour_guide?.service_areas && (
            <p className="mt-1 text-sm text-red-600">{errors.tour_guide.service_areas.message}</p>
          )}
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