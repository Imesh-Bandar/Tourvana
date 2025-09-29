import React, { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import adminService from '../../../services/adminService';
import UserStatsCard from './components/UserStatsCard';
import UsersTable from './components/UsersTable';
import PendingVerifications from './components/PendingVerifications';
import FilterControls from './components/FilterControls';
import { 
  ChartBarIcon, 
  UsersIcon, 
  ClockIcon, 
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';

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
    { id: 'overview', label: 'Overview', icon: ChartBarIcon, color: 'blue' },
    { id: 'users', label: 'All Users', icon: UsersIcon, color: 'green' },
    { id: 'pending', label: 'Pending Verifications', icon: ClockIcon, color: 'yellow' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl mb-8 border border-white/20">
          <div className="px-8 py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg">
                  <ChartBarIcon className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                    Admin Dashboard
                  </h1>
                  <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <p className="text-sm text-gray-500">Last login</p>
                  <p className="text-sm font-medium text-gray-900">
                    {new Date().toLocaleDateString()}
                  </p>
                </div>
                <div className="h-12 w-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white font-bold text-lg">
                    {user?.name?.charAt(0)?.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-8 shadow-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-500" />
              </div>
              <div className="ml-3 flex-1">
                <p className="font-medium">{error}</p>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => setError('')}
                  className="text-red-400 hover:text-red-600 transition-colors duration-200"
                >
                  <XCircleIcon className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab Navigation */}
        <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl mb-8 border border-white/20">
          <div className="px-8 py-2">
            <nav className="flex space-x-1" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`${
                      activeTab === tab.id
                        ? `bg-gradient-to-r from-${tab.color}-500 to-${tab.color}-600 text-white shadow-lg transform scale-105`
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                    } group relative px-6 py-4 rounded-xl font-medium text-sm transition-all duration-200 flex items-center space-x-3`}
                  >
                    <Icon className={`h-5 w-5 ${activeTab === tab.id ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}`} />
                    <span>{tab.label}</span>
                    {activeTab === tab.id && (
                      <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-white/10 rounded-xl"></div>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        <div className="space-y-8">
          {activeTab === 'overview' && (
            <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-white/20 p-8">
              {userStats && <UserStatsCard stats={userStats} loading={loading} />}
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-8">
              <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-white/20 p-6">
                <FilterControls
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  showStatus={true}
                />
              </div>
              <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-white/20 overflow-hidden">
                <UsersTable
                  users={users}
                  loading={loading}
                  onProviderAction={handleProviderAction}
                />
              </div>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="space-y-8">
              <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-white/20 p-6">
                <FilterControls
                  filters={filters}
                  onFilterChange={handleFilterChange}
                  showStatus={false}
                  providerTypesOnly={true}
                />
              </div>
              <div className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl border border-white/20 overflow-hidden">
                <PendingVerifications
                  verifications={pendingVerifications}
                  loading={loading}
                  onProviderAction={handleProviderAction}
                  onBulkAction={handleBulkAction}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;