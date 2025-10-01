import React, { useState, useEffect } from 'react';
import { profileAPI, authAPI } from '../../services/api';

const ProfileEdit = ({ user, onUpdate, onCancel }) => {
  const [formData, setFormData] = useState({
    name: '',
    contact_number: '',
    roleData: {}
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [verificationDocuments, setVerificationDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState('');
  const [fetchingUser, setFetchingUser] = useState(!user);
  const [currentUser, setCurrentUser] = useState(user);

  useEffect(() => {
    const initializeUser = async () => {
      if (!user) {
        setFetchingUser(true);
        try {
          const response = await authAPI.getCurrentUser();
          if (response.success) {
            setCurrentUser(response.user);
          }
        } catch (error) {
          console.error('Error fetching user:', error);
        } finally {
          setFetchingUser(false);
        }
      } else {
        setCurrentUser(user);
      }
    };

    initializeUser();
  }, [user]);

  useEffect(() => {
    if (currentUser) {
      setFormData({
        name: currentUser.name || '',
        contact_number: currentUser.contact_number || '',
        roleData: getRoleSpecificData(currentUser)
      });
      setPreviewImage(currentUser.profile_picture || '');
    }
  }, [currentUser]);

  const getRoleSpecificData = (userData) => {
    const role = userData.role;
    if (!userData.roles || !userData.roles[role]) return {};

    const roleData = userData.roles[role];
    switch (role) {
      case 'tourist':
        return {
          nationality: roleData.nationality || '',
          preferred_language: roleData.preferred_language || '',
          interests: roleData.interests || []
        };
      case 'tour_guide':
        return {
          experience_level: roleData.experience_level || '',
          bio: roleData.bio || '',
          languages_spoken: roleData.languages_spoken || [],
          license_number: roleData.license_number || '',
          specializations: roleData.specializations || [],
          hourly_rate: roleData.hourly_rate || ''
        };
      case 'food_provider':
        return {
          business_name: roleData.business_name || '',
          description: roleData.description || '',
          cuisine_type: roleData.cuisine_type || [],
          license_number: roleData.license_number || '',
          delivery_areas: roleData.delivery_areas || []
        };
      case 'event_manager':
        return {
          organization_name: roleData.organization_name || '',
          description: roleData.description || '',
          license_number: roleData.license_number || '',
          event_categories: roleData.event_categories || []
        };
      case 'hotel_manager':
        return {
          hotel_name: roleData.hotel_name || '',
          description: roleData.description || '',
          license_number: roleData.license_number || '',
          facilities: roleData.facilities || []
        };
      default:
        return {};
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('role_')) {
      const roleField = name.replace('role_', '');
      setFormData(prev => ({
        ...prev,
        roleData: {
          ...prev.roleData,
          [roleField]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleArrayInputChange = (field, value) => {
    const arrayValue = value.split(',').map(item => item.trim()).filter(item => item);
    setFormData(prev => ({
      ...prev,
      roleData: {
        ...prev.roleData,
        [field]: arrayValue
      }
    }));
  };

  const handleFileChange = (e) => {
    const { name, files } = e.target;
    if (name === 'profile_picture' && files[0]) {
      setProfilePicture(files[0]);
      setPreviewImage(URL.createObjectURL(files[0]));
    } else if (name === 'verification_documents') {
      setVerificationDocuments(Array.from(files));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formDataToSend = new FormData();

      // Add basic fields
      formDataToSend.append('name', formData.name);
      formDataToSend.append('contact_number', formData.contact_number);
      formDataToSend.append('roleData', JSON.stringify(formData.roleData));

      // Add profile picture if selected
      if (profilePicture) {
        formDataToSend.append('profile_picture', profilePicture);
      }

      // Add verification documents if selected (for tour guides)
      if (verificationDocuments.length > 0) {
        verificationDocuments.forEach(doc => {
          formDataToSend.append('verification_documents', doc);
        });
      }

      const response = await profileAPI.updateProfile(formDataToSend);

      if (response.success) {
        // Refresh user data
        const updatedUser = await authAPI.getCurrentUser();
        onUpdate(updatedUser.user);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderRoleSpecificFields = () => {
    const role = user?.role;

    switch (role) {
      case 'tourist':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nationality
              </label>
              <input
                type="text"
                name="role_nationality"
                value={formData.roleData.nationality || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Preferred Language
              </label>
              <input
                type="text"
                name="role_preferred_language"
                value={formData.roleData.preferred_language || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Interests (comma-separated)
              </label>
              <input
                type="text"
                value={(formData.roleData.interests || []).join(', ')}
                onChange={(e) => handleArrayInputChange('interests', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="e.g., Adventure, Culture, Food"
              />
            </div>
          </>
        );

      case 'tour_guide':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience Level
              </label>
              <select
                name="role_experience_level"
                value={formData.roleData.experience_level || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Select Experience Level</option>
                <option value="beginner">Beginner (0-2 years)</option>
                <option value="intermediate">Intermediate (2-5 years)</option>
                <option value="experienced">Experienced (5-10 years)</option>
                <option value="expert">Expert (10+ years)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Bio
              </label>
              <textarea
                name="role_bio"
                value={formData.roleData.bio || ''}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Tell us about your experience and specialties..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Languages Spoken (comma-separated)
              </label>
              <input
                type="text"
                value={(formData.roleData.languages_spoken || []).join(', ')}
                onChange={(e) => handleArrayInputChange('languages_spoken', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="e.g., English, Spanish, French"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                License Number
              </label>
              <input
                type="text"
                name="role_license_number"
                value={formData.roleData.license_number || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Hourly Rate ($)
              </label>
              <input
                type="number"
                name="role_hourly_rate"
                value={formData.roleData.hourly_rate || ''}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specializations (comma-separated)
              </label>
              <input
                type="text"
                value={(formData.roleData.specializations || []).join(', ')}
                onChange={(e) => handleArrayInputChange('specializations', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="e.g., Historical Tours, Adventure Tours, Cultural Tours"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Verification Documents
              </label>
              <input
                type="file"
                name="verification_documents"
                onChange={handleFileChange}
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
              <p className="text-sm text-gray-500 mt-1">
                Upload your license, certifications, or other verification documents (max 5 files)
              </p>
            </div>
          </>
        );

      case 'food_provider':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Business Name
              </label>
              <input
                type="text"
                name="role_business_name"
                value={formData.roleData.business_name || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="role_description"
                value={formData.roleData.description || ''}
                onChange={handleInputChange}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Describe your food business..."
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cuisine Types (comma-separated)
              </label>
              <input
                type="text"
                value={(formData.roleData.cuisine_type || []).join(', ')}
                onChange={(e) => handleArrayInputChange('cuisine_type', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="e.g., Italian, Chinese, Mexican"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                License Number
              </label>
              <input
                type="text"
                name="role_license_number"
                value={formData.roleData.license_number || ''}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Delivery Areas (comma-separated)
              </label>
              <input
                type="text"
                value={(formData.roleData.delivery_areas || []).join(', ')}
                onChange={(e) => handleArrayInputChange('delivery_areas', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="e.g., Downtown, Uptown, Airport Area"
              />
            </div>
          </>
        );

      default:
        return null;
    }
  };

  if (fetchingUser) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
        <div className="text-center text-red-600">
          <p>Failed to load user profile. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Edit Profile</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Profile Picture */}
        <div className="flex items-center space-x-6">
          <div className="shrink-0">
            <img
              className="h-16 w-16 object-cover rounded-full"
              src={previewImage || '/default-avatar.png'}
              alt="Profile"
              onError={(e) => {
                e.target.src = '/default-avatar.png';
              }}
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Picture
            </label>
            <input
              type="file"
              name="profile_picture"
              onChange={handleFileChange}
              accept="image/*"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Contact Number
            </label>
            <input
              type="tel"
              name="contact_number"
              value={formData.contact_number}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Role-specific fields */}
        {renderRoleSpecificFields()}

        {/* Action buttons */}
        <div className="flex space-x-4 pt-6">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
          >
            {loading ? 'Updating...' : 'Update Profile'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-300 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-400 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileEdit;