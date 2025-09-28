import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const schema = yup.object({
  hotel_manager: yup.object({
    hotel_name: yup.string().required('Hotel name is required'),
    hotel_type: yup.string().required('Hotel type is required'),
    star_rating: yup.number().required('Star rating is required').min(1).max(5),
    total_rooms: yup.number().required('Total rooms is required').min(1),
    amenities: yup.array().of(yup.string()).min(1, 'At least one amenity is required'),
    check_in_time: yup.string().required('Check-in time is required'),
    check_out_time: yup.string().required('Check-out time is required'),
    cancellation_policy: yup.string().required('Cancellation policy is required'),
    property_address: yup.object({
      street: yup.string().required('Street address is required'),
      city: yup.string().required('City is required'),
      state: yup.string().required('State is required'),
      zip: yup.string().required('ZIP code is required'),
      country: yup.string().required('Country is required'),
    }),
    facilities: yup.array().of(yup.string()).min(1, 'At least one facility is required'),
  }),
});

interface HotelManagerFormProps {
  data: any;
  onNext: (data: any) => void;
  onPrevious: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
}

export const HotelManagerForm: React.FC<HotelManagerFormProps> = ({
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
      hotel_manager: data.hotel_manager || {
        amenities: [],
        facilities: [],
        room_types: [
          { type: 'Single', count: 0, price: 0 },
          { type: 'Double', count: 0, price: 0 },
          { type: 'Suite', count: 0, price: 0 },
        ],
      },
    },
  });

  const hotelTypes = [
    { value: 'hotel', label: 'Hotel' },
    { value: 'resort', label: 'Resort' },
    { value: 'motel', label: 'Motel' },
    { value: 'hostel', label: 'Hostel' },
    { value: 'boutique', label: 'Boutique Hotel' },
    { value: 'villa', label: 'Villa' },
  ];

  const amenityOptions = [
    'Free WiFi', 'Parking', 'Swimming Pool', 'Gym', 'Spa', 'Restaurant', 
    'Bar', 'Room Service', 'Laundry Service', 'Airport Shuttle', 'Pet Friendly',
    'Business Center', 'Conference Room', 'Concierge', 'Air Conditioning'
  ];

  const facilityOptions = [
    'Beach Access', 'Garden', 'Terrace', 'Balcony', 'Kitchen', 'Minibar',
    'Safe', 'TV', 'Coffee Maker', 'Hair Dryer', 'Iron', 'Bathtub',
    'Shower', 'Wheelchair Accessible', 'Non-Smoking Rooms'
  ];

  const selectedAmenities = watch('hotel_manager.amenities') || [];
  const selectedFacilities = watch('hotel_manager.facilities') || [];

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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Hotel Manager Information</h2>
        <p className="text-gray-600">Provide details about your hotel property</p>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="hotel_name" className="block text-sm font-medium text-gray-700 mb-1">
              Hotel Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="hotel_name"
              {...register('hotel_manager.hotel_name')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.hotel_manager?.hotel_name ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="Paradise Beach Resort"
            />
            {errors.hotel_manager?.hotel_name && (
              <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.hotel_name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="hotel_type" className="block text-sm font-medium text-gray-700 mb-1">
              Hotel Type <span className="text-red-500">*</span>
            </label>
            <select
              id="hotel_type"
              {...register('hotel_manager.hotel_type')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.hotel_manager?.hotel_type ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select hotel type...</option>
              {hotelTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
            {errors.hotel_manager?.hotel_type && (
              <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.hotel_type.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="star_rating" className="block text-sm font-medium text-gray-700 mb-1">
              Star Rating <span className="text-red-500">*</span>
            </label>
            <select
              id="star_rating"
              {...register('hotel_manager.star_rating', { valueAsNumber: true })}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.hotel_manager?.star_rating ? 'border-red-300' : 'border-gray-300'
              }`}
            >
              <option value="">Select rating...</option>
              <option value="1">1 Star</option>
              <option value="2">2 Stars</option>
              <option value="3">3 Stars</option>
              <option value="4">4 Stars</option>
              <option value="5">5 Stars</option>
            </select>
            {errors.hotel_manager?.star_rating && (
              <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.star_rating.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="total_rooms" className="block text-sm font-medium text-gray-700 mb-1">
              Total Rooms <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="total_rooms"
              {...register('hotel_manager.total_rooms', { valueAsNumber: true })}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.hotel_manager?.total_rooms ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="50"
            />
            {errors.hotel_manager?.total_rooms && (
              <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.total_rooms.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="check_in_time" className="block text-sm font-medium text-gray-700 mb-1">
              Check-in Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              id="check_in_time"
              {...register('hotel_manager.check_in_time')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.hotel_manager?.check_in_time ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.hotel_manager?.check_in_time && (
              <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.check_in_time.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="check_out_time" className="block text-sm font-medium text-gray-700 mb-1">
              Check-out Time <span className="text-red-500">*</span>
            </label>
            <input
              type="time"
              id="check_out_time"
              {...register('hotel_manager.check_out_time')}
              className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                errors.hotel_manager?.check_out_time ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.hotel_manager?.check_out_time && (
              <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.check_out_time.message}</p>
            )}
          </div>
        </div>

        {/* Cancellation Policy */}
        <div>
          <label htmlFor="cancellation_policy" className="block text-sm font-medium text-gray-700 mb-1">
            Cancellation Policy <span className="text-red-500">*</span>
          </label>
          <textarea
            id="cancellation_policy"
            {...register('hotel_manager.cancellation_policy')}
            rows={3}
            className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
              errors.hotel_manager?.cancellation_policy ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Describe your cancellation policy..."
          />
          {errors.hotel_manager?.cancellation_policy && (
            <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.cancellation_policy.message}</p>
          )}
        </div>

        {/* Amenities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Hotel Amenities <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {amenityOptions.map((amenity) => (
              <label key={amenity} className="flex items-center">
                <input
                  type="checkbox"
                  value={amenity}
                  checked={selectedAmenities.includes(amenity)}
                  onChange={() => handleCheckboxChange('hotel_manager.amenities', amenity)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{amenity}</span>
              </label>
            ))}
          </div>
          {errors.hotel_manager?.amenities && (
            <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.amenities.message}</p>
          )}
        </div>

        {/* Facilities */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Room Facilities <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {facilityOptions.map((facility) => (
              <label key={facility} className="flex items-center">
                <input
                  type="checkbox"
                  value={facility}
                  checked={selectedFacilities.includes(facility)}
                  onChange={() => handleCheckboxChange('hotel_manager.facilities', facility)}
                  className="mr-2 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{facility}</span>
              </label>
            ))}
          </div>
          {errors.hotel_manager?.facilities && (
            <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.facilities.message}</p>
          )}
        </div>

        {/* Property Address */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Property Address</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">
                Street Address <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="street"
                {...register('hotel_manager.property_address.street')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.hotel_manager?.property_address?.street ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="123 Beach Road"
              />
              {errors.hotel_manager?.property_address?.street && (
                <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.property_address.street.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                City <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="city"
                {...register('hotel_manager.property_address.city')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.hotel_manager?.property_address?.city ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Galle"
              />
              {errors.hotel_manager?.property_address?.city && (
                <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.property_address.city.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                State/Province <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="state"
                {...register('hotel_manager.property_address.state')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.hotel_manager?.property_address?.state ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Southern Province"
              />
              {errors.hotel_manager?.property_address?.state && (
                <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.property_address.state.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="zip" className="block text-sm font-medium text-gray-700 mb-1">
                ZIP/Postal Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="zip"
                {...register('hotel_manager.property_address.zip')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.hotel_manager?.property_address?.zip ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="80000"
              />
              {errors.hotel_manager?.property_address?.zip && (
                <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.property_address.zip.message}</p>
              )}
            </div>
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                Country <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="country"
                {...register('hotel_manager.property_address.country')}
                className={`w-full px-3 py-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
                  errors.hotel_manager?.property_address?.country ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Sri Lanka"
              />
              {errors.hotel_manager?.property_address?.country && (
                <p className="mt-1 text-sm text-red-600">{errors.hotel_manager.property_address.country.message}</p>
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