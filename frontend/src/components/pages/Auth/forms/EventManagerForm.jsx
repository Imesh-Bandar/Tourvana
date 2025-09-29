import React from 'react';

const EventManagerForm = ({ register, errors }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Event Manager Information</h3>
      
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Organization Name
          </label>
          <input
            {...register('organization_name')}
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
            placeholder="EM-2025-XXX"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Event Categories
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['weddings', 'corporate events', 'parties', 'conferences', 'exhibitions', 'concerts'].map((category) => (
              <label key={category} className="flex items-center">
                <input
                  type="checkbox"
                  value={category}
                  {...register('event_categories')}
                  className="mr-2"
                />
                <span className="text-sm capitalize">{category}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventManagerForm;