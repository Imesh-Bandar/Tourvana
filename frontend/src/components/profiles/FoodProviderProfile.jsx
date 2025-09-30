import React, { useState, useEffect } from 'react';
import { FaEdit, FaUser, FaStar, FaThumbsUp, FaThumbsDown, FaComment, FaUtensils } from 'react-icons/fa';
import axios from 'axios';

const FoodProviderProfile = () => {
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({});
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);

  const cuisineTypes = ['Italian', 'Chinese', 'Indian', 'Sri Lankan', 'Thai', 'Japanese', 'Mexican', 'Mediterranean'];

  useEffect(() => {
    fetchProfile();
    fetchReviews();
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

  const fetchReviews = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/food/reviews', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setReviews(response.data || []);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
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

  const handleCuisineToggle = (cuisine) => {
    const currentCuisines = formData.roles?.food_provider?.cuisine_type || [];
    const updatedCuisines = currentCuisines.includes(cuisine)
      ? currentCuisines.filter(c => c !== cuisine)
      : [...currentCuisines, cuisine];
    
    setFormData({
      ...formData,
      roles: {
        ...formData.roles,
        food_provider: {
          ...formData.roles?.food_provider,
          cuisine_type: updatedCuisines
        }
      }
    });
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <FaStar
        key={index}
        className={`w-4 h-4 ${index < rating ? 'text-yellow-400' : 'text-gray-300'}`}
      />
    ));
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
                <h1 className="text-2xl font-bold text-gray-900">Mandi Food</h1>
                <div className="flex items-center space-x-4 mt-1">
                  <div className="flex items-center text-sm text-gray-600">
                    <FaUtensils className="w-4 h-4 mr-1" />
                    Authentic Italian Cuisine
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
                <label className="block text-sm font-medium text-gray-700 mb-2">Cuisine Type</label>
                {isEditing ? (
                  <div className="grid grid-cols-2 gap-2">
                    {cuisineTypes.map((cuisine) => (
                      <label key={cuisine} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={(formData.roles?.food_provider?.cuisine_type || []).includes(cuisine)}
                          onChange={() => handleCuisineToggle(cuisine)}
                          className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                        />
                        <span className="text-sm text-gray-700">{cuisine}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">
                    {(profile?.roles?.food_provider?.cuisine_type || ['Italian']).join(', ')}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">License Number</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.roles?.food_provider?.license_number || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        food_provider: {
                          ...formData.roles?.food_provider,
                          license_number: e.target.value
                        }
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ) : (
                  <p className="text-gray-600">{profile?.roles?.food_provider?.license_number || '1234567890'}</p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Areas</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={formData.roles?.food_provider?.delivery_areas?.join(', ') || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      roles: {
                        ...formData.roles,
                        food_provider: {
                          ...formData.roles?.food_provider,
                          delivery_areas: e.target.value.split(',').map(area => area.trim())
                        }
                      }
                    })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Downtown, Midtown (comma separated)"
                  />
                ) : (
                  <p className="text-gray-600">
                    {(profile?.roles?.food_provider?.delivery_areas || ['Downtown', 'Midtown']).join(', ')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Reviews</h2>
              <div className="flex items-center space-x-4">
                <div className="flex items-center">
                  <div className="flex">{renderStars(4)}</div>
                  <span className="ml-2 text-2xl font-bold text-gray-900">4.5</span>
                </div>
                <span className="text-sm text-gray-600">120 reviews</span>
              </div>
            </div>

            {/* Rating Breakdown */}
            <div className="mt-4 space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <div key={rating} className="flex items-center">
                  <span className="text-sm w-3">{rating}</span>
                  <div className="flex-1 mx-4 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full"
                      style={{
                        width: rating === 5 ? '40%' : rating === 4 ? '30%' : rating === 3 ? '15%' : rating === 2 ? '10%' : '5%'
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-8">
                    {rating === 5 ? '40%' : rating === 4 ? '30%' : rating === 3 ? '15%' : rating === 2 ? '10%' : '5%'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="px-6 py-6">
            {/* Comment Input */}
            <div className="mb-6">
              <div className="flex items-center space-x-4">
                <FaComment className="text-gray-400" />
                <input
                  type="text"
                  placeholder="Comment"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors">
                  Post
                </button>
              </div>
            </div>

            {/* Reviews List */}
            <div className="space-y-6">
              {[
                {
                  name: 'Sophia Clark',
                  time: '1 month ago',
                  rating: 5,
                  comment: "Maria's Kitchen is a gem! The pasta is homemade and the sauces are bursting with flavor. Highly recommend the lasagna!",
                  likes: 15,
                  dislikes: 2
                },
                {
                  name: 'Ethan Bennett',
                  time: '2 months ago',
                  rating: 4,
                  comment: 'The food was good, but the delivery was a bit late. The tiramisu was a highlight.',
                  likes: 8,
                  dislikes: 1
                },
                {
                  name: 'Olivia Carter',
                  time: '3 months ago',
                  rating: 5,
                  comment: "Absolutely delicious! The best Italian food I've had in the city. The service was excellent as well.",
                  likes: 20,
                  dislikes: 3
                }
              ].map((review, index) => (
                <div key={index} className="border-b border-gray-200 pb-6 last:border-b-0">
                  <div className="flex items-start space-x-4">
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                      <FaUser className="w-5 h-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <span className="font-semibold text-gray-900">{review.name}</span>
                        <span className="text-sm text-gray-500">{review.time}</span>
                      </div>
                      <div className="flex mb-2">{renderStars(review.rating)}</div>
                      <p className="text-gray-700 mb-3">{review.comment}</p>
                      <div className="flex items-center space-x-4">
                        <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-600">
                          <FaThumbsUp className="w-4 h-4" />
                          <span className="text-sm">{review.likes}</span>
                        </button>
                        <button className="flex items-center space-x-1 text-gray-500 hover:text-red-600">
                          <FaThumbsDown className="w-4 h-4" />
                          <span className="text-sm">{review.dislikes}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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

export default FoodProviderProfile;