import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { adminAPI, authAPI } from '../../services/api';
import UserDetailsModal from '../../components/Admin/UserDetailsModal';
import ReportDashboard from '../../components/Admin/ReportDashboard';
import api from '../../services/api';
import ContactDetailsModal from '../../components/Admin/ContactDetailsModal';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [filteredPendingUsers, setFilteredPendingUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [mainTab, setMainTab] = useState('dashboard'); // dashboard, reports, contacts
  const [providerTypeFilter, setProviderTypeFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [reportEmail, setReportEmail] = useState('');
  const [reportDates, setReportDates] = useState({ startDate: '', endDate: '' });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [loadingUser, setLoadingUser] = useState(false);
  const [contacts, setContacts] = useState([]);
  const [contactStats, setContactStats] = useState(null);
  const [contactStatusFilter, setContactStatusFilter] = useState('all');
  const [selectedContact, setSelectedContact] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    if (mainTab === 'contacts') {
      fetchContacts();
    }
  }, [mainTab]);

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

  const fetchContacts = async () => {
    try {
      const token = localStorage.getItem('auth_token');

      const [contactsRes, statsRes] = await Promise.all([
        api.get('/contacts/all',),
        api.get('/contacts/stats',)
      ]);

      console.log('Contacts response:', contactsRes.data); // Debug log

      if (contactsRes.data.success) {
        // Fix: Access contacts from the correct structure
        const contactsData = contactsRes.data.contacts || [];
        console.log('Extracted contacts:', contactsData); // Debug log
        setContacts(contactsData);
      } else {
        // If no success field, try direct access to contacts
        const contactsData = contactsRes.data.contacts || [];
        console.log('Direct extracted contacts:', contactsData);
        setContacts(contactsData);
      }
      if (statsRes.data.success) {
        setContactStats(statsRes.data.data);
      }
    } catch (error) {
      console.error('Error fetching contacts:', error);
      toast.error('Failed to load contacts');
    }
  };

  const handleViewContactDetails = (contact) => {
    setSelectedContact(contact);
    setShowContactModal(true);
  };

  const handleCloseContactModal = () => {
    setShowContactModal(false);
    setSelectedContact(null);
  };

  const handleUpdateContactStatus = async (contactId, status, notes = '') => {
    try {
      const response = await api.put(
        `/contacts/${contactId}/status`,
        { status, admin_notes: notes }
      );

      if (response.data.success) {
        toast.success('Contact status updated successfully');
        fetchContacts(); // Refresh the contacts list
        return response.data;
      }
    } catch (error) {
      console.error('Error updating contact:', error);
      toast.error('Failed to update contact status');
      throw error;
    }
  };

  const handleDeleteContact = async (contactId) => {
    if (!window.confirm('Are you sure you want to delete this contact submission?')) {
      return;
    }

    try {
      console.log('Attempting to delete contact with ID:', contactId); // Debug log

      const response = await api.delete(`/contacts/${contactId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          'Content-Type': 'application/json'
        }
      });

      console.log('Delete response:', response.data); // Debug log

      if (response.success) {
        toast.success('Contact deleted successfully');
        fetchContacts(); // Refresh the contacts list
      } else {
        console.error('Delete failed:', response.data);
        toast.error(response.data.message || 'Failed to delete contact');
      }
    } catch (error) {
      console.error('Error deleting contact:', error);
      console.error('Error response:', error.response?.data); // Debug log

      if (error.response?.status === 404) {
        toast.error('Contact not found');
      } else if (error.response?.status === 403) {
        toast.error('You do not have permission to delete this contact');
      } else if (error.response?.status === 401) {
        toast.error('Please log in again');
      } else {
        toast.error(error.response?.data?.message || 'Failed to delete contact');
      }
    }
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-orange-50 to-pink-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10 animate-fade-in">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-2xl">👑</span>
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="mt-1 text-base text-gray-600">Manage users, bookings, and generate comprehensive reports</p>
            </div>
          </div>
        </div>

        {/* Main Navigation Tabs */}
        <div className="mb-6">
          <nav className="flex space-x-8">
            <button
              onClick={() => setMainTab('dashboard')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${mainTab === 'dashboard'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
            >
              Dashboard & Users
            </button>
            <button
              onClick={() => setMainTab('reports')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${mainTab === 'reports'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
            >
              Reports & Analytics
            </button>
            <button
              onClick={() => setMainTab('contacts')}
              className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${mainTab === 'contacts'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
            >
              Contact Submissions
            </button>
          </nav>
        </div>

        {/* Dashboard Content */}
        {mainTab === 'dashboard' && (
          <>
            {/* Search Bar */}
            <div className="mb-6">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users, bookings, or providers"
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Platform Metrics */}
            <div className="mb-10 animate-slide-up">
              <div className="flex items-center gap-2 mb-6">
                <span className="text-2xl">📊</span>
                <h2 className="text-2xl font-bold text-gray-900">Platform Metrics</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                      <span className="text-2xl">👥</span>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Total Users</p>
                  <p className="text-4xl font-bold text-gray-900 mb-2">{stats?.totalUsers || 0}</p>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                    <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                      +{stats?.recentRegistrations || 0} Recent
                    </span>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-md">
                      <span className="text-2xl">⏳</span>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Pending Approvals</p>
                  <p className="text-4xl font-bold text-amber-600 mb-2">{stats?.pendingApprovals || 0}</p>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                    <span className="text-xs font-medium text-amber-700">
                      Providers awaiting verification
                    </span>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md">
                      <span className="text-2xl">✅</span>
                    </div>
                  </div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Active Users</p>
                  <p className="text-4xl font-bold text-emerald-600 mb-2">{stats?.activeStatus?.active || 0}</p>
                  <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                    <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-1 rounded-full">
                      {stats?.activeStatus?.inactive || 0} Inactive
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Role Counts */}
            <div className="mb-10">
              <div className="flex items-center gap-2 mb-6">
                <span className="text-2xl">🎭</span>
                <h2 className="text-2xl font-bold text-gray-900">User Roles Distribution</h2>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
                <div className="bg-gradient-to-br from-violet-500 to-violet-600 p-6 rounded-2xl shadow-lg text-center text-white hover:scale-105 transition-transform duration-300">
                  <span className="text-3xl mb-2 block">👑</span>
                  <p className="text-3xl font-bold mb-1">{stats?.roleCounts?.admin || 0}</p>
                  <p className="text-sm font-medium opacity-90">Admins</p>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl shadow-lg text-center text-white hover:scale-105 transition-transform duration-300">
                  <span className="text-3xl mb-2 block">✈️</span>
                  <p className="text-3xl font-bold mb-1">{stats?.roleCounts?.tourist || 0}</p>
                  <p className="text-sm font-medium opacity-90">Tourists</p>
                </div>
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-2xl shadow-lg text-center text-white hover:scale-105 transition-transform duration-300">
                  <span className="text-3xl mb-2 block">🗺️</span>
                  <p className="text-3xl font-bold mb-1">{stats?.roleCounts?.tour_guide || 0}</p>
                  <p className="text-sm font-medium opacity-90">Tour Guides</p>
                </div>
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-6 rounded-2xl shadow-lg text-center text-white hover:scale-105 transition-transform duration-300">
                  <span className="text-3xl mb-2 block">🍔</span>
                  <p className="text-3xl font-bold mb-1">{stats?.roleCounts?.food_provider || 0}</p>
                  <p className="text-sm font-medium opacity-90">Food Providers</p>
                </div>
                <div className="bg-gradient-to-br from-pink-500 to-pink-600 p-6 rounded-2xl shadow-lg text-center text-white hover:scale-105 transition-transform duration-300">
                  <span className="text-3xl mb-2 block">🎉</span>
                  <p className="text-3xl font-bold mb-1">{stats?.roleCounts?.event_manager || 0}</p>
                  <p className="text-sm font-medium opacity-90">Event Managers</p>
                </div>
                <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-6 rounded-2xl shadow-lg text-center text-white hover:scale-105 transition-transform duration-300">
                  <span className="text-3xl mb-2 block">🏨</span>
                  <p className="text-3xl font-bold mb-1">{stats?.roleCounts?.hotel_manager || 0}</p>
                  <p className="text-sm font-medium opacity-90">Hotel Managers</p>
                </div>
              </div>
            </div>

            {/* Pending Users */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-slate-900">Pending Users</h2>

                {/* Provider Type Filter */}
                <div className="flex items-center space-x-3">
                  <label className="text-sm font-medium text-slate-700">Filter by:</label>
                  <select
                    value={providerTypeFilter}
                    onChange={(e) => setProviderTypeFilter(e.target.value)}
                    className="px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {providerTypes.map((type) => (
                      <option key={type.value} value={type.value}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="bg-white shadow-sm border border-slate-200 rounded-lg overflow-hidden">
                {/* Tabs */}
                <div className="flex border-b border-slate-200">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-6 py-3 text-sm font-medium ${activeTab === 'all' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-slate-600'}`}
                  >
                    All ({filteredPendingUsers.length})
                  </button>
                  <button
                    onClick={() => setActiveTab('tourists')}
                    className={`px-6 py-3 text-sm font-medium ${activeTab === 'tourists' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-slate-600'}`}
                  >
                    Tourists ({filteredPendingUsers.filter(u => u.role === 'tourist').length})
                  </button>
                  <button
                    onClick={() => setActiveTab('providers')}
                    className={`px-6 py-3 text-sm font-medium ${activeTab === 'providers' ? 'border-b-2 border-blue-600 text-blue-700' : 'text-slate-600'}`}
                  >
                    Providers ({filteredPendingUsers.filter(u => u.role !== 'tourist').length})
                  </button>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Registration Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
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
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{user.name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{user.email}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                                {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.role === 'tour_guide' ? 'bg-emerald-100 text-emerald-800' :
                                  user.role === 'food_provider' ? 'bg-amber-100 text-amber-800' :
                                    user.role === 'hotel_manager' ? 'bg-indigo-100 text-indigo-800' :
                                      user.role === 'event_manager' ? 'bg-pink-100 text-pink-800' :
                                        'bg-slate-100 text-slate-800'
                                  }`}>
                                  {user.role?.replace('_', ' ')}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                                <button
                                  onClick={() => handleApprove(user.id, user.role)}
                                  className="px-3 py-1 bg-emerald-100 text-emerald-700 hover:bg-emerald-200 rounded-md font-medium transition-colors"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleReject(user.id, user.role)}
                                  className="px-3 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded-md font-medium transition-colors"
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
              <h2 className="text-xl font-semibold text-slate-900 mb-4">All Users</h2>
              <div className="bg-white shadow-sm border border-slate-200 rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Username</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">User Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Registration Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {filteredUsers.length > 0 ? (
                        filteredUsers.map((user) => (
                          <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{user.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{user.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.role === 'admin' ? 'bg-violet-100 text-violet-800' :
                                user.role === 'tourist' ? 'bg-blue-100 text-blue-800' :
                                  user.role === 'tour_guide' ? 'bg-emerald-100 text-emerald-800' :
                                    user.role === 'food_provider' ? 'bg-amber-100 text-amber-800' :
                                      user.role === 'event_manager' ? 'bg-pink-100 text-pink-800' :
                                        user.role === 'hotel_manager' ? 'bg-indigo-100 text-indigo-800' :
                                          'bg-slate-100 text-slate-800'
                                }`}>
                                {user.role?.replace('_', ' ')}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex flex-col space-y-1">
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.verification_status === 'verified' ? 'bg-emerald-100 text-emerald-800' :
                                  user.verification_status === 'pending' ? 'bg-amber-100 text-amber-800' :
                                    user.verification_status === 'rejected' ? 'bg-red-100 text-red-800' :
                                      'bg-slate-100 text-slate-800'
                                  }`}>
                                  {user.verification_status || 'pending'}
                                </span>
                                <span className={`px-2 py-1 text-xs font-medium rounded-full ${user.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                                  }`}>
                                  {user.is_active ? 'Active' : 'Inactive'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                              {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <button
                                onClick={() => handleViewDetails(user.id)}
                                className="px-3 py-1 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-md font-medium transition-colors"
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

          </>
        )}

        {/* Reports Content */}
        {mainTab === 'reports' && (
          <ReportDashboard />
        )}

        {/* Contact Submissions */}
        {mainTab === 'contacts' && (
          <>
            {/* Contact Stats */}
            {contactStats && (
              <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
                  <div className="text-sm text-slate-600 mb-1">Total</div>
                  <div className="text-3xl font-bold text-slate-900">{contactStats.statusStats?.total || 0}</div>
                </div>
                <div className="bg-yellow-50 p-6 rounded-lg shadow-sm border border-yellow-200">
                  <div className="text-sm text-yellow-700 mb-1">New</div>
                  <div className="text-3xl font-bold text-yellow-900">{contactStats.statusStats?.new || 0}</div>
                </div>
                <div className="bg-blue-50 p-6 rounded-lg shadow-sm border border-blue-200">
                  <div className="text-sm text-blue-700 mb-1">In Progress</div>
                  <div className="text-3xl font-bold text-blue-900">{contactStats.statusStats?.in_progress || 0}</div>
                </div>
                <div className="bg-green-50 p-6 rounded-lg shadow-sm border border-green-200">
                  <div className="text-sm text-green-700 mb-1">Resolved</div>
                  <div className="text-3xl font-bold text-green-900">{contactStats.statusStats?.resolved || 0}</div>
                </div>
                <div className="bg-gray-50 p-6 rounded-lg shadow-sm border border-gray-200">
                  <div className="text-sm text-gray-700 mb-1">Closed</div>
                  <div className="text-3xl font-bold text-gray-900">{contactStats.statusStats?.closed || 0}</div>
                </div>
              </div>
            )}

            {/* Filter */}
            <div className="mb-6 flex gap-2">
              {['all', 'new', 'in_progress', 'resolved', 'closed'].map((status) => (
                <button
                  key={status}
                  onClick={() => {
                    setContactStatusFilter(status);
                    // Remove fetchContacts() call here since we'll filter on frontend
                  }}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${contactStatusFilter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-50'
                    }`}
                >
                  {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                </button>
              ))}
            </div>

            {/* Contacts Table */}
            <div className="bg-white shadow-sm border border-slate-200 rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Subject</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {(() => {
                      // Debug: Log current filter and contacts
                      console.log('Current contactStatusFilter:', contactStatusFilter);
                      console.log('All contacts:', contacts);

                      // Filter contacts based on selected status
                      const filteredContacts = contactStatusFilter === 'all'
                        ? contacts
                        : contacts.filter(contact => {
                          const contactStatus = contact.status || 'new'; // Default to 'new' if no status
                          console.log('Contact status:', contactStatus, 'Filter:', contactStatusFilter);
                          return contactStatus === contactStatusFilter;
                        });

                      console.log('Filtered contacts:', filteredContacts); // Debug log

                      return filteredContacts.length > 0 ? (
                        filteredContacts.map((contact) => (
                          <tr key={contact._id} className="hover:bg-slate-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900">{contact.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">{contact.email}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 capitalize">
                                {contact.contactType}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-900 max-w-xs truncate">{contact.subject}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 text-xs font-medium rounded-full ${(contact.status || 'new') === 'new' ? 'bg-yellow-100 text-yellow-800' :
                                (contact.status || 'new') === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                                  (contact.status || 'new') === 'resolved' ? 'bg-green-100 text-green-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                {(() => {
                                  const status = contact.status || 'new';
                                  return status === 'in_progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1);
                                })()}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                              {new Date(contact.createdAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm space-x-2">
                              <button
                                onClick={() => handleViewContactDetails(contact)}
                                className="px-3 py-1 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-md font-medium transition-colors"
                              >
                                View Details
                              </button>
                              <select
                                value={contact.status || 'new'}
                                onChange={(e) => handleUpdateContactStatus(contact._id, e.target.value)}
                                className="text-xs border border-slate-300 rounded-md px-2 py-1 ml-2"
                              >
                                <option value="new">New</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                                <option value="closed">Closed</option>
                              </select>
                              <button
                                onClick={() => handleDeleteContact(contact._id)}
                                className="px-3 py-1 bg-red-100 text-red-700 hover:bg-red-200 rounded-md font-medium transition-colors ml-2"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="7" className="px-6 py-8 text-center text-sm text-gray-500">
                            No contact submissions found
                          </td>
                        </tr>
                      );
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <UserDetailsModal user={selectedUser} onClose={handleCloseModal} />
      )}

      {/* Contact Details Modal */}
      {showContactModal && selectedContact && (
        <ContactDetailsModal
          contact={selectedContact}
          onClose={handleCloseContactModal}
          onUpdateStatus={handleUpdateContactStatus}
        />
      )}
    </div>
  );
};

export default AdminDashboard;