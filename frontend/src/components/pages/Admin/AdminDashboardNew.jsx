import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import adminService from '../../../services/adminService';
import {
  ChartBarIcon,
  UsersIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowDownTrayIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  TruckIcon,
  CalendarIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

function AdminDashboardNew() {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Data states
  const [userStats, setUserStats] = useState(null);
  const [verificationStats, setVerificationStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingVerifications, setPendingVerifications] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  
  // Filter states
  const [filters, setFilters] = useState({
    role: 'all',
    status: 'all',
    search: '',
    page: 1,
    limit: 10
  });

  // Modal states
  const [showUserModal, setShowUserModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showBulkModal, setShowBulkModal] = useState(false);

  useEffect(() => {
    if (isAdmin()) {
      loadDashboardData();
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'pending') {
      loadPendingVerifications();
    }
  }, [activeTab, filters]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsResponse, verificationResponse] = await Promise.all([
        adminService.getUserRoleCount(),
        adminService.getVerificationStats()
      ]);
      
      setUserStats(statsResponse.data);
      setVerificationStats(verificationResponse.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filters.role !== 'all') params.role = filters.role;
      if (filters.status !== 'all') params.status = filters.status;
      if (filters.search) params.search = filters.search;
      params.page = filters.page;
      params.limit = filters.limit;

      const response = await adminService.getAllUsers(params);
      setUsers(response.data);
    } catch (error) {
      console.error('Error loading users:', error);
      setError('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadPendingVerifications = async () => {
    try {
      setLoading(true);
      const providerType = filters.role !== 'all' ? filters.role : 'all';
      const response = await adminService.getPendingVerifications(providerType, true);
      setPendingVerifications(response.data);
    } catch (error) {
      console.error('Error loading pending verifications:', error);
      setError('Failed to load pending verifications');
    } finally {
      setLoading(false);
    }
  };

  const handleProviderAction = async (providerId, action, comments = '') => {
    try {
      setLoading(true);
      await adminService.updateProviderStatus(providerId, action, comments);
      
      // Reload data
      if (activeTab === 'pending') {
        await loadPendingVerifications();
      }
      await loadDashboardData();
      
      setError('');
    } catch (error) {
      console.error('Error updating provider status:', error);
      setError(`Failed to ${action} provider`);
    } finally {
      setLoading(false);
    }
  };

  const handleUserStatusUpdate = async (userId, isActive, reason = '') => {
    try {
      setLoading(true);
      await adminService.updateUserStatus(userId, isActive, reason);
      
      // Reload data
      if (activeTab === 'users') {
        await loadUsers();
      }
      
      setError('');
    } catch (error) {
      console.error('Error updating user status:', error);
      setError('Failed to update user status');
    } finally {
      setLoading(false);
    }
  };

  const viewUserDetails = async (userId) => {
    try {
      const response = await adminService.getUserDetails(userId);
      setSelectedUser(response.data);
      setShowUserModal(true);
    } catch (error) {
      console.error('Error fetching user details:', error);
      setError('Failed to fetch user details');
    }
  };

  const handleBulkAction = async (action, comments = '') => {
    try {
      setLoading(true);
      await adminService.bulkUpdateProviders(selectedUsers, action, comments);
      
      setSelectedUsers([]);
      setShowBulkModal(false);
      
      // Reload data
      if (activeTab === 'pending') {
        await loadPendingVerifications();
      }
      await loadDashboardData();
      
      setError('');
    } catch (error) {
      console.error('Error bulk updating providers:', error);
      setError(`Failed to ${action} providers`);
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin()) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md w-full bg-white shadow-xl rounded-2xl p-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
            <XCircleIcon className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: ChartBarIcon },
    { id: 'users', label: 'All Users', icon: UsersIcon },
    { id: 'pending', label: 'Pending Verifications', icon: ClockIcon }
  ];

  const roleColors = {
    admin: 'bg-purple-100 text-purple-800',
    tourist: 'bg-blue-100 text-blue-800',
    tour_guide: 'bg-green-100 text-green-800',
    food_provider: 'bg-orange-100 text-orange-800',
    event_manager: 'bg-pink-100 text-pink-800',
    hotel_manager: 'bg-indigo-100 text-indigo-800'
  };

  const statusColors = {
    verified: 'bg-green-100 text-green-800',
    pending: 'bg-yellow-100 text-yellow-800',
    rejected: 'bg-red-100 text-red-800'
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow-sm rounded-xl mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600 to-purple-700 px-6 py-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
                <p className="text-blue-100 mt-1">Welcome back, {user?.name}</p>
              </div>
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                <UserGroupIcon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center">
            <XCircleIcon className="w-5 h-5 mr-3 flex-shrink-0" />
            <div className="flex-1">{error}</div>
            <button
              onClick={() => setError('')}
              className="text-red-400 hover:text-red-600 ml-3"
            >
              <XCircleIcon className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white shadow-sm rounded-xl mb-6 overflow-hidden">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600 bg-blue-50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    } whitespace-nowrap py-4 px-6 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-200`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <OverviewTab 
              userStats={userStats} 
              verificationStats={verificationStats}
              loading={loading} 
            />
          )}

          {activeTab === 'users' && (
            <UsersTab
              users={users}
              loading={loading}
              filters={filters}
              setFilters={setFilters}
              onUserAction={handleUserStatusUpdate}
              onViewUser={viewUserDetails}
            />
          )}

          {activeTab === 'pending' && (
            <PendingTab
              verifications={pendingVerifications}
              loading={loading}
              filters={filters}
              setFilters={setFilters}
              selectedUsers={selectedUsers}
              setSelectedUsers={setSelectedUsers}
              onProviderAction={handleProviderAction}
              onBulkAction={() => setShowBulkModal(true)}
            />
          )}
        </div>
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          onClose={() => setShowUserModal(false)}
          onStatusUpdate={handleUserStatusUpdate}
        />
      )}

      {/* Bulk Action Modal */}
      {showBulkModal && (
        <BulkActionModal
          selectedCount={selectedUsers.length}
          onClose={() => setShowBulkModal(false)}
          onConfirm={handleBulkAction}
        />
      )}
    </div>
  );
}

