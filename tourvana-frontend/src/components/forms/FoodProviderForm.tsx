import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const schema = yup.object({
  food_provider: yup.object({
    business_name: yup.string().required('Business name is required'),
    business_type: yup.string().required('Business type is required'),
    cuisines: yup.array().of(yup.string()).min(1, 'At least one cuisine is required'),
    dietary_options: yup.array().of(yup.string()).min(1, 'At least one dietary option is required'),
    business_license: yup.string().required('Business license is required'),
    health_permit: yup.string().required('Health permit is required'),
    delivery_available: yup.boolean(),
    pickup_available: yup.boolean(),
    minimum_order: yup.number().min(0).nullable(),
    delivery_radius: yup.number().min(0).nullable(),
    operating_hours: yup.object(),
    business_address: yup.object({
      street: yup.string().required('Street address is required'),
      city: yup.string().required('City is required'),
      state: yup.string().required('State is required'),
      zip: yup.string().required('ZIP code is required'),
      country: yup.string().required('Country is required'),
    }),
  }),
});

interface FoodProviderFormProps {
  data: any;
  onNext: (data: any) => void;
  onPrevious: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export const FoodProviderForm: React.FC<FoodProviderFormProps> = ({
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
      food_provider: data.food_provider || {
        cuisines: [],
        dietary_options: [],
        delivery_available: false,
        pickup_available: true,
        operating_hours: {
          monday: { open: '09:00', close: '21:00' },
          tuesday: { open: '09:00', close: '21:00' },
          wednesday: { open: '09:00', close: '21:00' },
          thursday: { open: '09:00', close: '21:00' },
          friday: { open: '09:00', close: '21:00' },
          saturday: { open: '10:00', close: '22:00' },
          sunday: { open: '10:00', close: '20:00' },
        },
      },
    },
  });

  const cuisineOptions = ['Sri Lankan', 'Indian', 'Chinese', 'Italian', 'American', 'Mexican', 'Thai', 'Japanese', 'Mediterranean', 'Continental'];
  const dietaryOptions = ['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher', 'Dairy-Free', 'Nut-Free', 'Organic'];
  const businessTypes = [
    { value: 'restaurant', label: 'Restaurant' },
    { value: 'catering', label: 'Catering Service' },
    { value: 'food_truck', label: 'Food Truck' },
    { value: 'home_kitchen', label: 'Home Kitchen' },
  ];

  const selectedCuisines = watch('food_provider.cuisines') || [];
  const selectedDietaryOptions = watch('food_provider.dietary_options') || [];
  const deliveryAvailable = watch('food_provider.delivery_available');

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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Food Provider Information</h2>
        <p className="text-gray-600">Provide details about your food service business</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="business_name" className="block text-sm font-medium text-gray-700 mb-1">
              Business Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="business_name"
              {...register('food_provider.business_name')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.food_provider?.business_name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Delicious Bites Restaurant"
            />
            {errors.food_provider?.business_name && (
              <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="business_type" className="block text-sm font-medium text-gray-700 mb-1">
              Business Type <span className="text-red-500">*</span>
            </label>
            <select
              id="business_type"
              {...register('food_provider.business_type')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.food_provider?.business_type ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select business type...</option>
              {businessTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            {errors.food_provider?.business_type && (
              <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_type.message}</p>
            )}
          </div>
        </div>

        {/* Cuisines */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cuisines Offered <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {cuisineOptions.map((cuisine) => (
              <label key={cuisine} className="flex items-center">
                <input
                  type="checkbox"
                  value={cuisine}
                  checked={selectedCuisines.includes(cuisine)}
                  onChange={() => handleCheckboxChange('food_provider.cuisines', cuisine)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{cuisine}</span>
              </label>
            ))}
          </div>
          {errors.food_provider?.cuisines && (
            <p className="mt-1 text-sm text-red-600">{errors.food_provider.cuisines.message}</p>
          )}
        </div>

        {/* Dietary Options */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Dietary Options Available <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {dietaryOptions.map((option) => (
              <label key={option} className="flex items-center">
                <input
                  type="checkbox"
                  value={option}
                  checked={selectedDietaryOptions.includes(option)}
                  onChange={() => handleCheckboxChange('food_provider.dietary_options', option)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{option}</span>
              </label>
            ))}
          </div>
          {errors.food_provider?.dietary_options && (
            <p className="mt-1 text-sm text-red-600">{errors.food_provider.dietary_options.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="business_license" className="block text-sm font-medium text-gray-700 mb-1">
              Business License Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="business_license"
              {...register('food_provider.business_license')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.food_provider?.business_license ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="BL-123456"
            />
            {errors.food_provider?.business_license && (
              <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_license.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="health_permit" className="block text-sm font-medium text-gray-700 mb-1">
              Health Permit Number <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="health_permit"
              {...register('food_provider.health_permit')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.food_provider?.health_permit ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="HP-789012"
            />
            {errors.food_provider?.health_permit && (
              <p className="mt-1 text-sm text-red-600">{errors.food_provider.health_permit.message}</p>
            )}
          </div>
        </div>

        {/* Service Options */}
        <div className="space-y-4">
          <div className="flex items-center space-x-6">
            <label className="flex items-center">
              <input
                type="checkbox"
                {...register('food_provider.delivery_available')}
                className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Delivery Available</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                {...register('food_provider.pickup_available')}
                className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Pickup Available</span>
            </label>
          </div>

          {deliveryAvailable && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pl-6">
              <div>
                <label htmlFor="minimum_order" className="block text-sm font-medium text-gray-700 mb-1">
                  Minimum Order Amount ($)
                </label>
                <input
                  type="number"
                  id="minimum_order"
                  step="0.01"
                  {...register('food_provider.minimum_order', { valueAsNumber: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="20"
                />
              </div>
              <div>
                <label htmlFor="delivery_radius" className="block text-sm font-medium text-gray-700 mb-1">
                  Delivery Radius (km)
                </label>
                <input
                  type="number"
                  id="delivery_radius"
                  step="0.1"
                  {...register('food_provider.delivery_radius', { valueAsNumber: true })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                  placeholder="10"
                />
              </div>
            </div>
          )}
        </div>

        {/* Business Address */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Business Address</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">
                Street Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="street"
                {...register('food_provider.business_address.street')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.food_provider?.business_address?.street ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="123 Main Street"
              />
              {errors.food_provider?.business_address?.street && (
                <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_address.street.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="city"
                {...register('food_provider.business_address.city')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.food_provider?.business_address?.city ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Colombo"
              />
              {errors.food_provider?.business_address?.city && (
                <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_address.city.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                State/Province <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="state"
                {...register('food_provider.business_address.state')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.food_provider?.business_address?.state ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Western Province"
              />
              {errors.food_provider?.business_address?.state && (
                <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_address.state.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1">
                ZIP/Postal Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="zip"
                {...register('food_provider.business_address.zip')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.food_provider?.business_address?.zip ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="00100"
              />
              {errors.food_provider?.business_address?.zip && (
                <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_address.zip.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                Country <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="country"
                {...register('food_provider.business_address.country')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.food_provider?.business_address?.country ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Sri Lanka"
              />
              {errors.food_provider?.business_address?.country && (
                <p className="mt-1 text-sm text-red-600">{errors.food_provider.business_address.country.message}</p>
              )}
            </div>
          </div>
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