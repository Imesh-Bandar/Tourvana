import React, { useState, useEffect } from 'react';

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Mock data - in real app, this would come from an API
  useEffect(() => {
    const mockUsers = [
      {
        id: 1,
        name: 'John Doe',
        email: 'john@example.com',
        role: 'tourist',
        status: 'active',
        joinDate: '2024-01-15',
        lastActive: '2024-01-20',
        providerData: null
      },
      {
        id: 2,
        name: 'Maria Garcia',
        email: 'maria@restaurant.com',
        role: 'foodProvider',
        status: 'active',
        joinDate: '2024-01-10',
        lastActive: '2024-01-19',
        providerData: {
          businessName: 'Garcia\'s Bistro',
          businessType: 'Restaurant',
          licenseNumber: 'FL123456',
          address: '123 Main St, Miami, FL',
          phone: '+1-555-0123',
          website: 'https://garcia-bistro.com',
          specialties: ['Fine Dining', 'Mediterranean'],
          description: 'Authentic Mediterranean cuisine in the heart of Miami'
        }
      },
      {
        id: 3,
        name: 'Robert Smith',
        email: 'robert@hotel.com',
        role: 'hotelManager',
        status: 'pending',
        joinDate: '2024-01-18',
        lastActive: '2024-01-18',
        providerData: {
          businessName: 'Ocean View Resort',
          businessType: 'Resort',
          licenseNumber: 'FL789012',
          address: '456 Beach Ave, Miami, FL',
          phone: '+1-555-0456',
          website: 'https://oceanview-resort.com',
          capacity: '150',
          specialties: ['Luxury', 'Resort', 'Spa'],
          description: 'Luxury beachfront resort with world-class amenities'
        }
      },
      {
        id: 4,
        name: 'Sarah Johnson',
        email: 'sarah@events.com',
        role: 'eventProvider',
        status: 'active',
        joinDate: '2024-01-05',
        lastActive: '2024-01-20',
        providerData: {
          businessName: 'Elegant Events',
          businessType: 'Event Venue',
          licenseNumber: 'FL345678',
          address: '789 Event Blvd, Miami, FL',
          phone: '+1-555-0789',
          website: 'https://elegant-events.com',
          specialties: ['Weddings', 'Corporate Events'],
          description: 'Premium event venue for weddings and corporate functions'
        }
      },
      {
        id: 5,
        name: 'Mike Wilson',
        email: 'mike@tours.com',
        role: 'tourGuide',
        status: 'inactive',
        joinDate: '2023-12-20',
        lastActive: '2024-01-10',
        providerData: {
          businessName: 'Miami City Tours',
          businessType: 'Tour Company',
          licenseNumber: 'FL901234',
          address: '321 Tour St, Miami, FL',
          phone: '+1-555-0321',
          website: 'https://miami-city-tours.com',
          specialties: ['City Tours', 'Historical Tours', 'Food Tours'],
          description: 'Expert guided tours of Miami\'s most iconic locations'
        }
      },
      {
        id: 6,
        name: 'Admin User',
        email: 'admin@tovana.com',
        role: 'admin',
        status: 'active',
        joinDate: '2024-01-01',
        lastActive: '2024-01-20',
        providerData: null
      }
    ];
    
    setUsers(mockUsers);
    setFilteredUsers(mockUsers);
  }, []);

  // Filter users based on search and filters
  useEffect(() => {
    let filtered = users;

    if (searchTerm) {
      filtered = filtered.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter(user => user.role === roleFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(user => user.status === statusFilter);
    }

    setFilteredUsers(filtered);
  }, [users, searchTerm, roleFilter, statusFilter]);

  const handleStatusChange = (userId, newStatus) => {
    setUsers(users.map(user =>
      user.id === userId ? { ...user, status: newStatus } : user
    ));
  };

  const handleDeleteUser = (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      setUsers(users.filter(user => user.id !== userId));
    }
  };

  const openUserModal = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedUser(null);
    setShowModal(false);
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      active: 'status-active',
      inactive: 'status-inactive',
      pending: 'status-pending'
    };
    
    return (
      <span className={`status-badge ${statusClasses[status]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getRoleDisplay = (role) => {
    const roleMap = {
      tourist: 'Tourist',
      foodProvider: 'Food Provider',
      hotelManager: 'Hotel Manager',
      eventProvider: 'Event Provider',
      tourGuide: 'Tour Guide',
      admin: 'Admin'
    };
    return roleMap[role] || role;
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="container">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">User Management</h1>
          <p className="text-gray-600">Manage users and their roles across the platform</p>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="form-label">Search</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="form-input"
                placeholder="Search by name or email"
              />
            </div>
            
            <div>
              <label className="form-label">Role</label>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="form-input"
              >
                <option value="all">All Roles</option>
                <option value="tourist">Tourist</option>
                <option value="foodProvider">Food Provider</option>
                <option value="hotelManager">Hotel Manager</option>
                <option value="eventProvider">Event Provider</option>
                <option value="tourGuide">Tour Guide</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            
            <div>
              <label className="form-label">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="form-input"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="pending">Pending</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchTerm('');
                  setRoleFilter('all');
                  setStatusFilter('all');
                }}
                className="btn btn-outline w-full"
              >
                Clear Filters
              </button>
            </div>
          </div>
        </div>

        {/* Users Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Join Date</th>
                  <th>Last Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div>
                        <div className="font-semibold text-gray-900">{user.name}</div>
                        <div className="text-gray-500">{user.email}</div>
                      </div>
                    </td>
                    <td>
                      <span className="text-gray-900">{getRoleDisplay(user.role)}</span>
                    </td>
                    <td>{getStatusBadge(user.status)}</td>
                    <td className="text-gray-600">{user.joinDate}</td>
                    <td className="text-gray-600">{user.lastActive}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          onClick={() => openUserModal(user)}
                          className="btn btn-outline btn-sm"
                        >
                          View
                        </button>
                        <button
                          onClick={() => handleStatusChange(user.id, user.status === 'active' ? 'inactive' : 'active')}
                          className={`btn btn-sm ${user.status === 'active' ? 'btn-warning' : 'btn-success'}`}
                        >
                          {user.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                        {user.role !== 'admin' && (
                          <button
                            onClick={() => handleDeleteUser(user.id)}
                            className="btn btn-danger btn-sm"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* User Details Modal */}
        {showModal && selectedUser && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold">User Details</h2>
                  <button
                    onClick={closeModal}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">Basic Information</h3>
                    <div className="mt-2 space-y-2">
                      <div><strong>Name:</strong> {selectedUser.name}</div>
                      <div><strong>Email:</strong> {selectedUser.email}</div>
                      <div><strong>Role:</strong> {getRoleDisplay(selectedUser.role)}</div>
                      <div><strong>Status:</strong> {getStatusBadge(selectedUser.status)}</div>
                      <div><strong>Join Date:</strong> {selectedUser.joinDate}</div>
                      <div><strong>Last Active:</strong> {selectedUser.lastActive}</div>
                    </div>
                  </div>

                  {selectedUser.providerData && (
                    <div>
                      <h3 className="font-semibold text-gray-900">Business Information</h3>
                      <div className="mt-2 space-y-2">
                        <div><strong>Business Name:</strong> {selectedUser.providerData.businessName}</div>
                        <div><strong>Business Type:</strong> {selectedUser.providerData.businessType}</div>
                        <div><strong>License Number:</strong> {selectedUser.providerData.licenseNumber}</div>
                        <div><strong>Address:</strong> {selectedUser.providerData.address}</div>
                        <div><strong>Phone:</strong> {selectedUser.providerData.phone}</div>
                        {selectedUser.providerData.website && (
                          <div><strong>Website:</strong> <a href={selectedUser.providerData.website} target="_blank" rel="noopener noreferrer" className="text-link">{selectedUser.providerData.website}</a></div>
                        )}
                        {selectedUser.providerData.capacity && (
                          <div><strong>Capacity:</strong> {selectedUser.providerData.capacity} rooms</div>
                        )}
                        {selectedUser.providerData.specialties && selectedUser.providerData.specialties.length > 0 && (
                          <div>
                            <strong>Specialties:</strong> 
                            <div className="flex flex-wrap gap-2 mt-1">
                              {selectedUser.providerData.specialties.map((specialty, index) => (
                                <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                                  {specialty}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                        <div><strong>Description:</strong> {selectedUser.providerData.description}</div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-4 mt-6">
                  <button
                    onClick={() => handleStatusChange(selectedUser.id, selectedUser.status === 'active' ? 'inactive' : 'active')}
                    className={`btn ${selectedUser.status === 'active' ? 'btn-warning' : 'btn-success'}`}
                  >
                    {selectedUser.status === 'active' ? 'Deactivate User' : 'Activate User'}
                  </button>
                  <button
                    onClick={closeModal}
                    className="btn btn-secondary"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;