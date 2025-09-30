import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';

const FoodProviderProfile = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await authAPI.getCurrentUser();
      if (response.success) {
        setProfile(response.data.user);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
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
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <div className="flex items-center space-x-6 mb-6">
            <div className="w-32 h-32 rounded-full bg-pink-100 flex items-center justify-center">
              <span className="text-5xl">👩‍🍳</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Mandi Food</h1>
              <p className="text-gray-600">Authentic Italian Cuisine</p>
            </div>
          </div>
          <button className="w-full md:w-auto px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
            Edit Profile
          </button>
        </div>

        {/* About Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Cuisine Type</h3>
              <p className="text-gray-900">Italian</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">License Number</h3>
              <p className="text-gray-900">1234567890</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-2">Delivery Areas</h3>
              <p className="text-gray-900">Downtown, Midtown</p>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Reviews</h2>
          
          <div className="mb-6">
            <div className="flex items-center space-x-4 mb-2">
              <span className="text-5xl font-bold text-gray-900">4.5</span>
              <div>
                <div className="flex text-yellow-400">
                  ★★★★☆
                </div>
                <p className="text-sm text-gray-600">120 reviews</p>
              </div>
            </div>
            
            <div className="space-y-2">
              {[
                { stars: 5, percentage: 40 },
                { stars: 4, percentage: 30 },
                { stars: 3, percentage: 15 },
                { stars: 2, percentage: 10 },
                { stars: 1, percentage: 5 },
              ].map((item) => (
                <div key={item.stars} className="flex items-center space-x-3">
                  <span className="text-sm text-gray-600 w-4">{item.stars}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-black h-2 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-10">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Comment Input */}
          <div className="mb-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Comment"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-transparent"
                />
              </div>
              <button className="p-2 text-gray-600 hover:text-gray-900">
                ▶
              </button>
            </div>
          </div>

          {/* Reviews List */}
          <div className="space-y-6">
            <div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-gray-900">Sophia Clark</h4>
                    <span className="text-sm text-gray-500">1 month ago</span>
                  </div>
                  <div className="flex text-yellow-400 mb-2 text-sm">★★★★★</div>
                  <p className="text-gray-700 mb-2">
                    Maria's Kitchen is a gem! The pasta is homemade and the sauces are bursting with flavor. Highly recommend the lasagna!
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <span>👍</span>
                      <span>15</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <span>👎</span>
                      <span>2</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-gray-900">Ethan Bennett</h4>
                    <span className="text-sm text-gray-500">2 months ago</span>
                  </div>
                  <div className="flex text-yellow-400 mb-2 text-sm">★★★★☆</div>
                  <p className="text-gray-700 mb-2">
                    The food was good, but the delivery was a bit late. The tiramisu was a highlight.
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <span>👍</span>
                      <span>8</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <span>👎</span>
                      <span>1</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0"></div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-gray-900">Olivia Carter</h4>
                    <span className="text-sm text-gray-500">3 months ago</span>
                  </div>
                  <div className="flex text-yellow-400 mb-2 text-sm">★★★★★</div>
                  <p className="text-gray-700 mb-2">
                    Absolutely delicious! The best Italian food I've had in the city. The service was excellent as well.
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <span>👍</span>
                      <span>20</span>
                    </button>
                    <button className="flex items-center space-x-1 hover:text-gray-900">
                      <span>👎</span>
                      <span>3</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodProviderProfile;