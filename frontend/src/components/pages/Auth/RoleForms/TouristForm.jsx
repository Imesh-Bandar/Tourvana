import React from 'react';

const TouristForm = ({ formData, handleChange, errors }) => {
  const handleInterestChange = (interest) => {
    const currentInterests = formData.tourist?.interests || [];
    let updatedInterests;
    
    if (currentInterests.includes(interest)) {
      updatedInterests = currentInterests.filter(item => item !== interest);
    } else {
      updatedInterests = [...currentInterests, interest];
    }
    
    handleChange({
      target: {
        name: 'tourist.interests',
        value: updatedInterests
      }
    });
  };

  const availableInterests = [
    'beaches', 'wildlife', 'culture', 'adventure', 'food', 'history', 
    'nature', 'photography', 'temples', 'mountains', 'waterfalls', 'festivals'
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Tourist Information</h3>
      
      <div>
        <label htmlFor="tourist.nationality" className="block text-sm font-medium text-gray-700">
          Nationality
        </label>
        <input
          id="tourist.nationality"
          name="tourist.nationality"
          type="text"
          className={`mt-1 block w-full px-3 py-2 border ${
            errors['tourist.nationality'] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          placeholder="e.g., Sri Lankan, American, British"
          value={formData.tourist?.nationality || ''}
          onChange={handleChange}
        />
        {errors['tourist.nationality'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tourist.nationality']}</p>
        )}
      </div>

      <div>
        <label htmlFor="tourist.preferred_language" className="block text-sm font-medium text-gray-700">
          Preferred Language
        </label>
        <select
          id="tourist.preferred_language"
          name="tourist.preferred_language"
          className={`mt-1 block w-full px-3 py-2 border ${
            errors['tourist.preferred_language'] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          value={formData.tourist?.preferred_language || ''}
          onChange={handleChange}
        >
          <option value="">Select preferred language</option>
          <option value="English">English</option>
          <option value="Sinhala">Sinhala</option>
          <option value="Tamil">Tamil</option>
          <option value="German">German</option>
          <option value="French">French</option>
          <option value="Spanish">Spanish</option>
          <option value="Chinese">Chinese</option>
          <option value="Japanese">Japanese</option>
          <option value="Other">Other</option>
        </select>
        {errors['tourist.preferred_language'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tourist.preferred_language']}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Interests (Select all that apply)
        </label>
        <div className="grid grid-cols-2 gap-2">
          {availableInterests.map((interest) => (
            <label key={interest} className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.tourist?.interests?.includes(interest) || false}
                onChange={() => handleInterestChange(interest)}
              />
              <span className="ml-2 text-sm text-gray-700 capitalize">{interest}</span>
            </label>
          ))}
        </div>
        {errors['tourist.interests'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tourist.interests']}</p>
        )}
      </div>
    </div>
  );
};

export default TouristForm;