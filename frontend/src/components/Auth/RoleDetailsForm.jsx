import React from 'react';
import FileUpload from '../common/FileUpload';

const RoleDetailsForm = ({ formData, setFormData }) => {
  const handleRoleDataChange = (role, field, value) => {
    setFormData(prev => ({
      ...prev,
      [role]: {
        ...prev[role],
        [field]: value,
      },
    }));
  };

  const handleArrayChange = (role, field, value) => {
    const arr = value.split(',').map(item => item.trim()).filter(item => item);
    handleRoleDataChange(role, field, arr);
  };

  const handleFileUpload = (role, field, files) => {
    handleRoleDataChange(role, field, files);
  };

  switch (formData.role) {
    case 'tour_guide':
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Tour Guide Information</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
            <textarea
              value={formData.tour_guide.bio}
              onChange={(e) => handleRoleDataChange('tour_guide', 'bio', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              rows="3"
              placeholder="Tell us about your experience..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
            <select
              value={formData.tour_guide.experience_level}
              onChange={(e) => handleRoleDataChange('tour_guide', 'experience_level', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
            >
              <option value="">Select level</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="expert">Expert</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Languages Spoken (comma-separated)</label>
            <input
              type="text"
              onChange={(e) => handleArrayChange('tour_guide', 'languages_spoken', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="English, Sinhala, Tamil"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
            <input
              type="text"
              value={formData.tour_guide.license_number}
              onChange={(e) => handleRoleDataChange('tour_guide', 'license_number', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="TG123456"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Specializations (comma-separated)</label>
            <input
              type="text"
              onChange={(e) => handleArrayChange('tour_guide', 'specializations', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Historical Tours, Cultural Tours"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hourly Rate ($)</label>
            <input
              type="number"
              value={formData.tour_guide.hourly_rate}
              onChange={(e) => handleRoleDataChange('tour_guide', 'hourly_rate', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="50"
            />
          </div>
          <div>
            <FileUpload
              label="Verification Documents"
              accept="image/*,application/pdf"
              multiple={true}
              maxFiles={5}
              maxSize={10}
              required={true}
              onChange={(files) => handleFileUpload('tour_guide', 'verification_documents', files)}
              helperText="Upload your tour guide license, certifications, ID copy, and any other relevant documents. Accepted formats: Images (JPEG, PNG) and PDF files."
            />
          </div>
        </div>
      );

    case 'food_provider':
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Food Provider Information</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Business Name *</label>
            <input
              type="text"
              required
              value={formData.food_provider.business_name}
              onChange={(e) => handleRoleDataChange('food_provider', 'business_name', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Mandi Food"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.food_provider.description}
              onChange={(e) => handleRoleDataChange('food_provider', 'description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              rows="3"
              placeholder="Tell us about your business..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Type (comma-separated)</label>
            <input
              type="text"
              onChange={(e) => handleArrayChange('food_provider', 'cuisine_type', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Italian, Sri Lankan"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
            <input
              type="text"
              value={formData.food_provider.license_number}
              onChange={(e) => handleRoleDataChange('food_provider', 'license_number', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="1234567890"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Areas (comma-separated)</label>
            <input
              type="text"
              onChange={(e) => handleArrayChange('food_provider', 'delivery_areas', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Downtown, Midtown"
            />
          </div>
          <div>
            <FileUpload
              label="Business Documents"
              accept="image/*,application/pdf"
              multiple={true}
              maxFiles={5}
              maxSize={10}
              onChange={(files) => handleFileUpload('food_provider', 'verification_documents', files)}
              helperText="Upload your business license, food handler's permit, health certificates, and other relevant documents."
            />
          </div>
        </div>
      );

    case 'event_manager':
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Event Manager Information</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name *</label>
            <input
              type="text"
              required
              value={formData.event_manager.organization_name}
              onChange={(e) => handleRoleDataChange('event_manager', 'organization_name', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="City Events Co."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.event_manager.description}
              onChange={(e) => handleRoleDataChange('event_manager', 'description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              rows="3"
              placeholder="Tell us about your organization..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
            <input
              type="text"
              value={formData.event_manager.license_number}
              onChange={(e) => handleRoleDataChange('event_manager', 'license_number', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="1234567890"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Categories (comma-separated)</label>
            <input
              type="text"
              onChange={(e) => handleArrayChange('event_manager', 'event_categories', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Concerts, Festivals, Workshops"
            />
          </div>
          <div>
            <FileUpload
              label="Business Documents"
              accept="image/*,application/pdf"
              multiple={true}
              maxFiles={5}
              maxSize={10}
              onChange={(files) => handleFileUpload('event_manager', 'verification_documents', files)}
              helperText="Upload your event management license, business registration, insurance certificates, and other relevant documents."
            />
          </div>
        </div>
      );

    case 'hotel_manager':
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Hotel Manager Information</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Name *</label>
            <input
              type="text"
              required
              value={formData.hotel_manager.hotel_name}
              onChange={(e) => handleRoleDataChange('hotel_manager', 'hotel_name', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="The Grand Oasis Hotel"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.hotel_manager.description}
              onChange={(e) => handleRoleDataChange('hotel_manager', 'description', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              rows="3"
              placeholder="Tell us about your hotel..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
            <input
              type="text"
              value={formData.hotel_manager.license_number}
              onChange={(e) => handleRoleDataChange('hotel_manager', 'license_number', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="123456789"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Facilities (comma-separated)</label>
            <input
              type="text"
              onChange={(e) => handleArrayChange('hotel_manager', 'facilities', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
              placeholder="Swimming Pool, Fitness Center, Free Wi-Fi"
            />
          </div>
          <div>
            <FileUpload
              label="Hotel Documents"
              accept="image/*,application/pdf"
              multiple={true}
              maxFiles={5}
              maxSize={10}
              onChange={(files) => handleFileUpload('hotel_manager', 'verification_documents', files)}
              helperText="Upload your hotel license, tourism board registration, safety certificates, and other relevant documents."
            />
          </div>
        </div>
      );

    default:
      return null;
  }
};

export default RoleDetailsForm;