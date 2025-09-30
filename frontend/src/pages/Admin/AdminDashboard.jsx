import React, { useState, useEffect } from 'react';
import { adminAPI, authAPI } from '../../services/api';
import UserDetailsModal from '../../components/Admin/UserDetailsModal';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [filteredPendingUsers, setFilteredPendingUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [providerTypeFilter, setProviderTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [reportEmail, setReportEmail] = useState('');
  const [reportDates, setReportDates] = useState({ startDate: '', endDate: '' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [loadingUser, setLoadingUser] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    filterPendingUsers();
  }, [pendingUsers, providerTypeFilter]);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, usersRes, pendingRes] = await Promise.all([
        adminAPI.getUserStatistics(),
        adminAPI.getAllUsers({ page: 1, limit: 50 }),
        adminAPI.getPendingVerifications({ full: true }),
      ]);

      if (statsRes.success) setStats(statsRes.data);
      if (usersRes.success) setAllUsers(usersRes.data);
      if (pendingRes.success) setPendingUsers(pendingRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterPendingUsers = () => {
    if (providerTypeFilter === 'all') {
      setFilteredPendingUsers(pendingUsers);
    } else {
      const filtered = pendingUsers.filter(user => user.role === providerTypeFilter);
      setFilteredPendingUsers(filtered);
    }
  };

  const handleApprove = async (userId, providerType) => {
    try {
      await adminAPI.verifyProvider(userId, { status: 'approved', comments: 'Approved by admin' });
      fetchDashboardData();
    } catch (error) {
      console.error('Error approving user:', error);
    }
  };

  const handleReject = async (userId, providerType) => {
    try {
      await adminAPI.verifyProvider(userId, { status: 'rejected', comments: 'Rejected by admin' });
      fetchDashboardData();
    } catch (error) {
      console.error('Error rejecting user:', error);
    }
  };

  const handleViewDetails = async (userId) => {
    setLoadingUser(true);
    try {
      const response = await authAPI.getUserById(userId);
      if (response.success) {
        setSelectedUser(response.data);
        setShowUserModal(true);
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
      alert('Failed to load user details');
    } finally {
      setLoadingUser(false);
    }
  };

  const handleCloseModal = () => {
    setShowUserModal(false);
    setSelectedUser(null);
  };

  const handleGenerateReport = async () => {
    if (!reportEmail) {
      alert('Please enter an email address');
      return;
    }

    try {
      const response = await adminAPI.generateReport({
        email: reportEmail,
        startDate: reportDates.startDate,
        endDate: reportDates.endDate,
      });

      if (response.success) {
        alert(`Report generated successfully and sent to ${reportEmail}`);
        setReportEmail('');
        setReportDates({ startDate: '', endDate: '' });
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report: ' + error.message);
    }
  };

  const filteredUsers = allUsers.filter(user =>
    user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const providerTypes = [
    { value: 'all', label: 'All Providers' },
    { value: 'tour_guide', label: 'Tour Guides' },
    { value: 'food_provider', label: 'Food Providers' },
    { value: 'event_manager', label: 'Event Managers' },
    { value: 'hotel_manager', label: 'Hotel Managers' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-sm text-gray-600">Manage users, bookings, and generate reports</p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search users, bookings, or providers"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          />
        </div>

        {/* Platform Metrics */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Platform Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-sm text-gray-600">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.total_users || 0}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-sm text-gray-600">Active Users</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.active_users || 0}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-sm text-gray-600">Pending Verifications</p>
              <p className="text-3xl font-bold text-orange-600">{stats?.pending_verifications || 0}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-sm text-gray-600">Verified Users</p>
              <p className="text-3xl font-bold text-green-600">{stats?.verified_users || 0}</p>
            </div>
          </div>
        </div>

        {/* Role Counts */}
        {stats?.role_counts && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">User Roles Distribution</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {stats.role_counts.tourist !== undefined && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-600 font-medium">Tourists</p>
                  <p className="text-2xl font-bold text-blue-900">{stats.role_counts.tourist}</p>
                </div>
              )}
              {stats.role_counts.tour_guide !== undefined && (
                <div className="bg-cyan-50 p-4 rounded-lg border border-cyan-200">
                  <p className="text-sm text-cyan-600 font-medium">Tour Guides</p>
                  <p className="text-2xl font-bold text-cyan-900">{stats.role_counts.tour_guide}</p>
                </div>
              )}
              {stats.role_counts.food_provider !== undefined && (
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-sm text-green-600 font-medium">Food Providers</p>
                  <p className="text-2xl font-bold text-green-900">{stats.role_counts.food_provider}</p>
                </div>
              )}
              {stats.role_counts.hotel_manager !== undefined && (
                <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                  <p className="text-sm text-purple-600 font-medium">Hotel Managers</p>
                  <p className="text-2xl font-bold text-purple-900">{stats.role_counts.hotel_manager}</p>
                </div>
              )}
              {stats.role_counts.event_manager !== undefined && (
                <div className="bg-pink-50 p-4 rounded-lg border border-pink-200">
                  <p className="text-sm text-pink-600 font-medium">Event Managers</p>
                  <p className="text-2xl font-bold text-pink-900">{stats.role_counts.event_manager}</p>
                </div>
              )}
              {stats.role_counts.admin !== undefined && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-600 font-medium">Admins</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.role_counts.admin}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Pending Users */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Pending Users</h2>
            
            {/* Provider Type Filter */}
            <div className="flex items-center space-x-3">
              <label className="text-sm font-medium text-gray-700">Filter by:</label>
              <select
                value={providerTypeFilter}
                onChange={(e) => setProviderTypeFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                {providerTypes.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white shadow rounded-lg overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-6 py-3 text-sm font-medium ${activeTab === 'all' ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-600'}`}
              >
                All ({filteredPendingUsers.length})
              </button>
              <button
                onClick={() => setActiveTab('tourists')}
                className={`px-6 py-3 text-sm font-medium ${activeTab === 'tourists' ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-600'}`}
              >
                Tourists ({filteredPendingUsers.filter(u => u.role === 'tourist').length})
              </button>
              <button
                onClick={() => setActiveTab('providers')}
                className={`px-6 py-3 text-sm font-medium ${activeTab === 'providers' ? 'border-b-2 border-orange-500 text-orange-600' : 'text-gray-600'}`}
              >
                Providers ({filteredPendingUsers.filter(u => u.role !== 'tourist').length})
              </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registration Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPendingUsers.length > 0 ? (
                    filteredPendingUsers
                      .filter(user => {
                        if (activeTab === 'all') return true;
                        if (activeTab === 'tourists') return user.role === 'tourist';
                        if (activeTab === 'providers') return user.role !== 'tourist';
                        return true;
                      })
                      .map((user) => (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              user.role === 'tour_guide' ? 'bg-blue-100 text-blue-800' :
                              user.role === 'food_provider' ? 'bg-green-100 text-green-800' :
                              user.role === 'hotel_manager' ? 'bg-purple-100 text-purple-800' :
                              user.role === 'event_manager' ? 'bg-pink-100 text-pink-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {user.role?.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                            <button
                              onClick={() => handleApprove(user.id, user.role)}
                              className="text-green-600 hover:text-green-900 font-medium"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleReject(user.id, user.role)}
                              className="text-red-600 hover:text-red-900 font-medium"
                            >
                              Reject
                            </button>
                            <button 
                              onClick={() => handleViewDetails(user.id)}
                              className="text-cyan-600 hover:text-cyan-900 font-medium"
                              disabled={loadingUser}
                            >
                              {loadingUser ? 'Loading...' : 'More Info'}
                            </button>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                        No pending users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* All Users */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">All Users</h2>
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Username</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registration Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 
                            user.role === 'tourist' ? 'bg-blue-100 text-blue-800' :
                            user.role === 'tour_guide' ? 'bg-cyan-100 text-cyan-800' :
                            user.role === 'food_provider' ? 'bg-green-100 text-green-800' :
                            user.role === 'hotel_manager' ? 'bg-indigo-100 text-indigo-800' :
                            user.role === 'event_manager' ? 'bg-pink-100 text-pink-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {user.role?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            user.verification_status === 'verified' ? 'bg-green-100 text-green-800' : 
                            user.verification_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            user.verification_status === 'rejected' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {user.verification_status || 'unknown'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => handleViewDetails(user.id)}
                            className="text-cyan-600 hover:text-cyan-900 font-medium"
                            disabled={loadingUser}
                          >
                            {loadingUser ? 'Loading...' : 'View Details'}
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Report Generation */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Report Generation</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">user Email</label>
              <input
                type="email"
                value={reportEmail}
                onChange={(e) => setReportEmail(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="Email@example.com"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                <input
                  type="date"
                  value={reportDates.startDate}
                  onChange={(e) => setReportDates({...reportDates, startDate: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="YYYY-MM-DD"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                <input
                  type="date"
                  value={reportDates.endDate}
                  onChange={(e) => setReportDates({...reportDates, endDate: e.target.value})}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  placeholder="YYYY-MM-DD"
                />
              </div>
            </div>
            <button 
              onClick={handleGenerateReport}
              className="w-full bg-orange-500 text-white py-3 px-4 rounded-lg hover:bg-orange-600 transition-colors"
            >
              Generate Report
            </button>
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <UserDetailsModal user={selectedUser} onClose={handleCloseModal} />
      )}
    </div>
  );
};

export default AdminDashboard;