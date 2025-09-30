/**
 * useAdmin Hook - Admin Dashboard Management
 * 
 * This hook handles all admin-related operations including:
 * - Dashboard statistics
 * - User management
 * - Provider approval/rejection
 * - Report generation
 * - User status updates
 * 
 * HOW TO ADD NEW ADMIN FUNCTIONS:
 * 1. Add the function inside the hook
 * 2. Use try-catch for error handling
 * 3. Set loading states appropriately
 * 4. Update relevant state (stats, users, etc.)
 * 5. Return the function in the return object
 * 6. Update JSDoc comments
 */

import { useState, useCallback } from 'react';
import { adminAPI } from '../services/api';

/**
 * Custom hook for admin dashboard management
 * @returns {Object} Admin state and functions
 */
export const useAdmin = () => {
  // State management for admin functionality
  const [stats, setStats] = useState(null); // Dashboard statistics
  const [users, setUsers] = useState([]); // Array of users
  const [loading, setLoading] = useState(false); // Loading state for admin operations
  const [error, setError] = useState(null); // Error state for admin operations
  const [userDetails, setUserDetails] = useState(null); // Selected user details
  const [reportLoading, setReportLoading] = useState(false); // Loading state for reports
  
  // Pagination state for users
  const [usersPagination, setUsersPagination] = useState({
    currentPage: 1,     // Current page number
    totalPages: 1,      // Total number of pages
    totalCount: 0,      // Total number of users
    pageSize: 10,       // Number of users per page
    hasNextPage: false, // Whether there's a next page
    hasPrevPage: false  // Whether there's a previous page
  });

  /**
   * Clear any existing errors
   * Used before starting new operations
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Get dashboard statistics
   * Fetches user counts, role distribution, and other admin metrics
   * @returns {Promise<Object>} Dashboard statistics
   */
  const getDashboardStats = useCallback(async () => {
    try {
      // Clear any previous errors
      clearError();
      // Set loading state to true
      setLoading(true);
      
      // Call the dashboard stats API
      const response = await adminAPI.getDashboardStats();
      
      if (response.success) {
        // Update stats state with fetched data
        setStats(response.data);
        return response.data;
      } else {
        // Handle API error response
        throw new Error(response.message || 'Failed to get dashboard stats');
      }
    } catch (err) {
      // Set error state
      setError(err.message);
      return null;
    } finally {
      // Always set loading to false when done
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Get all users with pagination and filtering
   * @param {Object} filters - Filter options (role, verification_status, search, etc.)
   * @param {number} page - Page number (default: 1)
   * @returns {Promise<Object>} Users data with pagination
   */
  const getAllUsers = useCallback(async (filters = {}, page = 1) => {
    try {
      clearError();
      setLoading(true);
      
      // Prepare query parameters
      const params = {
        ...filters,
        page: page.toString(),
        limit: usersPagination.pageSize.toString()
      };
      
      // Call the get all users API
      const response = await adminAPI.getAllUsers(params);
      
      if (response.success) {
        // Update users state with results
        setUsers(response.data.users);
        
        // Update pagination state
        setUsersPagination({
          currentPage: response.data.pagination.currentPage,
          totalPages: response.data.pagination.totalPages,
          totalCount: response.data.pagination.totalCount,
          pageSize: response.data.pagination.pageSize || usersPagination.pageSize,
          hasNextPage: response.data.pagination.hasNextPage,
          hasPrevPage: response.data.pagination.hasPrevPage
        });
        
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get users');
      }
    } catch (err) {
      setError(err.message);
      setUsers([]);
      return null;
    } finally {
      setLoading(false);
    }
  }, [usersPagination.pageSize, clearError]);

  /**
   * Get user details by ID
   * @param {string} userId - User ID
   * @returns {Promise<Object>} User details
   */
  const getUserDetails = useCallback(async (userId) => {
    try {
      clearError();
      setLoading(true);
      
      // Call the get user details API
      const response = await adminAPI.getUserDetails(userId);
      
      if (response.success) {
        // Update user details state
        setUserDetails(response.data);
        return response.data;
      } else {
        throw new Error(response.message || 'Failed to get user details');
      }
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearError]);

  /**
   * Update user status (activate/deactivate)
   * @param {string} userId - User ID
   * @param {boolean} isActive - New active status
   * @returns {Promise<boolean>} Success status
   */
  const updateUserStatus = useCallback(async (userId, isActive) => {
    try {
      clearError();
      setLoading(true);
      
      // Call the update user status API
      const response = await adminAPI.updateUserStatus(userId, { is_active: isActive });
      
      if (response.success) {
        // Update local users state
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === userId 
              ? { ...user, is_active: isActive }
              : user
          )
        );
        
        // Update user details if it's the same user
        if (userDetails && userDetails.id === userId) {
          setUserDetails(prev => ({ ...prev, is_active: isActive }));
        }
        
        return true;
      } else {
        throw new Error(response.message || 'Failed to update user status');
      }
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [userDetails, clearError]);

  /**
   * Approve or reject provider application
   * @param {string} userId - Provider user ID
   * @param {string} status - 'approved' or 'rejected'
   * @param {string} comments - Optional comments
   * @returns {Promise<boolean>} Success status
   */
  const updateProviderStatus = useCallback(async (userId, status, comments = '') => {
    try {
      clearError();
      setLoading(true);
      
      // Validate status
      if (!['approved', 'rejected'].includes(status)) {
        throw new Error('Invalid status. Must be "approved" or "rejected"');
      }
      
      // Call the update provider status API
      const response = await adminAPI.updateProviderStatus(userId, { 
        status, 
        comments 
      });
      
      if (response.success) {
        // Update local users state
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === userId 
              ? { 
                  ...user, 
                  verification_status: status === 'approved' ? 'verified' : 'rejected'
                }
              : user
          )
        );
        
        // Update user details if it's the same user
        if (userDetails && userDetails.id === userId) {
          setUserDetails(prev => ({ 
            ...prev, 
            verification_status: status === 'approved' ? 'verified' : 'rejected'
          }));
        }
        
        return true;
      } else {
        throw new Error(response.message || 'Failed to update provider status');
      }
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [userDetails, clearError]);

  /**
   * Generate user report
   * @param {Object} filters - Report filters (startDate, endDate, role, etc.)
   * @param {string} format - Report format ('json' or 'csv')
   * @returns {Promise<Object|Blob>} Report data or blob for download
   */
  const generateUserReport = useCallback(async (filters = {}, format = 'json') => {
    try {
      clearError();
      setReportLoading(true);
      
      if (format === 'csv') {
        // Download CSV report
        const blob = await adminAPI.downloadUserReportCSV(filters);
        
        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `user-report-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        return true;
      } else {
        // Generate JSON report
        const response = await adminAPI.generateUserReport(filters);
        
        if (response.success) {
          return response.data;
        } else {
          throw new Error(response.message || 'Failed to generate report');
        }
      }
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setReportLoading(false);
    }
  }, [clearError]);

  /**
   * Search users
   * @param {string} searchQuery - Search query
   * @param {Object} filters - Additional filters
   * @returns {Promise<Array>} Filtered users
   */
  const searchUsers = useCallback(async (searchQuery, filters = {}) => {
    try {
      clearError();
      setLoading(true);
      
      // Combine search query with filters
      const searchFilters = {
        ...filters,
        search: searchQuery
      };
      
      // Use getAllUsers with search filters
      const result = await getAllUsers(searchFilters, 1);
      return result ? result.users : [];
    } catch (err) {
      setError(err.message);
      return [];
    }
  }, [getAllUsers, clearError]);

  /**
   * Bulk approve providers
   * @param {Array} userIds - Array of user IDs to approve
   * @param {string} comments - Optional comments
   * @returns {Promise<Object>} Results object with success/failure counts
   */
  const bulkApproveProviders = useCallback(async (userIds, comments = '') => {
    try {
      clearError();
      setLoading(true);
      
      const results = {
        successful: 0,
        failed: 0,
        errors: []
      };
      
      // Process each user ID
      for (const userId of userIds) {
        try {
          const success = await updateProviderStatus(userId, 'approved', comments);
          if (success) {
            results.successful++;
          } else {
            results.failed++;
          }
        } catch (err) {
          results.failed++;
          results.errors.push(`${userId}: ${err.message}`);
        }
      }
      
      return results;
    } catch (err) {
      setError(err.message);
      return { successful: 0, failed: userIds.length, errors: [err.message] };
    } finally {
      setLoading(false);
    }
  }, [updateProviderStatus, clearError]);

  /**
   * Clear user details
   * Used when closing user detail modals
   */
  const clearUserDetails = useCallback(() => {
    setUserDetails(null);
  }, []);

  /**
   * Reset admin state
   * Used when logging out or switching contexts
   */
  const resetAdminState = useCallback(() => {
    setStats(null);
    setUsers([]);
    setUserDetails(null);
    setError(null);
    setUsersPagination({
      currentPage: 1,
      totalPages: 1,
      totalCount: 0,
      pageSize: 10,
      hasNextPage: false,
      hasPrevPage: false
    });
  }, []);

  // Return all the state and functions for use in components
  return {
    // State
    stats,              // Dashboard statistics
    users,              // Array of users
    loading,            // Loading state
    error,              // Error state
    userDetails,        // Selected user details
    reportLoading,      // Report generation loading
    usersPagination,    // Users pagination state
    
    // Functions
    getDashboardStats,      // Get dashboard statistics
    getAllUsers,            // Get all users with pagination
    getUserDetails,         // Get user details by ID
    updateUserStatus,       // Update user active status
    updateProviderStatus,   // Approve/reject providers
    generateUserReport,     // Generate reports
    searchUsers,            // Search users
    bulkApproveProviders,   // Bulk approve providers
    clearUserDetails,       // Clear user details
    resetAdminState,        // Reset admin state
    clearError,             // Clear error function
  };
};

/**
 * HOW TO USE THIS HOOK IN A COMPONENT:
 * 
 * import { useAdmin } from '../hooks/useAdmin';
 * 
 * function AdminDashboard() {
 *   const { 
 *     stats, 
 *     users, 
 *     loading, 
 *     error,
 *     getDashboardStats,
 *     getAllUsers,
 *     updateProviderStatus
 *   } = useAdmin();
 *   
 *   useEffect(() => {
 *     getDashboardStats();
 *     getAllUsers();
 *   }, [getDashboardStats, getAllUsers]);
 *   
 *   const handleApproveProvider = async (userId) => {
 *     const success = await updateProviderStatus(userId, 'approved', 'Approved by admin');
 *     if (success) {
 *       alert('Provider approved successfully!');
 *     }
 *   };
 *   
 *   if (loading) return <div>Loading...</div>;
 *   if (error) return <div className="error">{error}</div>;
 *   
 *   return (
 *     <div>
 *       {stats && (
 *         <div>
 *           <h2>Total Users: {stats.totalUsers}</h2>
 *           <h3>Pending Approvals: {stats.pendingApprovals}</h3>
 *         </div>
 *       )}
 *       
 *       <div>
 *         {users.map(user => (
 *           <div key={user.id}>
 *             <span>{user.name}</span>
 *             {user.verification_status === 'pending' && (
 *               <button onClick={() => handleApproveProvider(user.id)}>
 *                 Approve
 *               </button>
 *             )}
 *           </div>
 *         ))}
 *       </div>
 *     </div>
 *   );
 * }
 * 
 * HOW TO ADD A NEW FUNCTION (e.g., sendNotificationToUser):
 * 
 * 1. Add the function inside useAdmin:
 *    const sendNotificationToUser = useCallback(async (userId, message) => {
 *      try {
 *        clearError();
 *        setLoading(true);
 *        // Call notification API
 *        const response = await adminAPI.sendNotification(userId, message);
 *        if (response.success) {
 *          return true;
 *        } else {
 *          throw new Error(response.message);
 *        }
 *      } catch (err) {
 *        setError(err.message);
 *        return false;
 *      } finally {
 *        setLoading(false);
 *      }
 *    }, [clearError]);
 * 
 * 2. Add it to the return object:
 *    return {
 *      // ... existing returns
 *      sendNotificationToUser,  // Add new function here
 *    };
 * 
 * 3. Use it in components:
 *    const { sendNotificationToUser } = useAdmin();
 *    const handleSendNotification = async (userId) => {
 *      const success = await sendNotificationToUser(userId, 'Welcome message');
 *      if (success) {
 *        alert('Notification sent!');
 *      }
 *    };
 */

export default useAdmin;