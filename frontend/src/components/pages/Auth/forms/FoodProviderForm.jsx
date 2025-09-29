import React from 'react';

const FoodProviderForm = ({ register, errors }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Food Provider Information</h3>
      
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Business Name
          </label>
          <input
            {...register('business_name')}
            type="text"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            {...register('description')}
            rows={3}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            License Number
          </label>
          <input
            {...register('license_number')}
            type="text"
            placeholder="FP-2025-XXX"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cuisine Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['Sri Lankan', 'Indian', 'Chinese', 'Italian', 'Thai', 'Continental'].map((cuisine) => (
              <label key={cuisine} className="flex items-center">
                <input
                  type="checkbox"
                  value={cuisine}
                  {...register('cuisine_type')}
                  className="mr-2"
                />
                <span className="text-sm">{cuisine}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Delivery Areas
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['Colombo', 'Galle', 'Kandy', 'Negombo', 'Nuwara Eliya', 'Matara'].map((area) => (
              <label key={area} className="flex items-center">
                <input
                  type="checkbox"
                  value={area}
                  {...register('delivery_areas')}
                  className="mr-2"
                />
                <span className="text-sm">{area}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodProviderForm;