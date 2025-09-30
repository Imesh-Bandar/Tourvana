import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const HotelManagerProfile = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    contact_number: '',
    hotel_name: '',
    description: '',
    license_number: '',
    facilities: [],
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      if (response.success) {
        const userData = response.data.user;
        setProfile(userData);
        setFormData({
          name: userData.name || '',
          contact_number: userData.contact_number || '',
          hotel_name: userData.roles?.hotel_manager?.hotel_name || '',
          description: userData.roles?.hotel_manager?.description || '',
          license_number: userData.roles?.hotel_manager?.license_number || '',
          facilities: userData.roles?.hotel_manager?.facilities || [],
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (field, value) => {
    const arr = value.split(',').map(item => item.trim()).filter(item => item);
    setFormData(prev => ({ ...prev, [field]: arr }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      let profileData;
      
      if (imageFile) {
        profileData = new FormData();
        profileData.append('name', formData.name);
        profileData.append('contact_number', formData.contact_number);
        profileData.append('profile_picture', imageFile);
        profileData.append('hotel_manager', JSON.stringify({
          hotel_name: formData.hotel_name,
          description: formData.description,
          license_number: formData.license_number,
          facilities: formData.facilities,
        }));
      } else {
        profileData = {
          name: formData.name,
          contact_number: formData.contact_number,
          hotel_manager: {
            hotel_name: formData.hotel_name,
            description: formData.description,
            license_number: formData.license_number,
            facilities: formData.facilities,
          },
        };
      }

      const response = await authAPI.updateProfile(profileData);

      if (response.success) {
        setSuccess('Profile updated successfully!');
        setImageFile(null);
        setImagePreview(null);
        fetchProfile();
        setIsEditing(false);
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      setError(error.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const facilityIcons = {
    'Swimming Pool': '🏊',
    'Fitness Center': '💪',
    'Free Wi-Fi': '📶',
    'Parking': '🚗',
    'Restaurant': '🍽️',
    'Spa': '💆',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {success && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg">
            {success}
          </div>
        )}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-6">
          <div className="relative h-48 bg-gradient-to-r from-blue-400 to-cyan-500">
            <div className="absolute -bottom-16 left-8">
              <div className="relative w-32 h-32 rounded bg-white border-4 border-white shadow-lg flex items-center justify-center overflow-hidden">
                {imagePreview ? (
                  <img src={imagePreview} alt="Profile preview" className="w-full h-full object-cover" />
                ) : profile?.profile_picture ? (
                  <img src={`http://localhost:8085${profile.profile_picture}`} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-6xl">🏨</span>
                )}
                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-cyan-600 text-white p-2 rounded-full cursor-pointer hover:bg-cyan-700">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    📷
                  </label>
                )}
              </div>
            </div>
          </div>
          <div className="pt-20 px-8 pb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {profile?.roles?.hotel_manager?.hotel_name || 'Hotel Name'}
                </h1>
                <p className="text-gray-600 mt-1">
                  License Number: {profile?.roles?.hotel_manager?.license_number || 'N/A'}
                </p>
              </div>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-6 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700"
                >
                  Edit Profile
                </button>
              ) : (
                <div className="space-x-2">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="px-6 py-2 bg-cyan-600 text-white rounded-lg hover:bg-cyan-700 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Name</label>
                <input
                  type="text"
                  name="hotel_name"
                  value={formData.hotel_name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
                <input
                  type="text"
                  name="license_number"
                  value={formData.license_number}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
            </div>
          ) : (
            <p className="text-gray-700">
              {profile?.roles?.hotel_manager?.description || 'No description provided'}
            </p>
          )}
        </div>

        {/* Facilities Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Facilities</h2>
          {isEditing ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facilities (comma-separated)
              </label>
              <input
                type="text"
                value={formData.facilities.join(', ')}
                onChange={(e) => handleArrayChange('facilities', e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                placeholder="Swimming Pool, Fitness Center, Free Wi-Fi, Parking, Restaurant, Spa"
              />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {profile?.roles?.hotel_manager?.facilities?.length > 0 ? (
                profile.roles.hotel_manager.facilities.map((facility, index) => (
                  <div
                    key={index}
                    className="border border-gray-200 rounded-lg p-4 flex flex-col items-center justify-center space-y-2 hover:border-cyan-500 transition-colors"
                  >
                    <span className="text-3xl">{facilityIcons[facility] || '✨'}</span>
                    <span className="text-sm text-gray-700 text-center">{facility}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 col-span-3">No facilities added yet</p>
              )}
            </div>
          )}
        </div>

        {/* Verification Status */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Verification Status</h2>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              profile?.roles?.hotel_manager?.approval_status === 'approved' 
                ? 'bg-green-100 text-green-800' 
                : profile?.roles?.hotel_manager?.approval_status === 'rejected'
                ? 'bg-red-100 text-red-800'
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {profile?.roles?.hotel_manager?.approval_status || 'pending'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelManagerProfile;