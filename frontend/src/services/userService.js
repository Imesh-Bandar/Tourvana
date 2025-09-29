import api from './api';

const userService = {
  // Get all users (admin only)
  getAllUsers: async (filters = {}) => {
    const params = new URLSearchParams(filters);
    const response = await api.get(`/auth/users?${params}`);
    return response.data;
  },

  // Get users by status
  getUsersByStatus: async (status) => {
    const response = await api.get(`/auth/users?status=${status}`);
    return response.data;
  },

  // Get users by role
  getUsersByRole: async (role) => {
    const response = await api.get(`/auth/users?role=${role}`);
    return response.data;
  },

  // Approve user
  approveUser: async (userId) => {
    const response = await api.put(`/auth/users/${userId}/approve`);
    return response.data;
  },

  // Reject user
  rejectUser: async (userId) => {
    const response = await api.put(`/auth/users/${userId}/reject`);
    return response.data;
  },

  // Get user statistics
  getUserStats: async () => {
    const response = await api.get('/auth/users/stats');
    return response.data;
  },

  // Update user status
  updateUserStatus: async (userId, status) => {
    const response = await api.put(`/auth/users/${userId}/status`, { status });
    return response.data;
  },

  // Delete user
  deleteUser: async (userId) => {
    const response = await api.delete(`/auth/users/${userId}`);
    return response.data;
  },
};

export default userService;