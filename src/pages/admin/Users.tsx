import React, { useEffect, useState } from 'react';
import { Eye, Check, X, Search } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Pagination from '@/components/ui/Pagination';
import Spinner from '@/components/ui/Spinner';
import EmptyState from '@/components/ui/EmptyState';
import api from '@/lib/api';
import { User } from '@/types';
import { formatDateTime } from '@/lib/utils';
import toast from 'react-hot-toast';

const AdminUsers: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [providerFilter, setProviderFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('pending');

  const providerOptions = [
    { value: '', label: 'All Providers' },
    { value: 'event_manager', label: 'Event Manager' },
    { value: 'hotel_manager', label: 'Hotel Manager' },
    { value: 'food_provider', label: 'Food Provider' },
    { value: 'tour_guide', label: 'Tour Guide' },
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  useEffect(() => {
    loadUsers();
  }, [currentPage, providerFilter, statusFilter]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10',
      });

      if (providerFilter) params.set('provider', providerFilter);
      if (statusFilter) params.set('status', statusFilter);
      if (searchQuery) params.set('search', searchQuery);

      let endpoint = '/api/v1/admin/users';
      if (statusFilter === 'pending') {
        endpoint = '/api/v1/admin/users/pending-verification';
      }

      const response = await api.get(`${endpoint}?${params.toString()}`);
      const data = response.data;

      setUsers(data.data || []);
      setTotalPages(data.totalPages || 1);
      setTotalUsers(data.total || 0);
    } catch (error) {
      console.error('Failed to load users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setCurrentPage(1);
    loadUsers();
  };

  const handleApproveUser = async (userId: string, approved: boolean) => {
    try {
      const user = users.find(u => u._id === userId);
      if (!user) return;

      const providerType = user.primary_role;
      const endpoint = `/api/v1/admin/users/verify/${providerType}`;
      
      await api.put(endpoint, {
        userId,
        approved,
      });

      toast.success(`User ${approved ? 'approved' : 'rejected'} successfully`);
      loadUsers();
      setShowUserModal(false);
    } catch (error) {
      console.error('Failed to update user status:', error);
      toast.error('Failed to update user status');
    }
  };

  const handleApproveDocuments = async (userId: string, providerType: string, approved: boolean, comments: string = '') => {
    try {
      const endpoint = `/api/v1/admin/users/verify/${providerType}/documents`;
      
      await api.put(endpoint, {
        userId,
        status: approved ? 'approved' : 'rejected',
        comments,
      });

      toast.success(`Documents ${approved ? 'approved' : 'rejected'} successfully`);
      loadUsers();
    } catch (error) {
      console.error('Failed to update document status:', error);
      toast.error('Failed to update document status');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge variant="success">Approved</Badge>;
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'rejected':
        return <Badge variant="error">Rejected</Badge>;
      default:
        return <Badge variant="default">Unknown</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    const roleLabels: { [key: string]: string } = {
      event_manager: 'Event Manager',
      hotel_manager: 'Hotel Manager',
      food_provider: 'Food Provider',
      tour_guide: 'Tour Guide',
      customer: 'Customer',
    };

    return (
      <Badge variant="info" size="sm">
        {roleLabels[role] || role}
      </Badge>
    );
  };

  const renderUserDetails = (user: User) => {
    const roleData = user.roles[user.primary_role as keyof typeof user.roles];

    return (
      <div className="space-y-6">
        {/* Basic Information */}
        <div>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Name</label>
              <p className="mt-1 text-sm text-gray-900">{user.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="mt-1 text-sm text-gray-900">{user.email}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Phone</label>
              <p className="mt-1 text-sm text-gray-900">{user.phone || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Address</label>
              <p className="mt-1 text-sm text-gray-900">{user.address || 'N/A'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Role</label>
              <div className="mt-1">{getRoleBadge(user.primary_role)}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Status</label>
              <div className="mt-1">{getStatusBadge(user.verification_status)}</div>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Joined</label>
              <p className="mt-1 text-sm text-gray-900">{formatDateTime(user.createdAt)}</p>
            </div>
            {user.approved_by && user.approval_date && (
              <div>
                <label className="text-sm font-medium text-gray-700">Approved By</label>
                <p className="mt-1 text-sm text-gray-900">
                  {user.approved_by}<br />
                  <span className="text-xs text-gray-500">
                    {formatDateTime(user.approval_date)}
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Role-specific Information */}
        {roleData && (
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {user.primary_role.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())} Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">Approval Status</label>
                <div className="mt-1">{getStatusBadge(roleData.approval_status)}</div>
              </div>

              {user.primary_role === 'hotel_manager' && (roleData as any).hotel_name && (
                <>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Hotel Name</label>
                    <p className="mt-1 text-sm text-gray-900">{(roleData as any).hotel_name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-700">Hotel Address</label>
                    <p className="mt-1 text-sm text-gray-900">{(roleData as any).hotel_address || 'N/A'}</p>
                  </div>
                </>
              )}

              {user.primary_role === 'event_manager' && (roleData as any).company_name && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Company Name</label>
                  <p className="mt-1 text-sm text-gray-900">{(roleData as any).company_name}</p>
                </div>
              )}

              {user.primary_role === 'tour_guide' && (
                <>
                  {(roleData as any).experience_years && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Experience</label>
                      <p className="mt-1 text-sm text-gray-900">{(roleData as any).experience_years} years</p>
                    </div>
                  )}
                  {(roleData as any).languages && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Languages</label>
                      <p className="mt-1 text-sm text-gray-900">{(roleData as any).languages.join(', ')}</p>
                    </div>
                  )}
                  {(roleData as any).specializations && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Specializations</label>
                      <p className="mt-1 text-sm text-gray-900">{(roleData as any).specializations.join(', ')}</p>
                    </div>
                  )}
                </>
              )}

              {(roleData as any).business_license && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Business License</label>
                  <p className="mt-1 text-sm text-gray-900">{(roleData as any).business_license}</p>
                </div>
              )}
            </div>

            {/* Documents */}
            {roleData.documents && roleData.documents.length > 0 && (
              <div className="mt-4">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Documents</label>
                <div className="space-y-2">
                  {roleData.documents.map((_, index) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <span className="text-sm text-gray-900">Document {index + 1}</span>
                      <div className="space-x-2">
                        <Button size="sm" variant="outline">
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleApproveDocuments(user._id, user.primary_role, true)}
                        >
                          <Check className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleApproveDocuments(user._id, user.primary_role, false)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        {user.verification_status === 'pending' && (
          <div className="flex space-x-4 pt-4 border-t">
            <Button
              onClick={() => handleApproveUser(user._id, true)}
              className="flex-1"
            >
              <Check className="h-4 w-4 mr-2" />
              Approve User
            </Button>
            <Button
              variant="destructive"
              onClick={() => handleApproveUser(user._id, false)}
              className="flex-1"
            >
              <X className="h-4 w-4 mr-2" />
              Reject User
            </Button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
        <p className="mt-2 text-gray-600">
          Manage user registrations and provider approvals
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <div className="flex space-x-2">
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                />
                <Button onClick={handleSearch}>
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <Select
              options={providerOptions}
              value={providerFilter}
              onValueChange={setProviderFilter}
              placeholder="Filter by provider"
            />
            <Select
              options={statusOptions}
              value={statusFilter}
              onValueChange={setStatusFilter}
              placeholder="Filter by status"
            />
          </div>
        </CardContent>
      </Card>

      {/* Users List */}
      <Card>
        <CardHeader>
          <CardTitle>
            Users ({totalUsers})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <Spinner size="lg" />
            </div>
          ) : users.length === 0 ? (
            <EmptyState
              title="No users found"
              description="No users match your current filters."
              action={
                <Button onClick={() => {
                  setSearchQuery('');
                  setProviderFilter('');
                  setStatusFilter('');
                  loadUsers();
                }}>
                  Clear Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="space-y-4">
                {users.map((user) => (
                  <div
                    key={user._id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <div className="flex items-center space-x-4">
                        <div className="flex-1">
                          <h3 className="font-medium text-gray-900">{user.name}</h3>
                          <p className="text-sm text-gray-500">{user.email}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            {getRoleBadge(user.primary_role)}
                            {getStatusBadge(user.verification_status)}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-500">
                            Joined {formatDateTime(user.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserModal(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        View
                      </Button>
                      {user.verification_status === 'pending' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleApproveUser(user._id, true)}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleApproveUser(user._id, false)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="mt-6">
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                    showInfo
                    totalItems={totalUsers}
                    itemsPerPage={10}
                  />
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* User Details Modal */}
      <Modal
        isOpen={showUserModal}
        onClose={() => setShowUserModal(false)}
        title="User Details"
        size="xl"
      >
        {selectedUser && renderUserDetails(selectedUser)}
      </Modal>
    </div>
  );
};

export default AdminUsers;