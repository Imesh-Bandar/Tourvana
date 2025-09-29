import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../contexts/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaEdit, FaSave, FaTimes, FaSpinner, FaUserTag, FaCalendar, FaCheckCircle } from 'react-icons/fa';

function ProfilePage() {
  const { user, updateProfile, isLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    address: '',
    profile_picture: ''
  });

  // Initialize form data when user data is available
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.contact_number || '',
        address: user.address || '',
        profile_picture: user.profile_picture || ''
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear messages when user starts typing
    if (error || success) {
      setError('');
      setSuccess('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccess('');

    try {
      await updateProfile(formData);
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.message || 'Failed to update profile');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    // Reset form data to original user data
    if (user) {
      setFormData({
        name: user.name || '',
        phone: user.contact_number || '',
        address: user.address || '',
        profile_picture: user.profile_picture || ''
      });
    }
    setIsEditing(false);
    setError('');
    setSuccess('');
  };

  const getRoleDisplayName = (role) => {
    const displayNames = {
      tourist: 'Tourist',
      tour_guide: 'Tour Guide',
      food_provider: 'Food Provider',
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager',
      admin: 'Administrator'
    };
    return displayNames[role] || role;
  };

  const getVerificationStatusColor = (status) => {
    switch (status) {
      case 'verified':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FaSpinner className="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          <p className="mt-2 text-gray-600">Manage your account information</p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg flex items-center">
            <FaCheckCircle className="mr-2" />
            <p className="text-sm">{success}</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-lg p-6 text-center">
              {/* Profile Picture */}
              <div className="mb-4">
                {user.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt="Profile"
                    className="w-24 h-24 rounded-full mx-auto object-cover border-4 border-gray-200"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full mx-auto bg-gray-200 flex items-center justify-center border-4 border-gray-200">
                    <FaUser className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Basic Info */}
              <h2 className="text-xl font-bold text-gray-900 mb-2">{user.name}</h2>
              <p className="text-gray-600 mb-4">{user.email}</p>

              {/* Role Badge */}
              <div className="mb-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                  <FaUserTag className="mr-1" />
                  {getRoleDisplayName(user.role)}
                </span>
              </div>

              {/* Verification Status */}
              <div className="mb-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getVerificationStatusColor(user.verification_status)}`}>
                  {user.verification_status === 'verified' && <FaCheckCircle className="mr-1" />}
                  {user.verification_status?.charAt(0).toUpperCase() + user.verification_status?.slice(1)}
                </span>
              </div>

              {/* Member Since */}
              <div className="text-sm text-gray-500 flex items-center justify-center">
                <FaCalendar className="mr-1" />
                Member since {new Date(user.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl shadow-lg p-6">
              {/* Header with Edit Button */}
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Profile Information</h3>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
                  >
                    <FaEdit className="mr-2" />
                    Edit Profile
                  </button>
                ) : (
                  <div className="space-x-2">
                    <button
                      onClick={handleCancel}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-200"
                    >
                      <FaTimes className="mr-2" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Profile Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Name Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Full Name
                  </label>
                  {isEditing ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaUser className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                        placeholder="Enter your full name"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <FaUser className="h-5 w-5 text-gray-400 mr-3" />
                      <span className="text-gray-900">{user.name || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Email Field (Read-only) */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email Address
                  </label>
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <FaEnvelope className="h-5 w-5 text-gray-400 mr-3" />
                    <span className="text-gray-900">{user.email}</span>
                    <span className="ml-2 text-xs text-gray-500">(Cannot be changed)</span>
                  </div>
                </div>

                {/* Phone Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone Number
                  </label>
                  {isEditing ? (
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <FaPhone className="h-5 w-5 text-gray-400" />
                      </div>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                        placeholder="Enter your phone number"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <FaPhone className="h-5 w-5 text-gray-400 mr-3" />
                      <span className="text-gray-900">{user.contact_number || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Address Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Address
                  </label>
                  {isEditing ? (
                    <textarea
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      rows="3"
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="Enter your address"
                    />
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-900">{user.address || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Profile Picture URL Field */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profile Picture URL
                  </label>
                  {isEditing ? (
                    <input
                      type="url"
                      name="profile_picture"
                      value={formData.profile_picture}
                      onChange={handleInputChange}
                      className="block w-full px-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200"
                      placeholder="Enter image URL"
                    />
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <span className="text-gray-900">{user.profile_picture || 'Not provided'}</span>
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                {isEditing && (
                  <div className="pt-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
                    >
                      {isSubmitting ? (
                        <>
                          <FaSpinner className="animate-spin -ml-1 mr-3 h-5 w-5" />
                          Updating Profile...
                        </>
                      ) : (
                        <>
                          <FaSave className="mr-2" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>

        {/* Role-specific Information */}
        {user.role_info && (
          <div className="mt-6 bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {user.role_info.display_name} Information
            </h3>
            <p className="text-gray-600 mb-4">{user.role_info.description}</p>
            
            {/* Display role-specific data based on user role */}
            {user.tourist_data && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-700">Nationality:</span>
                  <p className="text-gray-900">{user.tourist_data.nationality || 'Not specified'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Preferred Language:</span>
                  <p className="text-gray-900">{user.tourist_data.preferred_language || 'Not specified'}</p>
                </div>
                <div className="md:col-span-2">
                  <span className="text-sm font-medium text-gray-700">Interests:</span>
                  <p className="text-gray-900">
                    {user.tourist_data.interests?.length > 0 
                      ? user.tourist_data.interests.join(', ') 
                      : 'Not specified'}
                  </p>
                </div>
              </div>
            )}

            {user.tour_guide_data && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-700">Experience Level:</span>
                  <p className="text-gray-900 capitalize">{user.tour_guide_data.experience_level}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Hourly Rate:</span>
                  <p className="text-gray-900">${user.tour_guide_data.hourly_rate}/hour</p>
                </div>
                <div className="md:col-span-2">
                  <span className="text-sm font-medium text-gray-700">Bio:</span>
                  <p className="text-gray-900">{user.tour_guide_data.bio || 'Not provided'}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Languages:</span>
                  <p className="text-gray-900">
                    {user.tour_guide_data.languages_spoken?.join(', ') || 'Not specified'}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-700">Approval Status:</span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getVerificationStatusColor(user.tour_guide_data.approval_status)}`}>
                    {user.tour_guide_data.approval_status?.charAt(0).toUpperCase() + user.tour_guide_data.approval_status?.slice(1)}
                  </span>
                </div>
              </div>
            )}

            {/* Add similar sections for other roles as needed */}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProfilePage;