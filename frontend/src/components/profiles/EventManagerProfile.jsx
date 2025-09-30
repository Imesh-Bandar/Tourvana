import React, { useState, useEffect } from 'react';
import { FaEdit, FaCalendarAlt, FaMusic, FaGraduationCap, FaBriefcase, FaTheaterMasks, FaFutbol } from 'react-icons/fa';
import axios from 'axios';

const EventManagerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);

  const eventCategories = [
    { id: 'Concerts', icon: FaMusic, label: 'Concerts' },
    { id: 'Festivals', icon: FaTheaterMasks, label: 'Festivals' },
    { id: 'Workshops', icon: FaGraduationCap, label: 'Workshops' },
    { id: 'Corporate Events', icon: FaBriefcase, label: 'Corporate Events' },
    { id: 'Cultural Events', icon: FaTheaterMasks, label: 'Cultural Events' },
    { id: 'Sports Events', icon: FaFutbol, label: 'Sports Events' }
  ];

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

  const handleCategoryToggle = (category) => {
    const currentCategories = formData.roles?.event_manager?.event_categories || [];
    const updatedCategories = currentCategories.includes(category)
      ? currentCategories.filter(c => c !== category)
      : [...currentCategories, category];
    
    setFormData({
      ...formData,
      roles: {
        ...formData.roles,
        event_manager: {
          ...formData.roles?.event_manager,
          event_categories: updatedCategories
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
                <FaCalendarAlt className="w-8 h-8 text-orange-600" style={{ display: 'none' }} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">City Events Co.</h1>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center text-sm text-gray-600">
                    <FaCalendarAlt className="w-4 h-4 mr-1" />
                    Event Management Company
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-1">License No. 1234567890</p>
                <p className="text-sm text-gray-500">Event Categories: Concerts, Festivals, Workshops</p>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.roles?.event_manager?.organization_name || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        event_manager: {
                          ...formData.roles?.event_manager,
                          organization_name: e.target.value
                        }
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{profile?.roles?.event_manager?.organization_name || 'City Events Co.'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.roles?.event_manager?.license_number || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        event_manager: {
                          ...formData.roles?.event_manager,
                          license_number: e.target.value
                        }
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-600">{profile?.roles?.event_manager?.license_number || '1234567890'}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                {isEditing ? (
                  <textarea
                    value={formData.roles?.event_manager?.description || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        event_manager: {
                          ...formData.roles?.event_manager,
                          description: e.target.value
                        }
                      }
                    })}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe your organization and event management services"
                  />
                ) : (
                  <p className="text-gray-900">
                    {profile?.roles?.event_manager?.description || 
                    "City Events Co. is a premier event management company specializing in creating unforgettable experiences. From large-scale concerts and vibrant festivals to intimate workshops and corporate events, we handle every detail with precision and creativity. Our team of experienced professionals is dedicated to delivering exceptional events that exceed expectations and leave a lasting impression."}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Event Categories Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Event Categories</h2>
          </div>
          <div className="px-6 py-6">
            {isEditing ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {eventCategories.map((category) => (
                  <label key={category.id} className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(formData.roles?.event_manager?.event_categories || []).includes(category.id)}
                      onChange={() => handleCategoryToggle(category.id)}
                      className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <category.icon className="w-5 h-5 text-gray-600 mr-2" />
                    <span className="text-sm text-gray-700">{category.label}</span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {(profile?.roles?.event_manager?.event_categories || ['Concerts', 'Festivals', 'Workshops']).map((categoryName) => {
                  const category = eventCategories.find(c => c.id === categoryName);
                  const IconComponent = category?.icon || FaCalendarAlt;
                  
                  return (
                    <div key={categoryName} className="flex flex-col items-center p-4 border border-gray-200 rounded-lg">
                      <IconComponent className="w-8 h-8 text-blue-600 mb-2" />
                      <span className="text-sm text-gray-700 text-center">{categoryName}</span>
                    </div>
                  );
                })}
              </div>
            )}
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

export default EventManagerProfile;