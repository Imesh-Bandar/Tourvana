import React, { useState, useEffect } from 'react';
import { adminAPI, authAPI } from '../../services/api';
import UserDetailsModal from '../../components/Admin/UserDetailsModal';
import ReportDashboard from '../../components/Admin/ReportDashboard';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [filteredPendingUsers, setFilteredPendingUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [mainTab, setMainTab] = useState('dashboard'); // dashboard, reports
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
      const [statsRes, usersRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        // Fetch all users without limit
        adminAPI.getAllUsers({ page: 1, limit: 10000 }),
      ]);

      if (statsRes.success) {
        setStats(statsRes.data);
        // Get pending users from all users
        const pending = usersRes.data?.users?.filter(user => 
          user.verification_status === 'pending' || 
          (user.role_info?.approval_status && user.role_info.approval_status === 'pending')
        ) || [];
        setPendingUsers(pending);
      }
      if (usersRes.success) {
        setAllUsers(usersRes.data?.users || []);
      }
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
      await adminAPI.updateProviderStatus(userId, { status: 'approved', comments: 'Approved by admin' });
      fetchDashboardData();
    } catch (error) {
      console.error('Error approving user:', error);
    }
  };

  const handleReject = async (userId, providerType) => {
    try {
      await adminAPI.updateProviderStatus(userId, { status: 'rejected', comments: 'Rejected by admin' });
      fetchDashboardData();
    } catch (error) {
      console.error('Error rejecting user:', error);
    }
  };

  const handleViewDetails = async (userId) => {
    setLoadingUser(true);
    try {
      const response = await adminAPI.getUserDetails(userId);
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
    try {
      const params = {};
      if (reportDates.startDate) params.startDate = reportDates.startDate;
      if (reportDates.endDate) params.endDate = reportDates.endDate;

      const response = await adminAPI.generateUserReport(params);
      if (response.success) {
        // Create downloadable JSON file
        const dataStr = JSON.stringify(response.data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `user-report-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error generating report:', error);
      alert('Failed to generate report');
    }
  };

  const handleDownloadCSV = async () => {
    try {
      const params = {};
      if (reportDates.startDate) params.startDate = reportDates.startDate;
      if (reportDates.endDate) params.endDate = reportDates.endDate;

      const blob = await adminAPI.downloadUserReportCSV(params);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `user-report-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading CSV:', error);
      alert('Failed to download CSV report');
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
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-2 text-base text-gray-600">Manage users, bookings, and generate reports</p>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users, bookings, or providers"
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent"
            />
          </div>
        </div>

        {/* Platform Metrics */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Platform Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-600 mb-2">Total Users</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.totalUsers?.toLocaleString() || '1,234'}</p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-600 mb-2">Active Bookings</p>
              <p className="text-3xl font-bold text-gray-900">{stats?.activeBookings?.toLocaleString() || '567'}</p>
            </div>
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <p className="text-sm font-medium text-gray-600 mb-2">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">${stats?.totalRevenue?.toLocaleString() || '12,345'}</p>
            </div>
          </div>
        </div>

        {/* Pending Users */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Pending Users</h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-200">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'all' 
                    ? 'text-gray-900 border-b-2 border-gray-900' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setActiveTab('tourists')}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'tourists' 
                    ? 'text-gray-900 border-b-2 border-gray-900' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Tourists
              </button>
              <button
                onClick={() => setActiveTab('providers')}
                className={`px-6 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'providers' 
                    ? 'text-gray-900 border-b-2 border-gray-900' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Providers
              </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Registration Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">User Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredPendingUsers.length > 0 ? (
                    filteredPendingUsers
                      .filter(user => {
                        if (activeTab === 'all') return true;
                        if (activeTab === 'tourists') return user.role === 'tourist';
                        if (activeTab === 'providers') return user.role !== 'tourist';
                        return true;
                      })
                      .map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                            {user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
                              {user.role === 'tourist' ? 'Tourist' : user.role === 'tour_guide' ? 'Provider' : user.role?.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <div className="flex flex-col items-start space-y-1">
                              <div className="flex space-x-2">
                                <button
                                  onClick={() => handleApprove(user.id, user.role)}
                                  className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                >
                                  Approve
                                </button>
                                <span className="text-gray-300">|</span>
                                <button
                                  onClick={() => handleReject(user.id, user.role)}
                                  className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                >
                                  Reject
                                </button>
                                <span className="text-gray-300">|</span>
                                <button 
                                  onClick={() => handleViewDetails(user.id)}
                                  className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                  disabled={loadingUser}
                                >
                                  More Info
                                </button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-500">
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
          <h2 className="text-xl font-bold text-gray-900 mb-4">All Users</h2>
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Username</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">User Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Registration Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-600 tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="px-3 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full">
                            {user.role === 'tourist' ? 'Tourist' : user.role === 'tour_guide' ? 'Provider' : user.role?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {user.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' }) : 'N/A'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <button
                            onClick={() => handleViewDetails(user.id)}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                            disabled={loadingUser}
                          >
                            View Details
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-8 text-center text-sm text-gray-500">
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
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Report Generation</h2>
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="userEmail" className="block text-sm font-medium text-gray-700 mb-2">
                  user Email
                </label>
                <input
                  id="userEmail"
                  type="email"
                  value={reportEmail}
                  onChange={(e) => setReportEmail(e.target.value)}
                  placeholder="Email@example.com"
                  className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date
                  </label>
                  <input
                    id="startDate"
                    type="text"
                    value={reportDates.startDate}
                    onChange={(e) => setReportDates({ ...reportDates, startDate: e.target.value })}
                    placeholder="YYYY-MM-DD"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent"
                  />
                </div>
                <div>
                  <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    id="endDate"
                    type="text"
                    value={reportDates.endDate}
                    onChange={(e) => setReportDates({ ...reportDates, endDate: e.target.value })}
                    placeholder="YYYY-MM-DD"
                    className="w-full px-4 py-2 bg-white border border-gray-300 rounded-md text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent"
                  />
                </div>
              </div>
              <button
                onClick={handleGenerateReport}
                className="w-auto px-8 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-md transition-colors"
              >
                Generate Report
              </button>
            </div>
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