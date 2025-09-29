import React from 'react';

const EventManagerForm = ({ formData, handleChange, errors }) => {
  const handleEventCategoryChange = (category) => {
    const currentCategories = formData.event_manager?.event_categories || [];
    let updatedCategories;
    
    if (currentCategories.includes(category)) {
      updatedCategories = currentCategories.filter(cat => cat !== category);
    } else {
      updatedCategories = [...currentCategories, category];
    }
    
    handleChange({
      target: {
        name: 'event_manager.event_categories',
        value: updatedCategories
      }
    });
  };

  const availableEventCategories = [
    'weddings', 'corporate events', 'conferences', 'exhibitions', 'parties',
    'cultural events', 'festivals', 'concerts', 'sports events', 'charity events',
    'product launches', 'seminars', 'workshops', 'team building', 'birthdays'
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Event Manager Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="event_manager.organization_name" className="block text-sm font-medium text-gray-700">
            Organization Name *
          </label>
          <input
            id="event_manager.organization_name"
            name="event_manager.organization_name"
            type="text"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['event_manager.organization_name'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            placeholder="EventPro Lanka"
            value={formData.event_manager?.organization_name || ''}
            onChange={handleChange}
          />
          {errors['event_manager.organization_name'] && (
            <p className="mt-1 text-sm text-red-600">{errors['event_manager.organization_name']}</p>
          )}
        </div>

        <div>
          <label htmlFor="event_manager.license_number" className="block text-sm font-medium text-gray-700">
            License Number *
          </label>
          <input
            id="event_manager.license_number"
            name="event_manager.license_number"
            type="text"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['event_manager.license_number'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            placeholder="EM-2025-222"
            value={formData.event_manager?.license_number || ''}
            onChange={handleChange}
          />
          {errors['event_manager.license_number'] && (
            <p className="mt-1 text-sm text-red-600">{errors['event_manager.license_number']}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="event_manager.description" className="block text-sm font-medium text-gray-700">
          Organization Description *
        </label>
        <textarea
          id="event_manager.description"
          name="event_manager.description"
          rows={4}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors['event_manager.description'] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          placeholder="Describe your event management company, experience, and services offered..."
          value={formData.event_manager?.description || ''}
          onChange={handleChange}
        />
        {errors['event_manager.description'] && (
          <p className="mt-1 text-sm text-red-600">{errors['event_manager.description']}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Event Categories * (Select all types of events you manage)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-48 overflow-y-auto border border-gray-200 rounded-md p-3">
          {availableEventCategories.map((category) => (
            <label key={category} className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.event_manager?.event_categories?.includes(category) || false}
                onChange={() => handleEventCategoryChange(category)}
              />
              <span className="ml-2 text-sm text-gray-700 capitalize">{category}</span>
            </label>
          ))}
        </div>
        {errors['event_manager.event_categories'] && (
          <p className="mt-1 text-sm text-red-600">{errors['event_manager.event_categories']}</p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          Select all types of events your organization can manage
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
              Event Manager Verification
            </h3>
            <div className="mt-2 text-sm text-blue-700">
              <p>
                As an event manager, your account will be reviewed by our admin team before approval. 
                Please ensure all information is accurate and your license number is valid.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventManagerForm;