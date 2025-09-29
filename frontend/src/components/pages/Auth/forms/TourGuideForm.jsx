import React from 'react';

const TourGuideForm = ({ register, errors, onFileChange }) => {
  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-900">Tour Guide Information</h3>
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Experience Level
          </label>
          <select
            {...register('experience_level')}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select level</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="expert">Expert</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Hourly Rate (USD)
          </label>
          <input
            {...register('hourly_rate')}
            type="number"
            step="0.01"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700">
            Bio
          </label>
          <textarea
            {...register('bio')}
            rows={3}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700">
            License Number
          </label>
          <input
            {...register('license_number')}
            type="text"
            placeholder="TG-2025-XXX"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Languages Spoken
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['English', 'Sinhala', 'Tamil', 'French', 'German', 'Spanish'].map((lang) => (
              <label key={lang} className="flex items-center">
                <input
                  type="checkbox"
                  value={lang}
                  {...register('languages_spoken')}
                  className="mr-2"
                />
                <span className="text-sm">{lang}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Specializations
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {['wildlife tours', 'cultural tours', 'adventure tours', 'city tours', 'beach tours', 'mountain tours'].map((spec) => (
              <label key={spec} className="flex items-center">
                <input
                  type="checkbox"
                  value={spec}
                  {...register('specializations')}
                  className="mr-2"
                />
                <span className="text-sm capitalize">{spec}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700">
            Verification Documents
          </label>
          <input
            type="file"
            multiple
            onChange={onFileChange}
            accept=".pdf,.jpg,.jpeg,.png"
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
          />
          <p className="mt-1 text-sm text-gray-500">
            Upload your guide certificate and other relevant documents
          </p>
        </div>
      </div>
    </div>
  );
};

export default TourGuideForm;