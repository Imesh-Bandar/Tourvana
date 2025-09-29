import React, { useState } from 'react';

const PendingVerifications = ({ verifications, loading, onProviderAction, onBulkAction }) => {
  const [selectedVerifications, setSelectedVerifications] = useState([]);
  const [actionLoading, setActionLoading] = useState({});
  const [showDetails, setShowDetails] = useState({});
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  const handleSelectVerification = (verificationId) => {
    setSelectedVerifications(prev => 
      prev.includes(verificationId) 
        ? prev.filter(id => id !== verificationId)
        : [...prev, verificationId]
    );
  };

  const handleSelectAll = () => {
    if (selectedVerifications.length === verifications.length) {
      setSelectedVerifications([]);
    } else {
      setSelectedVerifications(verifications.map(v => v._id));
    }
  };

  const handleAction = async (verificationId, action, comments = '') => {
    setActionLoading(prev => ({ ...prev, [verificationId]: action }));
    try {
      await onProviderAction(verificationId, action, comments);
    } finally {
      setActionLoading(prev => ({ ...prev, [verificationId]: null }));
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedVerifications.length === 0) return;
    
    setBulkActionLoading(true);
    try {
      await onBulkAction(selectedVerifications, action);
      setSelectedVerifications([]);
    } finally {
      setBulkActionLoading(false);
    }
  };

  const toggleDetails = (verificationId) => {
    setShowDetails(prev => ({
      ...prev,
      [verificationId]: !prev[verificationId]
    }));
  };

  const getRoleIcon = (role) => {
    const roleIcons = {
      tour_guide: '🗺️',
      food_provider: '🍽️',
      event_manager: '🎉',
      hotel_manager: '🏨'
    };
    return roleIcons[role] || '👤';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderRoleDetails = (verification) => {
    const roleDetails = verification.role_details || {};
    const role = verification.primary_role;

    switch (role) {
      case 'tour_guide':
        return (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Experience:</span> {roleDetails.experience_level || 'N/A'}
            </div>
            <div>
              <span className="font-medium">Hourly Rate:</span> ${roleDetails.hourly_rate || 'N/A'}
            </div>
            <div>
              <span className="font-medium">License:</span> {roleDetails.license_number || 'N/A'}
            </div>
            <div>
              <span className="font-medium">Languages:</span> {roleDetails.languages_spoken?.join(', ') || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Specializations:</span> {roleDetails.specializations?.join(', ') || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Bio:</span> {roleDetails.bio || 'N/A'}
            </div>
          </div>
        );

      case 'food_provider':
        return (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Business:</span> {roleDetails.business_name || 'N/A'}
            </div>
            <div>
              <span className="font-medium">License:</span> {roleDetails.license_number || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Cuisine Types:</span> {roleDetails.cuisine_type?.join(', ') || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Delivery Areas:</span> {roleDetails.delivery_areas?.join(', ') || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Description:</span> {roleDetails.description || 'N/A'}
            </div>
          </div>
        );

      case 'event_manager':
        return (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Organization:</span> {roleDetails.organization_name || 'N/A'}
            </div>
            <div>
              <span className="font-medium">License:</span> {roleDetails.license_number || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Event Categories:</span> {roleDetails.event_categories?.join(', ') || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Description:</span> {roleDetails.description || 'N/A'}
            </div>
          </div>
        );

      case 'hotel_manager':
        return (
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Hotel:</span> {roleDetails.hotel_name || 'N/A'}
            </div>
            <div>
              <span className="font-medium">License:</span> {roleDetails.license_number || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Facilities:</span> {roleDetails.facilities?.join(', ') || 'N/A'}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Description:</span> {roleDetails.description || 'N/A'}
            </div>
          </div>
        );

      default:
        return <p className="text-sm text-gray-500">No role-specific details available</p>;
    }
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!verifications || verifications.length === 0) {
    return (
      <div className="bg-white shadow rounded-lg p-6 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">No Pending Verifications</h3>
        <p className="text-gray-600">All service providers have been reviewed.</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">
            Pending Verifications ({verifications.length})
          </h3>
          {selectedVerifications.length > 0 && (
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                {selectedVerifications.length} selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleBulkAction('approved')}
                  disabled={bulkActionLoading}
                  className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200 disabled:opacity-50"
                >
                  {bulkActionLoading ? 'Processing...' : 'Approve All'}
                </button>
                <button
                  onClick={() => handleBulkAction('rejected')}
                  disabled={bulkActionLoading}
                  className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 disabled:opacity-50"
                >
                  {bulkActionLoading ? 'Processing...' : 'Reject All'}
                </button>
                <button
                  onClick={() => setSelectedVerifications([])}
                  className="text-sm text-gray-600 hover:text-gray-800"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {verifications.map((verification) => (
          <div key={verification._id} className="p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  checked={selectedVerifications.includes(verification._id)}
                  onChange={() => handleSelectVerification(verification._id)}
                />
                
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="flex-shrink-0 h-12 w-12">
                      {verification.profile_picture ? (
                        <img
                          className="h-12 w-12 rounded-full object-cover"
                          src={verification.profile_picture}
                          alt={verification.name}
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-gray-600 text-lg font-medium">
                            {verification.name?.charAt(0)?.toUpperCase() || '?'}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-lg font-medium text-gray-900">{verification.name}</h4>
                        <span className="text-xl">{getRoleIcon(verification.primary_role)}</span>
                        <span className="text-sm text-gray-500 capitalize">
                          {verification.primary_role?.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{verification.email}</p>
                      <p className="text-xs text-gray-500">
                        Applied: {formatDate(verification.created_at)}
                      </p>
                    </div>
                  </div>

                  {showDetails[verification._id] && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <h5 className="font-medium text-gray-900 mb-3">Application Details</h5>
                      {renderRoleDetails(verification)}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => toggleDetails(verification._id)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  {showDetails[verification._id] ? '👁️‍🗨️' : '👁️'}
                </button>
                
                <button
                  onClick={() => handleAction(verification._id, 'approved')}
                  disabled={actionLoading[verification._id]}
                  className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded hover:bg-green-200 disabled:opacity-50"
                >
                  {actionLoading[verification._id] === 'approved' ? '...' : '✅ Approve'}
                </button>
                
                <button
                  onClick={() => handleAction(verification._id, 'rejected')}
                  disabled={actionLoading[verification._id]}
                  className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded hover:bg-red-200 disabled:opacity-50"
                >
                  {actionLoading[verification._id] === 'rejected' ? '...' : '❌ Reject'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bulk Actions Bar */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <label className="flex items-center">
            <input
              type="checkbox"
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              checked={selectedVerifications.length === verifications.length && verifications.length > 0}
              onChange={handleSelectAll}
            />
            <span className="ml-2 text-sm text-gray-700">Select all</span>
          </label>
          
          <div className="text-sm text-gray-500">
            {verifications.length} pending verification{verifications.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PendingVerifications;