import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link } from 'react-router-dom';
import authService from '../../../services/authService';
import { 
  UserIcon, 
  CameraIcon, 
  PencilIcon, 
  CheckIcon, 
  XMarkIcon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline';

function ProfilePage() {
  const { user, editProfile, loading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    contact_number: user?.contact_number || '',
    profile_picture: user?.profile_picture || ''
  });
  const [updateLoading, setUpdateLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        contact_number: user.contact_number || '',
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
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedFile) return;

    try {
      setUploadLoading(true);
      const formData = new FormData();
      formData.append('profilePicture', selectedFile);

      const response = await authService.uploadProfilePicture(formData);
      
      if (response.success) {
        setFormData(prev => ({
          ...prev,
          profile_picture: response.data.profile_picture
        }));
        setMessage({ type: 'success', text: 'Profile picture uploaded successfully!' });
        setSelectedFile(null);
        setPreviewUrl(null);
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      setMessage({ type: 'error', text: 'Failed to upload profile picture' });
    } finally {
      setUploadLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Only send fields that have changed
      const updatedFields = {};
      Object.keys(formData).forEach(key => {
        if (formData[key] !== (user[key] || '')) {
          updatedFields[key] = formData[key];
        }
      });

      if (Object.keys(updatedFields).length === 0) {
        setMessage({ type: 'info', text: 'No changes to save.' });
        setIsEditing(false);
        return;
      }

      await editProfile(updatedFields);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Failed to update profile' });
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      contact_number: user?.contact_number || '',
      profile_picture: user?.profile_picture || ''
    });
    setIsEditing(false);
    setMessage({ type: '', text: '' });
    setSelectedFile(null);
    setPreviewUrl(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
            <Link to="/" className="hover:text-blue-600 transition-colors">Home</Link>
            <span>→</span>
            <span className="text-gray-900 font-medium">Profile</span>
          </nav>
          <div className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent mb-2">
              My Profile
            </h1>
            <p className="text-xl text-gray-600">Manage your account information and preferences</p>
          </div>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`mb-8 p-6 rounded-2xl shadow-lg ${
            message.type === 'success' 
              ? 'bg-green-50/80 backdrop-blur-sm text-green-800 border border-green-200' 
              : message.type === 'error'
              ? 'bg-red-50/80 backdrop-blur-sm text-red-800 border border-red-200'
              : 'bg-blue-50/80 backdrop-blur-sm text-blue-800 border border-blue-200'
          }`}>
            <div className="flex items-center">
              <div className="flex-shrink-0">
                {message.type === 'success' ? (
                  <CheckIcon className="h-6 w-6 text-green-500" />
                ) : message.type === 'error' ? (
                  <XMarkIcon className="h-6 w-6 text-red-500" />
                ) : (
                  <UserIcon className="h-6 w-6 text-blue-500" />
                )}
              </div>
              <div className="ml-3">
                <p className="font-medium">{message.text}</p>
              </div>
            </div>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-white/20 overflow-hidden">
          {/* Profile Header */}
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-8 py-8 text-white">
            <div className="flex items-center space-x-6">
              <div className="relative">
                {(previewUrl || user?.profile_picture) ? (
                  <img
                    src={previewUrl || user.profile_picture}
                    alt={user.name}
                    className="w-32 h-32 rounded-full object-cover border-4 border-white/20 shadow-2xl"
                  />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center border-4 border-white/20 shadow-2xl">
                    <UserIcon className="h-16 w-16 text-white" />
                  </div>
                )}
                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-white/20 backdrop-blur-sm text-white rounded-full p-3 shadow-lg hover:bg-white/30 transition-colors cursor-pointer">
                    <CameraIcon className="h-6 w-6" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-2">{user?.name}</h2>
                <div className="flex items-center space-x-2 mb-3">
                  <EnvelopeIcon className="h-5 w-5 text-blue-100" />
                  <p className="text-blue-100">{user?.email}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <ShieldCheckIcon className="h-5 w-5 text-blue-100" />
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm capitalize">
                    {user?.role?.replace('_', ' ')}
                  </span>
                </div>
              </div>
              <div>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl font-medium hover:bg-white/30 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <PencilIcon className="h-5 w-5 mr-2" />
                    Edit Profile
                  </button>
                ) : (
                  <div className="space-x-3">
                    <button
                      onClick={handleCancel}
                      disabled={updateLoading}
                      className="inline-flex items-center px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-xl font-medium hover:bg-white/30 transition-all duration-200 disabled:opacity-50"
                    >
                      <XMarkIcon className="h-5 w-5 mr-2" />
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={updateLoading}
                      className="inline-flex items-center px-6 py-3 bg-white text-blue-600 rounded-xl font-medium hover:bg-blue-50 transition-all duration-200 disabled:opacity-50 shadow-lg hover:shadow-xl"
                    >
                      {updateLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600 mr-2"></div>
                          Saving...
                        </>
                      ) : (
                        <>
                          <CheckIcon className="h-5 w-5 mr-2" />
                          Save Changes
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="px-8 py-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
              {/* Name */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    required
                  />
                ) : (
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                    <UserIcon className="h-5 w-5 text-gray-400" />
                    <p className="text-gray-900 font-medium">{user?.name || 'Not provided'}</p>
                  </div>
                )}
              </div>

              {/* Email (Read-only) */}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                  <p className="text-gray-900 font-medium">{user?.email}</p>
                </div>
                <p className="text-xs text-gray-500">Email cannot be changed</p>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label htmlFor="contact_number" className="block text-sm font-semibold text-gray-700">
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    id="contact_number"
                    name="contact_number"
                    value={formData.contact_number}
                    onChange={handleInputChange}
                    className="block w-full px-4 py-3 border border-gray-300 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                    placeholder="+1 (555) 123-4567"
                  />
                ) : (
                  <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                    <PhoneIcon className="h-5 w-5 text-gray-400" />
                    <p className="text-gray-900 font-medium">{user?.contact_number || 'Not provided'}</p>
                  </div>
                )}
              </div>

              {/* Role (Read-only) */}
              <div className="space-y-2">
                <label htmlFor="role" className="block text-sm font-semibold text-gray-700">
                  Account Type
                </label>
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-xl">
                  <ShieldCheckIcon className="h-5 w-5 text-gray-400" />
                  <p className="text-gray-900 font-medium capitalize">
                    {user?.role?.replace('_', ' ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Image Upload Section */}
            {isEditing && selectedFile && (
              <div className="mt-8 p-6 bg-blue-50 rounded-xl border border-blue-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Upload New Profile Picture</h3>
                <div className="flex items-center space-x-4">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-20 h-20 rounded-full object-cover border-2 border-blue-200"
                  />
                  <div className="flex-1">
                    <p className="text-sm text-gray-600 mb-2">
                      Selected: {selectedFile.name}
                    </p>
                    <div className="flex space-x-3">
                      <button
                        type="button"
                        onClick={handleImageUpload}
                        disabled={uploadLoading}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        {uploadLoading ? 'Uploading...' : 'Upload Image'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setPreviewUrl(null);
                        }}
                        className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;