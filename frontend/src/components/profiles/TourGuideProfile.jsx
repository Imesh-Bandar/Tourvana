import React, { useState, useEffect } from 'react';
import { FaEdit, FaUser, FaLanguage, FaDollarSign, FaFileAlt, FaCertificate } from 'react-icons/fa';
import axios from 'axios';

const TourGuideProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);

  const languages = ['English', 'Spanish', 'French', 'German', 'Sinhala', 'Tamil'];
  const specializations = ['Historical Tours', 'Cultural Tours', 'Walking Tours', 'Adventure Tours', 'Wildlife Tours', 'Food Tours'];

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/user/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(response.data);
      setFormData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.put('/api/user/profile', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setProfile(formData);
      setIsEditing(false);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    }
  };

  const handleLanguageToggle = (language) => {
    const currentLanguages = formData.roles?.tour_guide?.languages_spoken || [];
    const updatedLanguages = currentLanguages.includes(language)
      ? currentLanguages.filter(l => l !== language)
      : [...currentLanguages, language];
    
    setFormData({
      ...formData,
      roles: {
        ...formData.roles,
        tour_guide: {
          ...formData.roles?.tour_guide,
          languages_spoken: updatedLanguages
        }
      }
    });
  };

  const handleSpecializationToggle = (specialization) => {
    const currentSpecs = formData.roles?.tour_guide?.specializations || [];
    const updatedSpecs = currentSpecs.includes(specialization)
      ? currentSpecs.filter(s => s !== specialization)
      : [...currentSpecs, specialization];
    
    setFormData({
      ...formData,
      roles: {
        ...formData.roles,
        tour_guide: {
          ...formData.roles?.tour_guide,
          specializations: updatedSpecs
        }
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                <img
                  src="/api/placeholder/64/64"
                  alt="Profile"
                  className="w-16 h-16 rounded-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <FaUser className="w-8 h-8 text-orange-600" style={{ display: 'none' }} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Tour Guide Profile</h1>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center text-sm text-gray-600">
                    <FaUser className="w-4 h-4 mr-1" />
                    Experienced Tour Guide
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition-colors flex items-center"
            >
              <FaEdit className="w-4 h-4 mr-2" />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* About Section */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">About</h2>
          </div>
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                {isEditing ? (
                  <textarea
                    value={formData.roles?.tour_guide?.bio || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        tour_guide: {
                          ...formData.roles?.tour_guide,
                          bio: e.target.value
                        }
                      }
                    })}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Tell us about your experience and what makes you a great guide"
                  />
                ) : (
                  <p className="text-gray-900">
                    {profile?.roles?.tour_guide?.bio || 
                    "I'm a passionate tour guide with over 5 years of experience, specializing in historical and cultural tours. I love sharing the rich history and vibrant culture of our city with visitors from around the world."}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Languages</label>
                {isEditing ? (
                  <div className="grid grid-cols-2 gap-2">
                    {languages.map((language) => (
                      <label key={language} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={(formData.roles?.tour_guide?.languages_spoken || []).includes(language)}
                          onChange={() => handleLanguageToggle(language)}
                          className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-700">{language}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">
                    {(profile?.roles?.tour_guide?.languages_spoken || ['English', 'Spanish', 'French']).join(', ')}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Specializations</label>
                {isEditing ? (
                  <div className="grid grid-cols-1 gap-2">
                    {specializations.map((spec) => (
                      <label key={spec} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={(formData.roles?.tour_guide?.specializations || []).includes(spec)}
                          onChange={() => handleSpecializationToggle(spec)}
                          className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-700">{spec}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">
                    {(profile?.roles?.tour_guide?.specializations || ['Historical Tours', 'Cultural Tours', 'Walking Tours']).join(', ')}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.roles?.tour_guide?.license_number || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        tour_guide: {
                          ...formData.roles?.tour_guide,
                          license_number: e.target.value
                        }
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-600">{profile?.roles?.tour_guide?.license_number || 'TG12345789'}</p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Pricing</h2>
          </div>
          <div className="px-6 py-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Hourly Rate</label>
              {isEditing ? (
                <div className="flex items-center">
                  <span className="text-gray-500 mr-2">$</span>
                  <input
                    type="number"
                    value={formData.roles?.tour_guide?.hourly_rate || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        tour_guide: {
                          ...formData.roles?.tour_guide,
                          hourly_rate: parseFloat(e.target.value)
                        }
                      }
                    })}
                    className="w-32 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <span className="text-gray-500 ml-2">/hour</span>
                </div>
              ) : (
                <p className="text-gray-900 text-lg font-semibold">
                  ${profile?.roles?.tour_guide?.hourly_rate || '50'}/hour
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Verification Documents */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Verification Documents</h2>
          </div>
          <div className="px-6 py-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border-2 border-teal-200 rounded-lg p-4 bg-teal-50">
                <div className="flex items-center justify-center w-full h-40 bg-teal-100 rounded-lg mb-4">
                  <div className="text-center">
                    <FaCertificate className="w-12 h-12 text-teal-600 mx-auto mb-2" />
                    <p className="text-sm text-teal-700 font-medium">MINIMAL TOURLEECE</p>
                    <p className="text-xs text-teal-600">TOUR GUIDE LICENSE</p>
                  </div>
                </div>
              </div>
              
              <div className="border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
                <div className="flex items-center justify-center w-full h-40 bg-gray-100 rounded-lg mb-4">
                  <div className="text-center">
                    <FaFileAlt className="w-12 h-12 text-gray-600 mx-auto mb-2" />
                    <p className="text-sm text-gray-700 font-medium">CERTIFICATE</p>
                    <p className="text-xs text-gray-600">YOUR WELFARE</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save Button */}
        {isEditing && (
          <div className="mt-8 flex justify-end space-x-4">
            <button
              onClick={() => setIsEditing(false)}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TourGuideProfile;