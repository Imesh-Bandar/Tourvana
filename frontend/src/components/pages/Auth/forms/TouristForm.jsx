import React from 'react';

const TouristForm = ({ register, errors }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Tourist Information</h3>
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Nationality
          </label>
          <input
            {...register('nationality')}
            type="text"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Preferred Language
          </label>
          <select
            {...register('preferred_language')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select language</option>
            <option value="English">English</option>
            <option value="Sinhala">Sinhala</option>
            <option value="Tamil">Tamil</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Interests
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {['beaches', 'wildlife', 'culture', 'adventure', 'food', 'history'].map((interest) => (
            <label key={interest} className="flex items-center">
              <input
                type="checkbox"
                value={interest}
                {...register('interests')}
                className="mr-2"
              />
              <span className="text-sm capitalize">{interest}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default TouristForm;