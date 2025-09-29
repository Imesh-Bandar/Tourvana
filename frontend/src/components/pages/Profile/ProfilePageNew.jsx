import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../../context/AuthContext';
import profileService from '../../../services/profileService';
import {
  CameraIcon,
  PencilIcon,
  CheckIcon,
  XMarkIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  CalendarIcon,
  StarIcon,
  BriefcaseIcon,
  GlobeAltIcon,
  HeartIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline';

function ProfilePageNew() {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    contact_number: user?.contact_number || '',
    profile_picture: user?.profile_picture || ''
  });

  const [roleData, setRoleData] = useState({});

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        contact_number: user.contact_number || '',
        profile_picture: user.profile_picture || ''
      });

      // Initialize role-specific data
      if (user.roles && user.primary_role) {
        setRoleData(user.roles[user.primary_role] || {});
      }
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRoleDataChange = (e) => {
    const { name, value } = e.target;
    setRoleData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleArrayInputChange = (field, value) => {
    const array = value.split(',').map(item => item.trim()).filter(item => item);
    setRoleData(prev => ({
      ...prev,
      [field]: array
    }));
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      setMessage({ type: 'error', text: 'Please select an image file' });
      return;
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'Image size must be less than 5MB' });
      return;
    }

    try {
      setUploadingImage(true);
      setMessage({ type: '', text: '' });

      const response = await profileService.uploadProfilePicture(file);
      
      // Update form data and user context
      const newProfilePicture = response.data.profile_picture;
      setFormData(prev => ({ ...prev, profile_picture: newProfilePicture }));
      
      // Update user in context
      updateUser({ ...user, profile_picture: newProfilePicture });

      setMessage({ type: 'success', text: 'Profile picture updated successfully!' });
    } catch (error) {
      console.error('Image upload error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to upload image' });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Update basic profile
      const basicUpdates = {};
      Object.keys(formData).forEach(key => {
        if (formData[key] !== (user[key] || '') && key !== 'profile_picture') {
          basicUpdates[key] = formData[key];
        }
      });

      if (Object.keys(basicUpdates).length > 0) {
        await profileService.updateProfile(basicUpdates);
      }

      // Update role-specific data
      if (Object.keys(roleData).length > 0) {
        await profileService.updateRoleProfile(roleData);
      }

      // Update user in context
      updateUser({
        ...user,
        ...basicUpdates,
        roles: {
          ...user.roles,
          [user.primary_role]: roleData
        }
      });

      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } catch (error) {
      console.error('Profile update error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      contact_number: user?.contact_number || '',
      profile_picture: user?.profile_picture || ''
    });
    
    if (user?.roles && user?.primary_role) {
      setRoleData(user.roles[user.primary_role] || {});
    }
    
    setIsEditing(false);
    setMessage({ type: '', text: '' });
  };

  const getRoleIcon = (role) => {
    const icons = {
      tourist: GlobeAltIcon,
      tour_guide: MapPinIcon,
      food_provider: HeartIcon,
      event_manager: CalendarIcon,
      hotel_manager: BriefcaseIcon,
      admin: StarIcon
    };
    return icons[role] || UserCircleIcon;
  };

  const getRoleColor = (role) => {
    const colors = {
      tourist: 'bg-blue-100 text-blue-800',
      tour_guide: 'bg-green-100 text-green-800',
      food_provider: 'bg-orange-100 text-orange-800',
      event_manager: 'bg-purple-100 text-purple-800',
      hotel_manager: 'bg-indigo-100 text-indigo-800',
      admin: 'bg-red-100 text-red-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  const RoleIcon = getRoleIcon(user?.primary_role);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="text-gray-600 mt-1">Manage your account information and preferences</p>
        </div>

        {/* Message Alert */}
        {message.text && (
          <div className={`mb-6 p-4 rounded-xl flex items-center ${
            message.type === 'success' 
              ? 'bg-green-50 text-green-800 border border-green-200' 
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}>
            {message.type === 'success' ? (
              <CheckIcon className="w-5 h-5 mr-3 flex-shrink-0" />
            ) : (
              <XMarkIcon className="w-5 h-5 mr-3 flex-shrink-0" />
            )}
            <span className="flex-1">{message.text}</span>
            <button
              onClick={() => setMessage({ type: '', text: '' })}
              className="ml-3 text-current opacity-70 hover:opacity-100"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm p-6 sticky top-8">
              {/* Profile Picture */}
              <div className="text-center mb-6">
                <div className="relative inline-block">
                  <div className="w-32 h-32 rounded-full overflow-hidden bg-gray-200 mx-auto">
                    {formData.profile_picture ? (
                      <img
                        src={formData.profile_picture}
                        alt={user?.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                        <span className="text-white text-4xl font-bold">
                          {user?.name?.charAt(0)?.toUpperCase() || '?'}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  {/* Upload Button */}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingImage}
                    className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {uploadingImage ? (
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    ) : (
                      <CameraIcon className="w-5 h-5" />
                    )}
                  </button>
                  
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                <h2 className="text-2xl font-bold text-gray-900 mt-4">{user?.name}</h2>
                <p className="text-gray-600">{user?.email}</p>
                
                <div className="flex items-center justify-center mt-3">
                  <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getRoleColor(user?.primary_role)}`}>
                    <RoleIcon className="w-4 h-4 mr-1" />
                    {user?.primary_role?.replace('_', ' ')}
                  </span>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="space-y-3">
                <div className="flex items-center text-sm text-gray-600">
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  Joined {new Date(user?.created_at).toLocaleDateString()}
                </div>
                {user?.contact_number && (
                  <div className="flex items-center text-sm text-gray-600">
                    <PhoneIcon className="w-4 h-4 mr-2" />
                    {user.contact_number}
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-600">
                  <StarIcon className="w-4 h-4 mr-2" />
                  Status: {user?.verification_status}
                </div>
              </div>

              {/* Edit Button */}
              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full mt-6 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
                >
                  <PencilIcon className="w-4 h-4" />
                  <span>Edit Profile</span>
                </button>
              )}
            </div>
          </div>

          {/* Profile Form */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      {isEditing ? (
                        <input
                          type="text"
                          name="name"
                          value={formData.name}
                          onChange={handleInputChange}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      ) : (
                        <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{user?.name || 'Not provided'}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address
                      </label>
                      <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-600 flex items-center">
                        <EnvelopeIcon className="w-4 h-4 mr-2" />
                        {user?.email}
                        <span className="ml-2 text-xs text-gray-500">(Cannot be changed)</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number
                      </label>
                      {isEditing ? (
                        <input
                          type="tel"
                          name="contact_number"
                          value={formData.contact_number}
                          onChange={handleInputChange}
                          placeholder="+1 (555) 123-4567"
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                      ) : (
                        <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{user?.contact_number || 'Not provided'}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Account Type
                      </label>
                      <div className="px-4 py-3 bg-gray-50 rounded-lg text-gray-600 flex items-center">
                        <RoleIcon className="w-4 h-4 mr-2" />
                        {user?.primary_role?.replace('_', ' ')}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Role-specific Information */}
                {user?.primary_role && user.primary_role !== 'admin' && (
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      {user.primary_role.replace('_', ' ')} Information
                    </h3>
                    
                    <RoleSpecificFields
                      role={user.primary_role}
                      data={roleData}
                      isEditing={isEditing}
                      onChange={handleRoleDataChange}
                      onArrayChange={handleArrayInputChange}
                    />
                  </div>
                )}

                {/* Form Actions */}
                {isEditing && (
                  <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={loading}
                      className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          <span>Saving...</span>
                        </>
                      ) : (
                        <>
                          <CheckIcon className="w-4 h-4" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Role-specific fields component
function RoleSpecificFields({ role, data, isEditing, onChange, onArrayChange }) {
  switch (role) {
    case 'tourist':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nationality</label>
            {isEditing ? (
              <input
                type="text"
                name="nationality"
                value={data.nationality || ''}
                onChange={onChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.nationality || 'Not provided'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Language</label>
            {isEditing ? (
              <input
                type="text"
                name="preferred_language"
                value={data.preferred_language || ''}
                onChange={onChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.preferred_language || 'Not provided'}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Interests (comma-separated)</label>
            {isEditing ? (
              <input
                type="text"
                value={Array.isArray(data.interests) ? data.interests.join(', ') : ''}
                onChange={(e) => onArrayChange('interests', e.target.value)}
                placeholder="e.g., Adventure, Culture, Food, History"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                {Array.isArray(data.interests) && data.interests.length > 0 
                  ? data.interests.join(', ') 
                  : 'Not provided'}
              </p>
            )}
          </div>
        </div>
      );

    case 'tour_guide':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
            {isEditing ? (
              <select
                name="experience_level"
                value={data.experience_level || 'beginner'}
                onChange={onChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="expert">Expert</option>
              </select>
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900 capitalize">{data.experience_level || 'Not provided'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hourly Rate ($)</label>
            {isEditing ? (
              <input
                type="number"
                name="hourly_rate"
                value={data.hourly_rate || ''}
                onChange={onChange}
                min="0"
                step="0.01"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">${data.hourly_rate || '0'}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
            {isEditing ? (
              <textarea
                name="bio"
                value={data.bio || ''}
                onChange={onChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Tell us about your guiding experience..."
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.bio || 'Not provided'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Languages Spoken (comma-separated)</label>
            {isEditing ? (
              <input
                type="text"
                value={Array.isArray(data.languages_spoken) ? data.languages_spoken.join(', ') : ''}
                onChange={(e) => onArrayChange('languages_spoken', e.target.value)}
                placeholder="e.g., English, Spanish, French"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                {Array.isArray(data.languages_spoken) && data.languages_spoken.length > 0 
                  ? data.languages_spoken.join(', ') 
                  : 'Not provided'}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Specializations (comma-separated)</label>
            {isEditing ? (
              <input
                type="text"
                value={Array.isArray(data.specializations) ? data.specializations.join(', ') : ''}
                onChange={(e) => onArrayChange('specializations', e.target.value)}
                placeholder="e.g., History, Nature, Adventure"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                {Array.isArray(data.specializations) && data.specializations.length > 0 
                  ? data.specializations.join(', ') 
                  : 'Not provided'}
              </p>
            )}
          </div>
        </div>
      );

    case 'food_provider':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Business Name</label>
            {isEditing ? (
              <input
                type="text"
                name="business_name"
                value={data.business_name || ''}
                onChange={onChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.business_name || 'Not provided'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Type (comma-separated)</label>
            {isEditing ? (
              <input
                type="text"
                value={Array.isArray(data.cuisine_type) ? data.cuisine_type.join(', ') : ''}
                onChange={(e) => onArrayChange('cuisine_type', e.target.value)}
                placeholder="e.g., Italian, Chinese, Local"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                {Array.isArray(data.cuisine_type) && data.cuisine_type.length > 0 
                  ? data.cuisine_type.join(', ') 
                  : 'Not provided'}
              </p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            {isEditing ? (
              <textarea
                name="description"
                value={data.description || ''}
                onChange={onChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your food business..."
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.description || 'Not provided'}</p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Areas (comma-separated)</label>
            {isEditing ? (
              <input
                type="text"
                value={Array.isArray(data.delivery_areas) ? data.delivery_areas.join(', ') : ''}
                onChange={(e) => onArrayChange('delivery_areas', e.target.value)}
                placeholder="e.g., Downtown, Airport, Beach Area"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                {Array.isArray(data.delivery_areas) && data.delivery_areas.length > 0 
                  ? data.delivery_areas.join(', ') 
                  : 'Not provided'}
              </p>
            )}
          </div>
        </div>
      );

    case 'event_manager':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name</label>
            {isEditing ? (
              <input
                type="text"
                name="organization_name"
                value={data.organization_name || ''}
                onChange={onChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.organization_name || 'Not provided'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Categories (comma-separated)</label>
            {isEditing ? (
              <input
                type="text"
                value={Array.isArray(data.event_categories) ? data.event_categories.join(', ') : ''}
                onChange={(e) => onArrayChange('event_categories', e.target.value)}
                placeholder="e.g., Concerts, Festivals, Workshops"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                {Array.isArray(data.event_categories) && data.event_categories.length > 0 
                  ? data.event_categories.join(', ') 
                  : 'Not provided'}
              </p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            {isEditing ? (
              <textarea
                name="description"
                value={data.description || ''}
                onChange={onChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your event management services..."
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.description || 'Not provided'}</p>
            )}
          </div>
        </div>
      );

    case 'hotel_manager':
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Name</label>
            {isEditing ? (
              <input
                type="text"
                name="hotel_name"
                value={data.hotel_name || ''}
                onChange={onChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.hotel_name || 'Not provided'}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Facilities (comma-separated)</label>
            {isEditing ? (
              <input
                type="text"
                value={Array.isArray(data.facilities) ? data.facilities.join(', ') : ''}
                onChange={(e) => onArrayChange('facilities', e.target.value)}
                placeholder="e.g., WiFi, Pool, Spa, Restaurant"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">
                {Array.isArray(data.facilities) && data.facilities.length > 0 
                  ? data.facilities.join(', ') 
                  : 'Not provided'}
              </p>
            )}
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            {isEditing ? (
              <textarea
                name="description"
                value={data.description || ''}
                onChange={onChange}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Describe your hotel..."
              />
            ) : (
              <p className="px-4 py-3 bg-gray-50 rounded-lg text-gray-900">{data.description || 'Not provided'}</p>
            )}
          </div>
        </div>
      );

    default:
      return null;
  }
}

export default ProfilePageNew;