// Overview Tab Component
function OverviewTab({ userStats, verificationStats, loading }) {
  if (loading) {
    return <div className="animate-pulse space-y-6">Loading...</div>;
  }

  const statsCards = [
    {
      title: 'Total Users',
      value: userStats?.total || 0,
      icon: UsersIcon,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Pending Verifications',
      value: verificationStats?.overall?.pending || 0,
      icon: ClockIcon,
      color: 'bg-yellow-500',
      change: '-5%'
    },
    {
      title: 'Verified Providers',
      value: verificationStats?.overall?.verified || 0,
      icon: CheckCircleIcon,
      color: 'bg-green-500',
      change: '+8%'
    },
    {
      title: 'Active Today',
      value: '234',
      icon: UserGroupIcon,
      color: 'bg-purple-500',
      change: '+15%'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                  <p className="text-sm text-green-600 mt-1">{stat.change} from last month</p>
                </div>
                <div className={`${stat.color} rounded-lg p-3`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">User Distribution by Role</h3>
          <div className="space-y-3">
            {userStats && Object.entries(userStats).filter(([key]) => key !== 'total').map(([role, count]) => (
              <div key={role} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${getRoleColor(role)}`}></div>
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {role.replace('_', ' ')}
                  </span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Verification Status</h3>
          <div className="space-y-3">
            {verificationStats?.overall && Object.entries(verificationStats.overall).filter(([key]) => key !== 'total').map(([status, count]) => (
              <div key={status} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(status)}`}></div>
                  <span className="text-sm font-medium text-gray-700 capitalize">{status}</span>
                </div>
                <span className="text-sm font-semibold text-gray-900">{count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Users Tab Component
function UsersTab({ users, loading, filters, setFilters, onUserAction, onViewUser }) {
  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search users..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
          <select
            value={filters.role}
            onChange={(e) => setFilters({ ...filters, role: e.target.value, page: 1 })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Roles</option>
            <option value="tourist">Tourist</option>
            <option value="tour_guide">Tour Guide</option>
            <option value="food_provider">Food Provider</option>
            <option value="event_manager">Event Manager</option>
            <option value="hotel_manager">Hotel Manager</option>
          </select>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="verified">Verified</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">All Users</h3>
        </div>
        
        {loading ? (
          <div className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading users...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          {user.profile_picture ? (
                            <img
                              className="h-10 w-10 rounded-full object-cover"
                              src={user.profile_picture}
                              alt={user.name}
                            />
                          ) : (
                            <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                              <span className="text-sm font-medium text-gray-700">
                                {user.name?.charAt(0)?.toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColors[user.primary_role] || 'bg-gray-100 text-gray-800'}`}>
                        {user.primary_role?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[user.verification_status] || 'bg-gray-100 text-gray-800'}`}>
                        {user.verification_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => onViewUser(user._id)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <EyeIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onUserAction(user._id, !user.is_active)}
                          className={`${user.is_active ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'}`}
                        >
                          {user.is_active ? <XCircleIcon className="w-4 h-4" /> : <CheckCircleIcon className="w-4 h-4" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// Pending Tab Component (simplified for brevity)
function PendingTab({ verifications, loading, filters, setFilters, selectedUsers, setSelectedUsers, onProviderAction, onBulkAction }) {
  // Similar structure to UsersTab but for pending verifications
  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Pending Verifications</h3>
      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <div className="space-y-4">
          {verifications.map((verification) => (
            <div key={verification._id} className="border rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium">{verification.name}</h4>
                  <p className="text-sm text-gray-500">{verification.email}</p>
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={() => onProviderAction(verification._id, 'approved')}
                    className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onProviderAction(verification._id, 'rejected')}
                    className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// User Details Modal Component
function UserDetailsModal({ user, onClose, onStatusUpdate }) {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-2xl shadow-lg rounded-xl bg-white">
        <div className="mt-3">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">User Details</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircleIcon className="w-6 h-6" />
            </button>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              {user.profile_picture ? (
                <img
                  className="h-16 w-16 rounded-full object-cover"
                  src={user.profile_picture}
                  alt={user.name}
                />
              ) : (
                <div className="h-16 w-16 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-lg font-medium text-gray-700">
                    {user.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
              )}
              <div>
                <h4 className="text-xl font-semibold text-gray-900">{user.name}</h4>
                <p className="text-gray-600">{user.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <p className="mt-1 text-sm text-gray-900 capitalize">{user.primary_role?.replace('_', ' ')}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <p className="mt-1 text-sm text-gray-900 capitalize">{user.verification_status}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Contact</label>
                <p className="mt-1 text-sm text-gray-900">{user.contact_number || 'Not provided'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Joined</label>
                <p className="mt-1 text-sm text-gray-900">{new Date(user.created_at).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Role-specific details */}
            {user.role_details && Object.keys(user.role_details).length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role Details</label>
                <div className="bg-gray-50 rounded-lg p-4">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                    {JSON.stringify(user.role_details, null, 2)}
                  </pre>
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Close
              </button>
              <button
                onClick={() => {
                  onStatusUpdate(user._id, !user.is_active);
                  onClose();
                }}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
                  user.is_active 
                    ? 'bg-red-600 hover:bg-red-700' 
                    : 'bg-green-600 hover:bg-green-700'
                }`}
              >
                {user.is_active ? 'Deactivate' : 'Activate'} User
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Bulk Action Modal Component
function BulkActionModal({ selectedCount, onClose, onConfirm }) {
  const [action, setAction] = useState('approved');
  const [comments, setComments] = useState('');

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-xl bg-white">
        <div className="mt-3">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Bulk Action ({selectedCount} selected)
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Action</label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="approved">Approve</option>
                <option value="rejected">Reject</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Comments</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Optional comments..."
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={() => onConfirm(action, comments)}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
                  action === 'approved' 
                    ? 'bg-green-600 hover:bg-green-700' 
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {action === 'approved' ? 'Approve' : 'Reject'} Selected
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper functions
function getRoleColor(role) {
  const colors = {
    admin: 'bg-purple-500',
    tourist: 'bg-blue-500',
    tour_guide: 'bg-green-500',
    food_provider: 'bg-orange-500',
    event_manager: 'bg-pink-500',
    hotel_manager: 'bg-indigo-500'
  };
  return colors[role] || 'bg-gray-500';
}

function getStatusColor(status) {
  const colors = {
    verified: 'bg-green-500',
    pending: 'bg-yellow-500',
    rejected: 'bg-red-500'
  };
  return colors[status] || 'bg-gray-500';
}

const roleColors = {
  admin: 'bg-purple-100 text-purple-800',
  tourist: 'bg-blue-100 text-blue-800',
  tour_guide: 'bg-green-100 text-green-800',
  food_provider: 'bg-orange-100 text-orange-800',
  event_manager: 'bg-pink-100 text-pink-800',
  hotel_manager: 'bg-indigo-100 text-indigo-800'
};

const statusColors = {
  verified: 'bg-green-100 text-green-800',
  pending: 'bg-yellow-100 text-yellow-800',
  rejected: 'bg-red-100 text-red-800'
};

export default AdminDashboardNew;