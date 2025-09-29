import React, { useState } from 'react';

const TourGuideForm = ({ formData, handleChange, errors }) => {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleLanguageChange = (language) => {
    const currentLanguages = formData.tour_guide?.languages_spoken || ['English'];
    let updatedLanguages;
    
    if (currentLanguages.includes(language)) {
      updatedLanguages = currentLanguages.filter(lang => lang !== language);
    } else {
      updatedLanguages = [...currentLanguages, language];
    }
    
    handleChange({
      target: {
        name: 'tour_guide.languages_spoken',
        value: updatedLanguages
      }
    });
  };

  const handleSpecializationChange = (specialization) => {
    const currentSpecs = formData.tour_guide?.specializations || [];
    let updatedSpecs;
    
    if (currentSpecs.includes(specialization)) {
      updatedSpecs = currentSpecs.filter(spec => spec !== specialization);
    } else {
      updatedSpecs = [...currentSpecs, specialization];
    }
    
    handleChange({
      target: {
        name: 'tour_guide.specializations',
        value: updatedSpecs
      }
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    
    // For now, we'll store the file name. In production, you'd upload to server
    if (file) {
      handleChange({
        target: {
          name: 'tour_guide.verification_documents',
          value: [file.name]
        }
      });
    }
  };

  const availableLanguages = [
    'English', 'Sinhala', 'Tamil', 'German', 'French', 'Spanish', 
    'Chinese', 'Japanese', 'Italian', 'Russian', 'Arabic'
  ];

  const availableSpecializations = [
    'wildlife tours', 'cultural tours', 'adventure tours', 'historical tours',
    'nature tours', 'photography tours', 'food tours', 'temple tours',
    'beach tours', 'mountain tours', 'city tours', 'eco tours'
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium text-gray-900">Tour Guide Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="tour_guide.experience_level" className="block text-sm font-medium text-gray-700">
            Experience Level *
          </label>
          <select
            id="tour_guide.experience_level"
            name="tour_guide.experience_level"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['tour_guide.experience_level'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            value={formData.tour_guide?.experience_level || 'beginner'}
            onChange={handleChange}
          >
            <option value="beginner">Beginner (0-2 years)</option>
            <option value="intermediate">Intermediate (2-5 years)</option>
            <option value="experienced">Experienced (5-10 years)</option>
            <option value="expert">Expert (10+ years)</option>
          </select>
          {errors['tour_guide.experience_level'] && (
            <p className="mt-1 text-sm text-red-600">{errors['tour_guide.experience_level']}</p>
          )}
        </div>

        <div>
          <label htmlFor="tour_guide.hourly_rate" className="block text-sm font-medium text-gray-700">
            Hourly Rate (USD) *
          </label>
          <input
            id="tour_guide.hourly_rate"
            name="tour_guide.hourly_rate"
            type="number"
            min="0"
            step="0.01"
            className={`mt-1 block w-full px-3 py-2 border ${
              errors['tour_guide.hourly_rate'] ? 'border-red-300' : 'border-gray-300'
            } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
            placeholder="20.00"
            value={formData.tour_guide?.hourly_rate || ''}
            onChange={handleChange}
          />
          {errors['tour_guide.hourly_rate'] && (
            <p className="mt-1 text-sm text-red-600">{errors['tour_guide.hourly_rate']}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="tour_guide.license_number" className="block text-sm font-medium text-gray-700">
          License Number *
        </label>
        <input
          id="tour_guide.license_number"
          name="tour_guide.license_number"
          type="text"
          className={`mt-1 block w-full px-3 py-2 border ${
            errors['tour_guide.license_number'] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          placeholder="TG-2025-001"
          value={formData.tour_guide?.license_number || ''}
          onChange={handleChange}
        />
        {errors['tour_guide.license_number'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tour_guide.license_number']}</p>
        )}
      </div>

      <div>
        <label htmlFor="tour_guide.bio" className="block text-sm font-medium text-gray-700">
          Bio / Description *
        </label>
        <textarea
          id="tour_guide.bio"
          name="tour_guide.bio"
          rows={4}
          className={`mt-1 block w-full px-3 py-2 border ${
            errors['tour_guide.bio'] ? 'border-red-300' : 'border-gray-300'
          } rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm`}
          placeholder="Tell us about your experience and what makes you a great tour guide..."
          value={formData.tour_guide?.bio || ''}
          onChange={handleChange}
        />
        {errors['tour_guide.bio'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tour_guide.bio']}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Languages Spoken * (Select all that apply)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {availableLanguages.map((language) => (
            <label key={language} className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.tour_guide?.languages_spoken?.includes(language) || (language === 'English' && (!formData.tour_guide?.languages_spoken || formData.tour_guide.languages_spoken.length === 0))}
                onChange={() => handleLanguageChange(language)}
              />
              <span className="ml-2 text-sm text-gray-700">{language}</span>
            </label>
          ))}
        </div>
        {errors['tour_guide.languages_spoken'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tour_guide.languages_spoken']}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Specializations * (Select all that apply)
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
          {availableSpecializations.map((specialization) => (
            <label key={specialization} className="flex items-center">
              <input
                type="checkbox"
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                checked={formData.tour_guide?.specializations?.includes(specialization) || false}
                onChange={() => handleSpecializationChange(specialization)}
              />
              <span className="ml-2 text-sm text-gray-700 capitalize">{specialization}</span>
            </label>
          ))}
        </div>
        {errors['tour_guide.specializations'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tour_guide.specializations']}</p>
        )}
      </div>

      <div>
        <label htmlFor="verification_documents" className="block text-sm font-medium text-gray-700">
          Verification Documents * (Guide Certificate)
        </label>
        <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
          <div className="space-y-1 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="flex text-sm text-gray-600">
              <label
                htmlFor="verification_documents"
                className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
              >
                <span>Upload a file</span>
                <input
                  id="verification_documents"
                  name="verification_documents"
                  type="file"
                  className="sr-only"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={handleFileChange}
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-gray-500">PDF, PNG, JPG, DOC up to 10MB</p>
            {selectedFile && (
              <p className="text-sm text-green-600">Selected: {selectedFile.name}</p>
            )}
          </div>
        </div>
        {errors['tour_guide.verification_documents'] && (
          <p className="mt-1 text-sm text-red-600">{errors['tour_guide.verification_documents']}</p>
        )}
        <p className="mt-2 text-sm text-gray-500">
          Upload your tour guide certificate or license for verification
        </p>
      </div>
    </div>
  );
};

export default TourGuideForm;