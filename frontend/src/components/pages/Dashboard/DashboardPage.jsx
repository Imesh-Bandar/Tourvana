import React from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { ROLE_DISPLAY_NAMES } from '../../../utils/auth';
import { FaUser, FaEnvelope, FaPhone, FaCalendar, FaCheckCircle, FaClock, FaTimes } from 'react-icons/fa';

const DashboardPage = () => {
  const { user } = useAuth();

  const getVerificationStatusIcon = (status) => {
    switch (status) {
      case 'verified':
        return <FaCheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <FaClock className="h-5 w-5 text-yellow-500" />;
      case 'rejected':
        return <FaTimes className="h-5 w-5 text-red-500" />;
      default:
        return <FaClock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getVerificationStatusText = (status) => {
    switch (status) {
      case 'verified':
        return 'Verified';
      case 'pending':
        return 'Pending Verification';
      case 'rejected':
        return 'Verification Rejected';
      default:
        return 'Unknown Status';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-2 text-gray-600">
            Manage your {ROLE_DISPLAY_NAMES[user?.role] || user?.role} account and explore Tourvana.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-2">
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Profile Information</h3>
              </div>
              <div className="px-6 py-4">
                <div className="space-y-4">
                  <div className="flex items-center">
                    <FaUser className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user?.name}</p>
                      <p className="text-sm text-gray-500">Full Name</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center">
                    <FaEnvelope className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">{user?.email}</p>
                      <p className="text-sm text-gray-500">Email Address</p>
                    </div>
                  </div>

                  {user?.contact_number && (
                    <div className="flex items-center">
                      <FaPhone className="h-5 w-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.contact_number}</p>
                        <p className="text-sm text-gray-500">Phone Number</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center">
                    <FaCalendar className="h-5 w-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                      </p>
                      <p className="text-sm text-gray-500">Member Since</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Status Card */}
          <div>
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Account Status</h3>
              </div>
              <div className="px-6 py-4">
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">Role</span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {ROLE_DISPLAY_NAMES[user?.role] || user?.role}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">Email Status</span>
                      <div className="flex items-center">
                        {getVerificationStatusIcon(user?.verification_status)}
                        <span className="ml-2 text-sm text-gray-600">
                          {getVerificationStatusText(user?.verification_status)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-900">Account Status</span>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        user?.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {user?.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  {user?.verification_status === 'pending' && (
                    <div className="mt-4">
                      <button className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition duration-200">
                        Resend Verification Email
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Role-specific Information */}
        {user?.role && user.role !== 'tourist' && (
          <div className="mt-8">
            <div className="bg-white shadow rounded-lg">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">
                  {ROLE_DISPLAY_NAMES[user.role]} Information
                </h3>
              </div>
              <div className="px-6 py-4">
                {user.role === 'tour_guide' && user.tour_guide_data && (
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-gray-900">Experience Level: </span>
                      <span className="text-sm text-gray-600 capitalize">
                        {user.tour_guide_data.experience_level}
                      </span>
                    </div>
                    {user.tour_guide_data.bio && (
                      <div>
                        <span className="text-sm font-medium text-gray-900">Bio: </span>
                        <p className="text-sm text-gray-600 mt-1">{user.tour_guide_data.bio}</p>
                      </div>
                    )}
                    {user.tour_guide_data.languages_spoken && (
                      <div>
                        <span className="text-sm font-medium text-gray-900">Languages: </span>
                        <span className="text-sm text-gray-600">
                          {user.tour_guide_data.languages_spoken.join(', ')}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {user.role === 'food_provider' && user.food_provider_data && (
                  <div className="space-y-3">
                    <div>
                      <span className="text-sm font-medium text-gray-900">Business Name: </span>
                      <span className="text-sm text-gray-600">{user.food_provider_data.business_name}</span>
                    </div>
                    {user.food_provider_data.description && (
                      <div>
                        <span className="text-sm font-medium text-gray-900">Description: </span>
                        <p className="text-sm text-gray-600 mt-1">{user.food_provider_data.description}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Add other role-specific data as needed */}
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8">
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition duration-200">
                  Edit Profile
                </button>
                <button className="bg-gray-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-700 transition duration-200">
                  Change Password
                </button>
                <button className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition duration-200">
                  View Activity
                </button>
                <button className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition duration-200">
                  Settings
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;