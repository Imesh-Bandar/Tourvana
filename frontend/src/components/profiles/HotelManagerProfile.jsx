import React, { useState, useEffect } from 'react';
import { FaEdit, FaHotel, FaSwimmingPool, FaDumbbell, FaWifi, FaCar, FaUtensils, FaSpa } from 'react-icons/fa';
import axios from 'axios';

const HotelManagerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);

  const availableFacilities = [
    { id: 'Swimming Pool', icon: FaSwimmingPool, label: 'Swimming Pool' },
    { id: 'Fitness Center', icon: FaDumbbell, label: 'Fitness Center' },
    { id: 'Free Wi-Fi', icon: FaWifi, label: 'Free Wi-Fi' },
    { id: 'Parking', icon: FaCar, label: 'Parking' },
    { id: 'Restaurant', icon: FaUtensils, label: 'Restaurant' },
    { id: 'Spa', icon: FaSpa, label: 'Spa' }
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

  const handleFacilityToggle = (facility) => {
    const currentFacilities = formData.roles?.hotel_manager?.facilities || [];
    const updatedFacilities = currentFacilities.includes(facility)
      ? currentFacilities.filter(f => f !== facility)
      : [...currentFacilities, facility];
    
    setFormData({
      ...formData,
      roles: {
        ...formData.roles,
        hotel_manager: {
          ...formData.roles?.hotel_manager,
          facilities: updatedFacilities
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
              <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                <img
                  src="/api/placeholder/64/64"
                  alt="Hotel"
                  className="w-16 h-16 rounded-lg object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
                <FaHotel className="w-8 h-8 text-blue-600" style={{ display: 'none' }} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Hotel Profile</h1>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center text-sm text-gray-600">
                    <FaHotel className="w-4 h-4 mr-1" />
                    The Grand Oasis Hotel
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-1">License Number: 123456789</p>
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Hotel Name</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.roles?.hotel_manager?.hotel_name || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        hotel_manager: {
                          ...formData.roles?.hotel_manager,
                          hotel_name: e.target.value
                        }
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-900">{profile?.roles?.hotel_manager?.hotel_name || 'The Grand Oasis Hotel'}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.roles?.hotel_manager?.license_number || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        hotel_manager: {
                          ...formData.roles?.hotel_manager,
                          license_number: e.target.value
                        }
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-600">{profile?.roles?.hotel_manager?.license_number || '123456789'}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                {isEditing ? (
                  <textarea
                    value={formData.roles?.hotel_manager?.description || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        hotel_manager: {
                          ...formData.roles?.hotel_manager,
                          description: e.target.value
                        }
                      }
                    })}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Describe your hotel and its unique features"
                  />
                ) : (
                  <p className="text-gray-900">
                    {profile?.roles?.hotel_manager?.description || 
                    "The Grand Oasis Hotel offers luxurious accommodations and exceptional service in the heart of the city. Our hotel features a variety of amenities, including a fitness center, spa, and multiple dining options. We are committed to providing a memorable experience for all our guests."}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Facilities Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Facilities</h2>
          </div>
          <div className="px-6 py-6">
            {isEditing ? (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {availableFacilities.map((facility) => (
                  <label key={facility.id} className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={(formData.roles?.hotel_manager?.facilities || []).includes(facility.id)}
                      onChange={() => handleFacilityToggle(facility.id)}
                      className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                    <facility.icon className="w-5 h-5 text-gray-600 mr-2" />
                    <span className="text-sm text-gray-700">{facility.label}</span>
                  </label>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {(profile?.roles?.hotel_manager?.facilities || ['Swimming Pool', 'Fitness Center', 'Free Wi-Fi', 'Parking', 'Restaurant', 'Spa']).map((facilityName) => {
                  const facility = availableFacilities.find(f => f.id === facilityName);
                  const IconComponent = facility?.icon || FaHotel;
                  
                  return (
                    <div key={facilityName} className="flex flex-col items-center p-4 border border-gray-200 rounded-lg">
                      <IconComponent className="w-8 h-8 text-blue-600 mb-2" />
                      <span className="text-sm text-gray-700 text-center">{facilityName}</span>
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

export default HotelManagerProfile;