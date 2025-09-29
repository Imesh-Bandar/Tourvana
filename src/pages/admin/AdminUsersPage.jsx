import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Users, 
  Eye, 
  CheckCircle, 
  XCircle, 
  Filter, 
  Search,
  Calendar,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { SearchBar } from '@/components/ui/SearchBar';
import { Pagination } from '@/components/ui/Pagination';
import { Spinner } from '@/components/ui/Spinner';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import toast from 'react-hot-toast';

const PROVIDER_TYPES = [
  { value: '', label: 'All Providers' },
  { value: 'event_manager', label: 'Event Managers' },
  { value: 'hotel_manager', label: 'Hotel Managers' },
  { value: 'tour_guide', label: 'Tour Guides' },
  { value: 'food_provider', label: 'Food Providers' },
];

const STATUS_FILTERS = [
  { value: '', label: 'All Status' },
  { value: 'pending', label: 'Pending' },
  { value: 'verified', label: 'Verified' },
  { value: 'rejected', label: 'Rejected' },
];

export const AdminUsersPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [actionType, setActionType] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Filters
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    provider: searchParams.get('provider') || '',
    status: searchParams.get('status') || '',
  });

  useEffect(() => {
    fetchUsers();
  }, [searchParams]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = {
        page: searchParams.get('page') || 1,
        limit: 10,
        search: searchParams.get('search') || '',
        provider: searchParams.get('provider') || '',
        status: searchParams.get('status') || '',
      };

      let endpoint = '/api/v1/admin/users';
      if (params.status === 'pending') {
        endpoint = '/api/v1/admin/users/pending-verification';
      }

      const response = await apiClient.get(endpoint, params);
      const data = response.data;

      setUsers(data.data || []);
      setPagination({
        page: data.pagination?.page || 1,
        limit: data.pagination?.limit || 10,
        total: data.pagination?.total || 0,
        totalPages: data.pagination?.totalPages || 0,
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const updateSearchParams = (newFilters) => {
    const params = new URLSearchParams();
    Object.keys(newFilters).forEach(key => {
      if (newFilters[key]) {
        params.set(key, newFilters[key]);
      }
    });
    setSearchParams(params);
  };

  const handleSearch = (query) => {
    const newFilters = { ...filters, search: query };
    setFilters(newFilters);
    updateSearchParams(newFilters);
  };

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    updateSearchParams(newFilters);
  };

  const handlePageChange = (page) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page);
    setSearchParams(params);
  };

  const viewUserDetails = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleApproveReject = (user, action) => {
    setSelectedUser(user);
    setActionType(action);
    setShowConfirmDialog(true);
  };

  const confirmAction = async () => {
    try {
      setActionLoading(true);
      const approved = actionType === 'approve';
      
      await apiClient.put(`/api/v1/admin/users/verify/${selectedUser.primary_role}`, {
        userId: selectedUser._id,
        approved,
      });

      toast.success(`User ${approved ? 'approved' : 'rejected'} successfully`);
      setShowConfirmDialog(false);
      fetchUsers();
    } catch (error) {
      console.error(`Error ${actionType}ing user:`, error);
      toast.error(`Failed to ${actionType} user`);
    } finally {
      setActionLoading(false);
    }
  };

  const UserRow = ({ user }) => (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4 whitespace-nowrap">
        <div className="flex items-center">
          <div className="flex-shrink-0 h-10 w-10">
            {user.profile_picture ? (
              <img
                className="h-10 w-10 rounded-full object-cover"
                src={user.profile_picture}
                alt={user.name}
              />
            ) : (
              <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                <Users className="h-5 w-5 text-gray-600" />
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
        <span className="text-sm text-gray-900 capitalize">
          {user.primary_role?.replace('_', ' ')}
        </span>
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
          user.verification_status === 'verified'
            ? 'bg-green-100 text-green-800'
            : user.verification_status === 'rejected'
            ? 'bg-red-100 text-red-800'
            : 'bg-yellow-100 text-yellow-800'
        }`}>
          {user.verification_status}
        </span>
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {new Date(user.created_at).toLocaleDateString()}
      </td>
      
      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => viewUserDetails(user)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          
          {user.verification_status === 'pending' && (
            <>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleApproveReject(user, 'approve')}
                className="text-green-600 hover:text-green-700"
              >
                <CheckCircle className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => handleApproveReject(user, 'reject')}
                className="text-red-600 hover:text-red-700"
              >
                <XCircle className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </td>
    </tr>
  );

  const UserDetailsModal = () => {
    if (!selectedUser) return null;

    const roleData = selectedUser.roles?.[selectedUser.primary_role];

    return (
      <Modal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        title="User Details"
        size="lg"
      >
        <div className="space-y-6">
          {/* Basic Info */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Basic Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Name</label>
                <p className="text-sm text-gray-900">{selectedUser.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Email</label>
                <p className="text-sm text-gray-900">{selectedUser.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <p className="text-sm text-gray-900 capitalize">
                  {selectedUser.primary_role?.replace('_', ' ')}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  selectedUser.verification_status === 'verified'
                    ? 'bg-green-100 text-green-800'
                    : selectedUser.verification_status === 'rejected'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {selectedUser.verification_status}
                </span>
              </div>
            </div>
          </div>

          {/* Role-specific Information */}
          {roleData && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">
                {selectedUser.primary_role?.replace('_', ' ')} Information
              </h4>
              <div className="bg-gray-50 p-4 rounded-lg">
                {selectedUser.primary_role === 'hotel_manager' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Hotel Name</label>
                      <p className="text-sm text-gray-900">{roleData.hotel_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Contact Number</label>
                      <p className="text-sm text-gray-900">{roleData.contact_number}</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Address</label>
                      <p className="text-sm text-gray-900">{roleData.hotel_address}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">License Number</label>
                      <p className="text-sm text-gray-900">{roleData.license_number}</p>
                    </div>
                  </div>
                )}

                {selectedUser.primary_role === 'event_manager' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Company Name</label>
                      <p className="text-sm text-gray-900">{roleData.company_name}</p>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Experience</label>
                      <p className="text-sm text-gray-900">{roleData.experience_years} years</p>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Event Types</label>
                      <p className="text-sm text-gray-900">
                        {roleData.event_types?.join(', ') || 'Not specified'}
                      </p>
                    </div>
                    {roleData.portfolio_url && (
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700">Portfolio</label>
                        <a
                          href={roleData.portfolio_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-primary-600 hover:text-primary-700"
                        >
                          {roleData.portfolio_url}
                        </a>
                      </div>
                    )}
                  </div>
                )}

                {/* Add other role-specific information as needed */}
              </div>
            </div>
          )}

          {/* Approval Information */}
          {(roleData?.approved_by || roleData?.approval_date) && (
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Approval Information</h4>
              <div className="bg-green-50 p-4 rounded-lg">
                {roleData.approved_by && (
                  <p className="text-sm text-gray-900">
                    <strong>Approved by:</strong> {roleData.approved_by}
                  </p>
                )}
                {roleData.approval_date && (
                  <p className="text-sm text-gray-900">
                    <strong>Approval date:</strong> {new Date(roleData.approval_date).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          {selectedUser.verification_status === 'pending' && (
            <div className="flex space-x-3 pt-4 border-t">
              <Button
                onClick={() => {
                  setShowUserModal(false);
                  handleApproveReject(selectedUser, 'approve');
                }}
                className="flex-1"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setShowUserModal(false);
                  handleApproveReject(selectedUser, 'reject');
                }}
                className="flex-1"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject
              </Button>
            </div>
          )}
        </div>
      </Modal>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600 mt-2">
            Manage user accounts and provider verifications
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <SearchBar
                placeholder="Search users..."
                onSearch={handleSearch}
                onClear={() => handleSearch('')}
              />
            </div>
            
            <div>
              <select
                value={filters.provider}
                onChange={(e) => handleFilterChange('provider', e.target.value)}
                className="form-input"
              >
                {PROVIDER_TYPES.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <select
                value={filters.status}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="form-input"
              >
                {STATUS_FILTERS.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <Card>
          {loading ? (
            <div className="flex justify-center py-12">
              <Spinner size="lg" />
            </div>
          ) : (
            <>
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
                      <UserRow key={user._id} user={user} />
                    ))}
                  </tbody>
                </table>
              </div>

              {users.length === 0 && (
                <div className="text-center py-12">
                  <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
                  <p className="text-gray-500">
                    Try adjusting your search criteria or filters.
                  </p>
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="border-t border-gray-200">
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.totalPages}
                    onPageChange={handlePageChange}
                    total={pagination.total}
                    limit={pagination.limit}
                  />
                </div>
              )}
            </>
          )}
        </Card>

        {/* User Details Modal */}
        <UserDetailsModal />

        {/* Confirm Dialog */}
        <ConfirmDialog
          isOpen={showConfirmDialog}
          onClose={() => setShowConfirmDialog(false)}
          onConfirm={confirmAction}
          title={`${actionType === 'approve' ? 'Approve' : 'Reject'} User`}
          message={`Are you sure you want to ${actionType} this user's application?`}
          confirmText={actionType === 'approve' ? 'Approve' : 'Reject'}
          variant={actionType === 'approve' ? 'primary' : 'danger'}
          loading={actionLoading}
        />
      </div>
    </div>
  );
};