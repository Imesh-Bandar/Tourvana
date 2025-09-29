import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import FileUpload from '@/components/ui/FileUpload';
import Badge from '@/components/ui/Badge';

interface ProfileForm {
  name: string;
  email: string;
  phone: string;
  address: string;
}

const Profile: React.FC = () => {
  const { user, updateProfile, loading } = useAuth();
  const [profilePicture, setProfilePicture] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | undefined>(user?.profile_picture);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileForm>({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
    },
  });

  const handleFileSelect = (file: File) => {
    setProfilePicture(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
  };

  const handleFileRemove = () => {
    setProfilePicture(null);
    setPreviewUrl(user?.profile_picture);
  };

  const onSubmit = async (data: ProfileForm) => {
    try {
      await updateProfile(data, profilePicture || undefined);
      setProfilePicture(null);
    } catch (error) {
      // Error handled by context
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'rejected':
        return <Badge variant="error">Rejected</Badge>;
      default:
        return <Badge variant="default">Unknown</Badge>;
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
          <p className="mt-2 text-gray-600">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  <FileUpload
                    label="Profile Picture"
                    onFileSelect={handleFileSelect}
                    onFileRemove={handleFileRemove}
                    preview={previewUrl}
                    accept="image/*"
                    maxSize={5}
                  />

                  <Input
                    label="Full Name"
                    {...register('name', { required: 'Name is required' })}
                    error={errors.name?.message}
                  />

                  <Input
                    label="Email Address"
                    type="email"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^\S+@\S+$/i,
                        message: 'Invalid email address',
                      },
                    })}
                    error={errors.email?.message}
                  />

                  <Input
                    label="Phone Number"
                    type="tel"
                    {...register('phone')}
                    error={errors.phone?.message}
                  />

                  <Input
                    label="Address"
                    {...register('address')}
                    error={errors.address?.message}
                  />

                  <Button
                    type="submit"
                    loading={loading}
                  >
                    Update Profile
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Account Status */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Primary Role</label>
                  <p className="mt-1 capitalize">{user.primary_role.replace('_', ' ')}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Verification Status</label>
                  <div className="mt-1">
                    {getStatusBadge(user.verification_status)}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Member Since</label>
                  <p className="mt-1 text-sm text-gray-600">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>

                {user.approved_by && user.approval_date && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Approved By</label>
                    <p className="mt-1 text-sm text-gray-600">
                      {user.approved_by}<br />
                      <span className="text-xs">
                        {new Date(user.approval_date).toLocaleDateString()}
                      </span>
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Role-specific information */}
            {Object.entries(user.roles).map(([roleKey, roleData]) => {
              if (!roleData) return null;

              return (
                <Card key={roleKey}>
                  <CardHeader>
                    <CardTitle className="capitalize">
                      {roleKey.replace('_', ' ')} Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Status</label>
                      <div className="mt-1">
                        {getStatusBadge(roleData.approval_status)}
                      </div>
                    </div>

                    {roleKey === 'hotel_manager' && (roleData as any).hotel_name && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Hotel Name</label>
                        <p className="mt-1 text-sm text-gray-600">{(roleData as any).hotel_name}</p>
                      </div>
                    )}

                    {roleKey === 'event_manager' && (roleData as any).company_name && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Company Name</label>
                        <p className="mt-1 text-sm text-gray-600">{(roleData as any).company_name}</p>
                      </div>
                    )}

                    {roleKey === 'tour_guide' && (
                      <>
                        {(roleData as any).experience_years && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Experience</label>
                            <p className="mt-1 text-sm text-gray-600">{(roleData as any).experience_years} years</p>
                          </div>
                        )}
                        {(roleData as any).languages && (
                          <div>
                            <label className="text-sm font-medium text-gray-700">Languages</label>
                            <p className="mt-1 text-sm text-gray-600">{(roleData as any).languages.join(', ')}</p>
                          </div>
                        )}
                      </>
                    )}

                    {(roleData as any).business_license && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Business License</label>
                        <p className="mt-1 text-sm text-gray-600">{(roleData as any).business_license}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;