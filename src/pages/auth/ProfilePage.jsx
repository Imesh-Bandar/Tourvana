import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { User, Camera, Save } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormInput } from '@/components/ui/FormInput';
import { FileUploader } from '@/components/ui/FileUploader';
import toast from 'react-hot-toast';

export const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [profileImage, setProfileImage] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
    },
  });

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const formData = new FormData();
      
      formData.append('name', data.name);
      formData.append('email', data.email);
      
      if (profileImage.length > 0) {
        formData.append('profile_picture', profileImage[0]);
      }

      const response = await apiClient.putFormData('/api/v1/auth/edit/profile', formData);
      
      updateUser(response.data.data);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
          <p className="text-gray-600 mt-2">
            Manage your account information and preferences
          </p>
        </div>

        <div className="space-y-6">
          {/* Profile Picture */}
          <Card>
            <div className="flex items-center space-x-6">
              <div className="relative">
                {user?.profile_picture ? (
                  <img
                    src={user.profile_picture}
                    alt={user.name}
                    className="h-20 w-20 rounded-full object-cover"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-gray-300 flex items-center justify-center">
                    <User className="h-10 w-10 text-gray-600" />
                  </div>
                )}
                <div className="absolute bottom-0 right-0 bg-primary-600 rounded-full p-1">
                  <Camera className="h-4 w-4 text-white" />
                </div>
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900">{user?.name}</h3>
                <p className="text-sm text-gray-500">{user?.email}</p>
                <p className="text-sm text-gray-500 capitalize">
                  {user?.primary_role?.replace('_', ' ')}
                </p>
              </div>
            </div>
          </Card>

          {/* Profile Form */}
          <Card>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2">
                Basic Information
              </h3>

              <FormInput
                label="Full Name"
                required
                {...register('name', {
                  required: 'Name is required',
                  minLength: {
                    value: 2,
                    message: 'Name must be at least 2 characters',
                  },
                })}
                error={errors.name?.message}
              />

              <FormInput
                label="Email Address"
                type="email"
                required
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^\S+@\S+$/i,
                    message: 'Invalid email address',
                  },
                })}
                error={errors.email?.message}
              />

              <FileUploader
                label="Profile Picture"
                accept="image/*"
                files={profileImage}
                onFilesChange={setProfileImage}
              />

              <div className="flex justify-end">
                <Button type="submit" loading={loading}>
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </div>
            </form>
          </Card>

          {/* Account Status */}
          {user?.primary_role !== 'customer' && user?.primary_role !== 'admin' && (
            <Card>
              <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">
                Account Status
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">Verification Status</span>
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    user?.verification_status === 'verified'
                      ? 'bg-green-100 text-green-800'
                      : user?.verification_status === 'rejected'
                      ? 'bg-red-100 text-red-800'
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user?.verification_status}
                  </span>
                </div>

                {user?.verification_status === 'pending' && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
                    <p className="text-sm text-yellow-800">
                      Your account is under review. You'll be notified once it's approved.
                    </p>
                  </div>
                )}

                {user?.verification_status === 'rejected' && (
                  <div className="bg-red-50 border border-red-200 rounded-md p-4">
                    <p className="text-sm text-red-800">
                      Your application was rejected. Please contact support for more information.
                    </p>
                  </div>
                )}

                {user?.verification_status === 'verified' && (
                  <div className="bg-green-50 border border-green-200 rounded-md p-4">
                    <p className="text-sm text-green-800">
                      Your account is verified and active. You can now access all provider features.
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};