import React from 'react';

const UserDetailsModal = ({ user, onClose }) => {
  if (!user) return null;

  const renderRoleSpecificDetails = () => {
    switch (user.role) {
      case 'tourist':
        return (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Tourist Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Nationality</p>
                <p className="text-gray-900">{user.roles?.tourist?.nationality || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Preferred Language</p>
                <p className="text-gray-900">{user.roles?.tourist?.preferred_language || 'N/A'}</p>
              </div>
              <div className="col-span-2">
                <p className="text-sm text-gray-600">Interests</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {user.roles?.tourist?.interests?.length > 0 ? (
                    user.roles.tourist.interests.map((interest, idx) => (
                      <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        {interest}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500">No interests listed</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case 'tour_guide':
        return (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Tour Guide Information</h4>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Bio</p>
                <p className="text-gray-900">{user.roles?.tour_guide?.bio || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Experience Level</p>
                  <p className="text-gray-900 capitalize">{user.roles?.tour_guide?.experience_level || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Hourly Rate</p>
                  <p className="text-gray-900">${user.roles?.tour_guide?.hourly_rate || 0}/hour</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">License Number</p>
                  <p className="text-gray-900">{user.roles?.tour_guide?.license_number || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Approval Status</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.roles?.tour_guide?.approval_status === 'approved' ? 'bg-green-100 text-green-800' :
                    user.roles?.tour_guide?.approval_status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user.roles?.tour_guide?.approval_status || 'pending'}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Languages Spoken</p>
                <p className="text-gray-900">{user.roles?.tour_guide?.languages_spoken?.join(', ') || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Specializations</p>
                <p className="text-gray-900">{user.roles?.tour_guide?.specializations?.join(', ') || 'N/A'}</p>
              </div>
            </div>
          </div>
        );

      case 'food_provider':
        return (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Food Provider Information</h4>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Business Name</p>
                <p className="text-gray-900">{user.roles?.food_provider?.business_name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Description</p>
                <p className="text-gray-900">{user.roles?.food_provider?.description || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">License Number</p>
                  <p className="text-gray-900">{user.roles?.food_provider?.license_number || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Approval Status</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.roles?.food_provider?.approval_status === 'approved' ? 'bg-green-100 text-green-800' :
                    user.roles?.food_provider?.approval_status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user.roles?.food_provider?.approval_status || 'pending'}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Cuisine Types</p>
                <p className="text-gray-900">{user.roles?.food_provider?.cuisine_type?.join(', ') || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Delivery Areas</p>
                <p className="text-gray-900">{user.roles?.food_provider?.delivery_areas?.join(', ') || 'N/A'}</p>
              </div>
            </div>
          </div>
        );

      case 'event_manager':
        return (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Event Manager Information</h4>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Organization Name</p>
                <p className="text-gray-900">{user.roles?.event_manager?.organization_name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Description</p>
                <p className="text-gray-900">{user.roles?.event_manager?.description || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">License Number</p>
                  <p className="text-gray-900">{user.roles?.event_manager?.license_number || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Approval Status</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.roles?.event_manager?.approval_status === 'approved' ? 'bg-green-100 text-green-800' :
                    user.roles?.event_manager?.approval_status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user.roles?.event_manager?.approval_status || 'pending'}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Event Categories</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {user.roles?.event_manager?.event_categories?.map((category, idx) => (
                    <span key={idx} className="px-2 py-1 bg-pink-100 text-pink-800 rounded-full text-xs">
                      {category}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Hotel Manager Information</h4>
            <div className="space-y-2">
              <div>
                <p className="text-sm text-gray-600">Hotel Name</p>
                <p className="text-gray-900">{user.roles?.hotel_manager?.hotel_name || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Description</p>
                <p className="text-gray-900">{user.roles?.hotel_manager?.description || 'N/A'}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">License Number</p>
                  <p className="text-gray-900">{user.roles?.hotel_manager?.license_number || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Approval Status</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    user.roles?.hotel_manager?.approval_status === 'approved' ? 'bg-green-100 text-green-800' :
                    user.roles?.hotel_manager?.approval_status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {user.roles?.hotel_manager?.approval_status || 'pending'}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Facilities</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {user.roles?.hotel_manager?.facilities?.map((facility, idx) => (
                    <span key={idx} className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                      {facility}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'admin':
        return (
          <div className="space-y-3">
            <h4 className="font-semibold text-gray-900">Admin Information</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Admin Level</p>
                <p className="text-gray-900 capitalize">{user.roles?.admin?.admin_level || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Assigned At</p>
                <p className="text-gray-900">
                  {user.roles?.admin?.assigned_at ? new Date(user.roles.admin.assigned_at).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return <p className="text-gray-500">No additional information available</p>;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">User Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Basic Information */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Basic Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="text-gray-900 font-medium">{user.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="text-gray-900">{user.email}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Contact Number</p>
                <p className="text-gray-900">{user.contact_number || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Role</p>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  user.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                  user.role === 'tourist' ? 'bg-blue-100 text-blue-800' :
                  user.role === 'tour_guide' ? 'bg-green-100 text-green-800' :
                  user.role === 'food_provider' ? 'bg-orange-100 text-orange-800' :
                  user.role === 'event_manager' ? 'bg-pink-100 text-pink-800' :
                  user.role === 'hotel_manager' ? 'bg-indigo-100 text-indigo-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {user.role_info?.display_name || user.role}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Account Status</p>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {user.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Verification Status</p>
                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                  user.verification_status === 'verified' ? 'bg-green-100 text-green-800' :
                  user.verification_status === 'rejected' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {user.verification_status}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-600">Registration Date</p>
                <p className="text-gray-900">{new Date(user.created_at).toLocaleDateString()}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Last Login</p>
                <p className="text-gray-900">
                  {user.last_login ? new Date(user.last_login).toLocaleString() : 'Never'}
                </p>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200"></div>

          {/* Role-Specific Information */}
          {renderRoleSpecificDetails()}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-gray-50 px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDetailsModal;