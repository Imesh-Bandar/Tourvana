import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const TourGuideProfile = () => {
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
    bio: '',
    experience_level: '',
    languages_spoken: [],
    license_number: '',
    specializations: [],
    hourly_rate: '',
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
          bio: userData.roles?.tour_guide?.bio || '',
          experience_level: userData.roles?.tour_guide?.experience_level || '',
          languages_spoken: userData.roles?.tour_guide?.languages_spoken || [],
          license_number: userData.roles?.tour_guide?.license_number || '',
          specializations: userData.roles?.tour_guide?.specializations || [],
          hourly_rate: userData.roles?.tour_guide?.hourly_rate || '',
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
      // Create FormData if there's an image, otherwise use JSON
      let profileData;
      
      if (imageFile) {
        profileData = new FormData();
        profileData.append('name', formData.name);
        profileData.append('contact_number', formData.contact_number);
        profileData.append('profile_picture', imageFile);
        
        // Add tour guide data as JSON string
        profileData.append('tour_guide', JSON.stringify({
          bio: formData.bio,
          experience_level: formData.experience_level,
          languages_spoken: formData.languages_spoken,
          license_number: formData.license_number,
          specializations: formData.specializations,
          hourly_rate: parseFloat(formData.hourly_rate) || 0,
        }));
      } else {
        profileData = {
          name: formData.name,
          contact_number: formData.contact_number,
          tour_guide: {
            bio: formData.bio,
            experience_level: formData.experience_level,
            languages_spoken: formData.languages_spoken,
            license_number: formData.license_number,
            specializations: formData.specializations,
            hourly_rate: parseFloat(formData.hourly_rate) || 0,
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
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="relative w-32 h-32 rounded-full bg-orange-100 flex items-center justify-center overflow-hidden">
                {imagePreview ? (
                  <img src={imagePreview} alt="Profile preview" className="w-full h-full object-cover" />
                ) : profile?.profile_picture ? (
                  <img src={`http://localhost:8085${profile.profile_picture}`} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-5xl">👨‍💼</span>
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
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{profile?.name}</h1>
                <p className="text-gray-600">Experienced Tour Guide</p>
              </div>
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

        {/* About Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contact Number</label>
                <input
                  type="tel"
                  name="contact_number"
                  value={formData.contact_number}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  rows="4"
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
                <select
                  name="experience_level"
                  value={formData.experience_level}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                >
                  <option value="">Select level</option>
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="expert">Expert</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Languages (comma-separated)</label>
                <input
                  type="text"
                  value={formData.languages_spoken.join(', ')}
                  onChange={(e) => handleArrayChange('languages_spoken', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                  placeholder="English, Spanish, French"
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
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Specializations (comma-separated)</label>
                <input
                  type="text"
                  value={formData.specializations.join(', ')}
                  onChange={(e) => handleArrayChange('specializations', e.target.value)}
                  className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
                  placeholder="Historical Tours, Cultural Tours"
                />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Bio</h3>
                <p className="text-gray-900">{profile?.roles?.tour_guide?.bio || 'No bio provided'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Languages</h3>
                <p className="text-gray-900">{profile?.roles?.tour_guide?.languages_spoken?.join(', ') || 'Not specified'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">Specializations</h3>
                <p className="text-gray-900">{profile?.roles?.tour_guide?.specializations?.join(', ') || 'Not specified'}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-700 mb-2">License Number</h3>
                <p className="text-gray-900">{profile?.roles?.tour_guide?.license_number || 'Not provided'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Pricing</h2>
          {isEditing ? (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hourly Rate ($)</label>
              <input
                type="number"
                name="hourly_rate"
                value={formData.hourly_rate}
                onChange={handleChange}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          ) : (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Hourly Rate</h3>
              <p className="text-2xl font-bold text-gray-900">
                ${profile?.roles?.tour_guide?.hourly_rate || 0}/hour
              </p>
            </div>
          )}
        </div>

        {/* Verification Status */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Verification Status</h2>
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              profile?.roles?.tour_guide?.approval_status === 'approved' 
                ? 'bg-green-100 text-green-800' 
                : profile?.roles?.tour_guide?.approval_status === 'rejected'
                ? 'bg-red-100 text-red-800'
                : 'bg-yellow-100 text-yellow-800'
            }`}>
              {profile?.roles?.tour_guide?.approval_status || 'pending'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TourGuideProfile;