import React from 'react';

const HotelManagerForm = ({ formData, handleChange, errors }) => {
  const handleFacilityChange = (facility) => {
    const currentFacilities = formData.hotel_manager?.facilities || [];
    let updatedFacilities;
    
    if (currentFacilities.includes(facility)) {
      updatedFacilities = currentFacilities.filter(fac => fac !== facility);
    } else {
      updatedFacilities = [...currentFacilities, facility];
    }
    
    handleChange({
      target: {
        name: 'hotel_manager.facilities',
        value: updatedFacilities
      }
    });
  };

  const availableFacilities = [
    'pool', 'spa', 'restaurant', 'conference hall', 'gym', 'wifi',
    'parking', 'room service', 'laundry', 'airport shuttle', 'bar',
    'business center', 'concierge', 'air conditioning', 'balcony',
    'sea view', 'mountain view', 'garden', 'terrace', 'kitchen'
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Hotel Manager Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="hotel_manager.hotel_name" className="block text-sm font-medium text-gray-700">
            Hotel Name *
          </label>
          <input
            id="hotel_manager.hotel_name"
            name="hotel_manager.hotel_name"
            type="text"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['hotel_manager.hotel_name'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            placeholder="Grand Hotel"
            value={formData.hotel_manager?.hotel_name || ''}
            onChange={handleChange}
          />
          {errors['hotel_manager.hotel_name'] && (
            <p className="mt-1 text-sm text-red-600">{errors['hotel_manager.hotel_name']}</p>
          )}
        </div>

        <div>
          <label htmlFor="hotel_manager.license_number" className="block text-sm font-medium text-gray-700">
            License Number *
          </label>
          <input
            id="hotel_manager.license_number"
            name="hotel_manager.license_number"
            type="text"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['hotel_manager.license_number'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            placeholder="HM-2025-333"
            value={formData.hotel_manager?.license_number || ''}
            onChange={handleChange}
          />
          {errors['hotel_manager.license_number'] && (
            <p className="mt-1 text-sm text-red-600">{errors['hotel_manager.license_number']}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="hotel_manager.description" className="block text-sm font-medium text-gray-700">
          Hotel Description *
        </label>
        <textarea
          id="hotel_manager.description"
          name="hotel_manager.description"
          rows={4}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors['hotel_manager.description'] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          placeholder="Describe your hotel, location, star rating, and what makes it special..."
          value={formData.hotel_manager?.description || ''}
          onChange={handleChange}
        />
        {errors['hotel_manager.description'] && (
          <p className="mt-1 text-sm text-red-600">{errors['hotel_manager.description']}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Hotel Facilities * (Select all available facilities)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-3">
          {availableFacilities.map((facility) => (
            <label key={facility} className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.hotel_manager?.facilities?.includes(facility) || false}
                onChange={() => handleFacilityChange(facility)}
              />
              <span className="ml-2 text-sm text-gray-700 capitalize">{facility}</span>
            </label>
          ))}
        </div>
        {errors['hotel_manager.facilities'] && (
          <p className="mt-1 text-sm text-red-600">{errors['hotel_manager.facilities']}</p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          Select all facilities and amenities available at your hotel
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
        <div className="flex">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-sm font-medium text-blue-800">
              Hotel Manager Verification
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                As a hotel manager, your account will be reviewed by our admin team before approval. 
                Please ensure your hotel license is valid and all information is accurate.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelManagerForm;