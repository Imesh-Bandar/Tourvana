import React, { useState, useEffect } from 'react';

const PendingApprovals = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingIds, setProcessingIds] = useState(new Set());

  const API_BASE_URL = 'http://localhost:8085/api/v1';

  useEffect(() => {
    fetchPendingApprovals();
  }, []);

  const fetchPendingApprovals = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/admin/users/pending-verification?full=true`, {
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        const data = await response.json();
        setPendingUsers(data.data || []);
      } else {
        console.error('Failed to fetch pending approvals');
      }
    } catch (error) {
      console.error('Error fetching pending approvals:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (userId, action, comments = '') => {
    try {
      setProcessingIds(prev => new Set(prev).add(userId));
      
      const response = await fetch(`${API_BASE_URL}/admin/users/approve/${userId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action, // 'approve' or 'reject'
          comments
        })
      });

      if (response.ok) {
        // Remove the user from pending list
        setPendingUsers(prev => prev.filter(user => user._id !== userId));
        alert(`User ${action}d successfully`);
      } else {
        const error = await response.json();
        alert(`Failed to ${action} user: ${error.message}`);
      }
    } catch (error) {
      console.error(`Error ${action}ing user:`, error);
      alert(`Error ${action}ing user`);
    } finally {
      setProcessingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(userId);
        return newSet;
      });
    }
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      tour_guide: 'bg-green-100 text-green-800',
      food_provider: 'bg-yellow-100 text-yellow-800',
      event_manager: 'bg-purple-100 text-purple-800',
      hotel_manager: 'bg-indigo-100 text-indigo-800'
    };
    return colors[role] || 'bg-gray-100 text-gray-800';
  };

  const getRoleSpecificInfo = (user) => {
    const role = user.primary_role;
    const roleData = user.roles[role];
    
    if (!roleData) return null;

    switch (role) {
      case 'tour_guide':
        return (
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Experience:</strong> {roleData.experience_level || 'Not specified'}</p>
            <p><strong>Languages:</strong> {roleData.languages_spoken?.join(', ') || 'Not specified'}</p>
            <p><strong>Hourly Rate:</strong> ${roleData.hourly_rate || 'Not specified'}</p>
            <p><strong>License:</strong> {roleData.license_number || 'Not provided'}</p>
          </div>
        );
      case 'food_provider':
        return (
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Business:</strong> {roleData.business_name || 'Not specified'}</p>
            <p><strong>Cuisine:</strong> {roleData.cuisine_type?.join(', ') || 'Not specified'}</p>
            <p><strong>License:</strong> {roleData.license_number || 'Not provided'}</p>
          </div>
        );
      case 'event_manager':
        return (
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Organization:</strong> {roleData.organization_name || 'Not specified'}</p>
            <p><strong>Categories:</strong> {roleData.event_categories?.join(', ') || 'Not specified'}</p>
            <p><strong>License:</strong> {roleData.license_number || 'Not provided'}</p>
          </div>
        );
      case 'hotel_manager':
        return (
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Hotel:</strong> {roleData.hotel_name || 'Not specified'}</p>
            <p><strong>Facilities:</strong> {roleData.facilities?.join(', ') || 'Not specified'}</p>
            <p><strong>License:</strong> {roleData.license_number || 'Not provided'}</p>
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-xl font-semibold text-gray-900">Pending Approvals</h1>
          <p className="mt-2 text-sm text-gray-700">
            Review and approve or reject service provider applications.
          </p>
        </div>
      </div>

      {pendingUsers.length === 0 ? (
        <div className="text-center py-12">
          <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">No pending approvals</h3>
          <p className="mt-1 text-sm text-gray-500">
            All service provider applications have been processed.
          </p>
        </div>
      ) : (
        <div className="grid gap-6">
          {pendingUsers.map((user) => (
            <div key={user._id} className="bg-white shadow rounded-lg">
              <div className="px-6 py-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <div className="h-12 w-12 rounded-full bg-indigo-500 flex items-center justify-center">
                        <span className="text-lg font-medium text-white">
                          {user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">{user.name}</h3>
                        <p className="text-sm text-gray-500">{user.email}</p>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getRoleBadgeColor(user.primary_role)}`}>
                          {user.primary_role.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">Application Details:</h4>
                      {getRoleSpecificInfo(user)}
                      <div className="mt-3 text-sm text-gray-600">
                        <p><strong>Applied on:</strong> {new Date(user.created_at).toLocaleDateString()}</p>
                        <p><strong>Contact:</strong> {user.contact_number || 'Not provided'}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 ml-6">
                    <button
                      onClick={() => handleApproval(user._id, 'approve')}
                      disabled={processingIds.has(user._id)}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {processingIds.has(user._id) ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      ) : (
                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                      Approve
                    </button>
                    
                    <button
                      onClick={() => {
                        const reason = prompt('Please provide a reason for rejection:');
                        if (reason) {
                          handleApproval(user._id, 'reject', reason);
                        }
                      }}
                      disabled={processingIds.has(user._id)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingApprovals;