import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import adminService from '../../../services/adminService';
import UserStatsCard from './components/UserStatsCard';
import UsersTable from './components/UsersTable';
import PendingVerifications from './components/PendingVerifications';
import FilterControls from './components/FilterControls';

function AdminDashboard() {
  const { user, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Data states
  const [userStats, setUserStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingVerifications, setPendingVerifications] = useState([]);
  
  // Filter states
  const [filters, setFilters] = useState({
    role: 'all',
    status: 'all',
    search: '',
    page: 1,
    limit: 10
  });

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
      const statsResponse = await adminService.getUserRoleCount();
      setUserStats(statsResponse.data);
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

  const handleFilterChange = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 1 }));
  };

  const handleProviderAction = async (providerId, action, comments = '') => {
    try {
      setLoading(true);
      await adminService.updateProviderStatus(providerId, action, comments);
      
      // Reload data
      if (activeTab === 'pending') {
        await loadPendingVerifications();
      }
      await loadDashboardData(); // Refresh stats
      
      setError('');
    } catch (error) {
      console.error('Error updating provider status:', error);
      setError(`Failed to ${action} provider`);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkAction = async (providerIds, action, comments = '') => {
    try {
      setLoading(true);
      await adminService.bulkUpdateProviders(providerIds, action, comments);
      
      // Reload data
      if (activeTab === 'pending') {
        await loadPendingVerifications();
      }
      await loadDashboardData(); // Refresh stats
      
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
        <div className="max-w-md w-full bg-white shadow-md rounded-lg p-6 text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'users', label: 'All Users', icon: '👥' },
    { id: 'pending', label: 'Pending Verifications', icon: '⏳' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-gray-600">Welcome back, {user?.name}</p>
              </div>
              <div className="text-3xl">👑</div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p>{error}</p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => setError('')}
                  className="text-red-400 hover:text-red-600"
                >
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2`}
                >
                  <span>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <div>
              {userStats && <UserStatsCard stats={userStats} loading={loading} />}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-6">
              <FilterControls
                filters={filters}
                onFilterChange={handleFilterChange}
                showStatus={true}
              />
              <UsersTable
                users={users}
                loading={loading}
                onProviderAction={handleProviderAction}
              />
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="space-y-6">
              <FilterControls
                filters={filters}
                onFilterChange={handleFilterChange}
                showStatus={false}
                providerTypesOnly={true}
              />
              <PendingVerifications
                verifications={pendingVerifications}
                loading={loading}
                onProviderAction={handleProviderAction}
                onBulkAction={handleBulkAction}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;