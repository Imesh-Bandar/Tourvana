/**
 * Booking Helper Functions
 * Common utilities for handling bookings across different roles
 */

import { bookingAPI } from '../services/api.js';

/**
 * Get the appropriate booking data based on user role
 * @param {string} userRole - User's primary role
 * @param {Object} filters - Additional filters
 * @returns {Promise<Object>} Booking data with statistics
 */
export const getUserBookings = async (userRole, filters = {}) => {
  try {
    const [bookingsResponse, statsResponse] = await Promise.all([
      bookingAPI.getRoleSpecificBookings(filters),
      bookingAPI.getDashboardStats()
    ]);

    return {
      bookings: bookingsResponse.data || [],
      pagination: bookingsResponse.pagination || {},
      stats: statsResponse.data || {},
      success: true
    };
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    return {
      bookings: [],
      pagination: {},
      stats: {},
      success: false,
      error: error.message
    };
  }
};

/**
 * Get role-specific action buttons for booking cards
 * @param {Object} booking - Booking object
 * @param {string} userRole - User's primary role
 * @returns {Array} Array of action objects
 */
export const getBookingActions = (booking, userRole) => {
  const actions = [];

  if (userRole === 'tourist') {
    // Tourist actions
    if (booking.status === 'pending') {
      actions.push({
        type: 'cancel',
        label: 'Cancel',
        variant: 'danger',
        icon: 'XMarkIcon'
      });
    }

    if (booking.status === 'completed') {
      actions.push({
        type: 'review',
        label: 'Add Review',
        variant: 'primary',
        icon: 'StarIcon'
      });
    }

    actions.push({
      type: 'view',
      label: 'View Details',
      variant: 'outline',
      icon: 'EyeIcon'
    });

  } else {
    // Provider actions
    if (booking.status === 'pending') {
      actions.push(
        {
          type: 'approve',
          label: 'Approve',
          variant: 'success',
          icon: 'CheckCircleIcon'
        },
        {
          type: 'reject',
          label: 'Reject',
          variant: 'danger',
          icon: 'XCircleIcon'
        }
      );
    }

    if (booking.status === 'approved') {
      actions.push({
        type: 'complete',
        label: 'Mark Complete',
        variant: 'primary',
        icon: 'CheckIcon'
      });
    }

    actions.push({
      type: 'view',
      label: 'View Details',
      variant: 'outline',
      icon: 'EyeIcon'
    });
  }

  return actions;
};

/**
 * Handle booking action based on type
 * @param {string} actionType - Type of action (approve, reject, cancel, etc.)
 * @param {Object} booking - Booking object
 * @param {Object} data - Additional data for the action
 * @returns {Promise<Object>} Result of the action
 */
export const handleBookingAction = async (actionType, booking, data = {}) => {
  try {
    let response;

    switch (actionType) {
      case 'approve':
        response = await bookingAPI.approveBooking(booking._id, {
          provider_response: data.message || 'Your booking has been approved!',
          final_price: data.final_price || booking.estimated_price
        });
        break;

      case 'reject':
        response = await bookingAPI.rejectBooking(booking._id, {
          provider_response: data.message || 'Your booking has been rejected.'
        });
        break;

      case 'cancel':
        response = await bookingAPI.cancelBooking(booking._id, data);
        break;

      case 'complete':
        response = await bookingAPI.updateBookingStatus(booking._id, {
          status: 'completed',
          provider_response: data.message || 'Service completed successfully!'
        });
        break;

      default:
        throw new Error(`Unknown action type: ${actionType}`);
    }

    return {
      success: true,
      data: response.data,
      message: response.message || 'Action completed successfully'
    };
  } catch (error) {
    console.error(`Error handling booking action ${actionType}:`, error);
    return {
      success: false,
      error: error.message || 'Failed to perform action'
    };
  }
};

/**
 * Format booking data for display
 * @param {Object} booking - Raw booking object
 * @param {string} userRole - User's primary role
 * @returns {Object} Formatted booking object
 */
export const formatBookingForDisplay = (booking, userRole) => {
  const formatData = {
    ...booking,
    booking_reference: `BK${booking._id.slice(-8).toUpperCase()}`,
    formatted_date: formatBookingDate(booking.booking_date),
    formatted_time: formatBookingTime(booking.start_time),
    status_badge: getStatusBadgeStyle(booking.status),
    actions: getBookingActions(booking, userRole)
  };

  // Add role-specific display data
  if (userRole === 'tourist') {
    formatData.provider_info = {
      name: booking.provider_id?.name || 'Unknown Provider',
      type: booking.provider_type,
      image: booking.provider_id?.profile_picture,
      business_name: booking.provider_id?.business_name
    };
  } else {
    formatData.customer_info = {
      name: booking.tourist_id?.name || 'Unknown Customer',
      email: booking.tourist_id?.email,
      phone: booking.contact_phone,
      image: booking.tourist_id?.profile_picture
    };
  }

  return formatData;
};

/**
 * Format date to readable string
 * @param {string|Date} dateString - The date to format
 * @param {object} options - Formatting options
 * @returns {string} Formatted date string
 */
export const formatBookingDate = (dateString, options = {}) => {
  if (!dateString) return 'N/A';

  const defaultOptions = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    ...options
  };

  try {
    return new Date(dateString).toLocaleDateString('en-US', defaultOptions);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid Date';
  }
};

/**
 * Format time to readable string
 * @param {string} timeString - The time to format (HH:mm format)
 * @returns {string} Formatted time string
 */
export const formatBookingTime = (timeString) => {
  if (!timeString) return 'N/A';

  try {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } catch (error) {
    console.error('Error formatting time:', error);
    return timeString;
  }
};

/**
 * Get status badge styling
 * @param {string} status - Booking status
 * @returns {Object} Badge styling object
 */
export const getStatusBadgeStyle = (status) => {
  const styles = {
    pending: {
      color: 'bg-yellow-100 text-yellow-800',
      icon: 'ClockIcon',
      label: 'Pending'
    },
    approved: {
      color: 'bg-green-100 text-green-800',
      icon: 'CheckCircleIcon',
      label: 'Approved'
    },
    rejected: {
      color: 'bg-red-100 text-red-800',
      icon: 'XCircleIcon',
      label: 'Rejected'
    },
    cancelled: {
      color: 'bg-gray-100 text-gray-800',
      icon: 'XMarkIcon',
      label: 'Cancelled'
    },
    completed: {
      color: 'bg-blue-100 text-blue-800',
      icon: 'CheckIcon',
      label: 'Completed'
    }
  };

  return styles[status] || styles.pending;
};

/**
 * Filter bookings based on criteria
 * @param {Array} bookings - Array of bookings
 * @param {Object} filters - Filter criteria
 * @returns {Array} Filtered bookings
 */
export const filterBookings = (bookings, filters) => {
  return bookings.filter(booking => {
    // Status filter
    if (filters.status && filters.status !== 'all' && booking.status !== filters.status) {
      return false;
    }

    // Provider type filter
    if (filters.provider_type && filters.provider_type !== 'all' && booking.provider_type !== filters.provider_type) {
      return false;
    }

    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const searchFields = [
        booking.provider_id?.name,
        booking.tourist_id?.name,
        booking.contact_name,
        booking.location,
        booking.special_requests
      ].filter(Boolean);

      const matches = searchFields.some(field =>
        field.toLowerCase().includes(searchLower)
      );

      if (!matches) return false;
    }

    // Date filter
    if (filters.date_from || filters.date_to) {
      const bookingDate = new Date(booking.booking_date);

      if (filters.date_from && bookingDate < new Date(filters.date_from)) {
        return false;
      }

      if (filters.date_to && bookingDate > new Date(filters.date_to)) {
        return false;
      }
    }

    return true;
  });
};

/**
 * Group bookings by provider type
 * @param {Array} bookings - Array of bookings
 * @returns {Object} Bookings grouped by provider type
 */
export const groupBookingsByType = (bookings) => {
  return bookings.reduce((groups, booking) => {
    const type = booking.provider_type;
    if (!groups[type]) {
      groups[type] = [];
    }
    groups[type].push(booking);
    return groups;
  }, {});
};

/**
 * Get booking statistics summary
 * @param {Array} bookings - Array of bookings
 * @returns {Object} Statistics summary
 */
export const getBookingsSummary = (bookings) => {
  const summary = {
    total: bookings.length,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    completed: 0,
    revenue: 0
  };

  bookings.forEach(booking => {
    summary[booking.status] = (summary[booking.status] || 0) + 1;
    summary.revenue += booking.final_price || booking.estimated_price || 0;
  });

  return summary;
};

/**
 * Calculate duration between start and end time
 * @param {string} startTime - Start time (HH:mm format)
 * @param {string} endTime - End time (HH:mm format)
 * @returns {string} Duration in hours and minutes
 */
export const calculateDuration = (startTime, endTime) => {
  if (!startTime || !endTime) return 'N/A';

  try {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    const diffMs = end - start;

    if (diffMs < 0) return 'Invalid duration';

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    if (hours > 0 && minutes > 0) {
      return `${hours}h ${minutes}m`;
    } else if (hours > 0) {
      return `${hours} hour${hours !== 1 ? 's' : ''}`;
    } else if (minutes > 0) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    return 'Less than 1 minute';
  } catch (error) {
    console.error('Error calculating duration:', error);
    return 'N/A';
  }
};

/**
 * Get status badge configuration
 * @param {string} status - Booking status
 * @returns {object} Status configuration with color, label, and icon
 */
export const getBookingStatusConfig = (status) => {
  const statusMap = {
    pending: {
      label: 'Pending',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      badgeClass: 'bg-yellow-500',
      icon: '⏳',
      description: 'Waiting for provider response'
    },
    approved: {
      label: 'Approved',
      color: 'bg-green-100 text-green-800 border-green-200',
      badgeClass: 'bg-green-500',
      icon: '✓',
      description: 'Booking confirmed by provider'
    },
    rejected: {
      label: 'Rejected',
      color: 'bg-red-100 text-red-800 border-red-200',
      badgeClass: 'bg-red-500',
      icon: '✗',
      description: 'Booking declined by provider'
    },
    cancelled: {
      label: 'Cancelled',
      color: 'bg-gray-100 text-gray-800 border-gray-200',
      badgeClass: 'bg-gray-500',
      icon: '⊘',
      description: 'Booking cancelled'
    },
    completed: {
      label: 'Completed',
      color: 'bg-blue-100 text-blue-800 border-blue-200',
      badgeClass: 'bg-blue-500',
      icon: '★',
      description: 'Service completed'
    },
    confirmed: {
      label: 'Confirmed',
      color: 'bg-green-100 text-green-800 border-green-200',
      badgeClass: 'bg-green-500',
      icon: '✓',
      description: 'Booking confirmed'
    }
  };

  return statusMap[status] || {
    label: status || 'Unknown',
    color: 'bg-gray-100 text-gray-800 border-gray-200',
    badgeClass: 'bg-gray-500',
    icon: '?',
    description: 'Unknown status'
  };
};

/**
 * Get provider type configuration
 * @param {string} providerType - Provider type
 * @returns {object} Provider type configuration
 */
export const getProviderTypeConfig = (providerType) => {
  const typeMap = {
    tour_guide: {
      label: 'Tour Guide',
      icon: '🗺️',
      color: 'green',
      bgColor: 'bg-green-100',
      textColor: 'text-green-700',
      borderColor: 'border-green-200'
    },
    food_provider: {
      label: 'Food Provider',
      icon: '🍔',
      color: 'orange',
      bgColor: 'bg-orange-100',
      textColor: 'text-orange-700',
      borderColor: 'border-orange-200'
    },
    event_manager: {
      label: 'Event Manager',
      icon: '🎉',
      color: 'purple',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-700',
      borderColor: 'border-purple-200'
    },
    hotel_manager: {
      label: 'Hotel Manager',
      icon: '🏨',
      color: 'blue',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-700',
      borderColor: 'border-blue-200'
    }
  };

  return typeMap[providerType] || {
    label: providerType || 'Provider',
    icon: '📦',
    color: 'gray',
    bgColor: 'bg-gray-100',
    textColor: 'text-gray-700',
    borderColor: 'border-gray-200'
  };
};

/**
 * Validate booking form data
 * @param {object} formData - Form data to validate
 * @returns {object} Validation errors
 */
export const validateBookingForm = (formData) => {
  const errors = {};

  // Required fields
  if (!formData.provider_id) {
    errors.provider_id = 'Provider is required';
  }

  if (!formData.booking_date) {
    errors.booking_date = 'Booking date is required';
  } else {
    // Check if date is in the future
    const selectedDate = new Date(formData.booking_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      errors.booking_date = 'Booking date must be in the future';
    }
  }

  if (!formData.number_of_people || formData.number_of_people < 1) {
    errors.number_of_people = 'Number of people must be at least 1';
  }

  if (!formData.contact_name || formData.contact_name.trim().length === 0) {
    errors.contact_name = 'Contact name is required';
  }

  if (!formData.contact_email || formData.contact_email.trim().length === 0) {
    errors.contact_email = 'Contact email is required';
  } else {
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contact_email)) {
      errors.contact_email = 'Invalid email format';
    }
  }

  if (!formData.contact_phone || formData.contact_phone.trim().length === 0) {
    errors.contact_phone = 'Contact phone is required';
  }

  // Time validation
  if (formData.start_time && formData.end_time) {
    const start = new Date(`2000-01-01T${formData.start_time}`);
    const end = new Date(`2000-01-01T${formData.end_time}`);
    if (end <= start) {
      errors.end_time = 'End time must be after start time';
    }
  }

  return errors;
};

/**
 * Format price with currency
 * @param {number} price - Price value
 * @param {string} currency - Currency symbol
 * @returns {string} Formatted price string
 */
export const formatPrice = (price, currency = '$') => {
  if (price === null || price === undefined) return 'N/A';

  try {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    if (isNaN(numPrice)) return 'N/A';
    return `${currency}${numPrice.toFixed(2)}`;
  } catch (error) {
    console.error('Error formatting price:', error);
    return 'N/A';
  }
};

/**
 * Check if booking can be cancelled
 * @param {object} booking - Booking object
 * @returns {boolean} Whether booking can be cancelled
 */
export const canCancelBooking = (booking) => {
  if (!booking) return false;

  // Can cancel if status is pending or approved
  if (!['pending', 'approved'].includes(booking.status)) {
    return false;
  }

  // Check if booking date is in the future
  const bookingDate = new Date(booking.booking_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return bookingDate > today;
};

/**
 * Check if booking can be modified by provider
 * @param {object} booking - Booking object
 * @returns {boolean} Whether booking can be modified
 */
export const canModifyBooking = (booking) => {
  if (!booking) return false;
  return booking.status === 'pending';
};

/**
 * Generate booking reference number
 * @param {string} bookingId - Booking ID
 * @returns {string} Formatted reference number
 */
export const generateBookingReference = (bookingId) => {
  if (!bookingId) return 'N/A';
  return `BK${bookingId.slice(-8).toUpperCase()}`;
};

/**
 * Get minimum booking date (today)
 * @returns {string} Date string in YYYY-MM-DD format
 */
export const getMinBookingDate = () => {
  const today = new Date();
  return today.toISOString().split('T')[0];
};

/**
 * Calculate days until booking
 * @param {string|Date} bookingDate - Booking date
 * @returns {number} Days until booking
 */
export const daysUntilBooking = (bookingDate) => {
  if (!bookingDate) return -1;

  try {
    const booking = new Date(bookingDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    booking.setHours(0, 0, 0, 0);

    const diffTime = booking - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  } catch (error) {
    console.error('Error calculating days until booking:', error);
    return -1;
  }
};

/**
 * Get urgency level based on days until booking
 * @param {number} days - Days until booking
 * @returns {object} Urgency configuration
 */
export const getBookingUrgency = (days) => {
  if (days < 0) {
    return { level: 'past', label: 'Past Due', color: 'text-gray-500' };
  } else if (days === 0) {
    return { level: 'today', label: 'Today', color: 'text-red-600' };
  } else if (days === 1) {
    return { level: 'tomorrow', label: 'Tomorrow', color: 'text-orange-600' };
  } else if (days <= 7) {
    return { level: 'soon', label: `In ${days} days`, color: 'text-yellow-600' };
  } else {
    return { level: 'future', label: `In ${days} days`, color: 'text-gray-600' };
  }
};

/**
 * Filter bookings by search query
 * @param {Array} bookings - Array of bookings
 * @param {string} query - Search query
 * @returns {Array} Filtered bookings
 */
export const filterBookingsBySearch = (bookings, query) => {
  if (!query || query.trim().length === 0) return bookings;

  const lowerQuery = query.toLowerCase();

  return bookings.filter(booking => {
    return (
      booking.contact_name?.toLowerCase().includes(lowerQuery) ||
      booking.contact_email?.toLowerCase().includes(lowerQuery) ||
      booking.location?.toLowerCase().includes(lowerQuery) ||
      booking._id?.toLowerCase().includes(lowerQuery) ||
      generateBookingReference(booking._id).toLowerCase().includes(lowerQuery)
    );
  });
};

/**
 * Sort bookings by different criteria
 * @param {Array} bookings - Array of bookings
 * @param {string} sortBy - Sort criteria
 * @returns {Array} Sorted bookings
 */
export const sortBookings = (bookings, sortBy) => {
  const sorted = [...bookings];

  switch (sortBy) {
    case 'date_asc':
      return sorted.sort((a, b) => new Date(a.booking_date) - new Date(b.booking_date));
    case 'date_desc':
      return sorted.sort((a, b) => new Date(b.booking_date) - new Date(a.booking_date));
    case 'price_asc':
      return sorted.sort((a, b) => (a.final_price || a.estimated_price || 0) - (b.final_price || b.estimated_price || 0));
    case 'price_desc':
      return sorted.sort((a, b) => (b.final_price || b.estimated_price || 0) - (a.final_price || a.estimated_price || 0));
    case 'status':
      return sorted.sort((a, b) => a.status.localeCompare(b.status));
    case 'created':
      return sorted.sort((a, b) => new Date(b.createdAt || b.created_at) - new Date(a.createdAt || a.created_at));
    default:
      return sorted;
  }
};

/**
 * Group bookings by status
 * @param {Array} bookings - Array of bookings
 * @returns {object} Bookings grouped by status
 */
export const groupBookingsByStatus = (bookings) => {
  return bookings.reduce((groups, booking) => {
    const status = booking.status || 'unknown';
    if (!groups[status]) {
      groups[status] = [];
    }
    groups[status].push(booking);
    return groups;
  }, {});
};

/**
 * Calculate booking statistics
 * @param {Array} bookings - Array of bookings
 * @returns {object} Booking statistics
 */
export const calculateBookingStats = (bookings) => {
  const stats = {
    total: bookings.length,
    pending: 0,
    approved: 0,
    rejected: 0,
    cancelled: 0,
    completed: 0,
    totalRevenue: 0,
    averagePrice: 0
  };

  bookings.forEach(booking => {
    // Count by status
    if (stats.hasOwnProperty(booking.status)) {
      stats[booking.status]++;
    }

    // Calculate revenue
    const price = booking.final_price || booking.estimated_price || 0;
    if (booking.status === 'completed' || booking.status === 'approved') {
      stats.totalRevenue += price;
    }
  });

  // Calculate average price
  if (stats.total > 0) {
    const totalPrice = bookings.reduce((sum, b) => sum + (b.final_price || b.estimated_price || 0), 0);
    stats.averagePrice = totalPrice / stats.total;
  }

  return stats;
};

/**
 * Export booking data to CSV format
 * @param {Array} bookings - Array of bookings
 * @returns {string} CSV string
 */
export const exportBookingsToCSV = (bookings) => {
  const headers = [
    'Booking ID',
    'Customer Name',
    'Email',
    'Phone',
    'Date',
    'Time',
    'Guests',
    'Location',
    'Status',
    'Price',
    'Created At'
  ];

  const rows = bookings.map(booking => [
    generateBookingReference(booking._id),
    booking.contact_name,
    booking.contact_email,
    booking.contact_phone,
    formatBookingDate(booking.booking_date),
    booking.start_time || 'N/A',
    booking.number_of_people,
    booking.location || 'N/A',
    booking.status,
    formatPrice(booking.final_price || booking.estimated_price),
    formatBookingDate(booking.createdAt || booking.created_at)
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  return csvContent;
};

/**
 * Download CSV file
 * @param {string} csvContent - CSV content
 * @param {string} filename - File name
 */
export const downloadCSV = (csvContent, filename = 'bookings.csv') => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export default {
  formatBookingDate,
  formatBookingTime,
  calculateDuration,
  getBookingStatusConfig,
  getProviderTypeConfig,
  validateBookingForm,
  formatPrice,
  canCancelBooking,
  canModifyBooking,
  generateBookingReference,
  getMinBookingDate,
  daysUntilBooking,
  getBookingUrgency,
  filterBookingsBySearch,
  sortBookings,
  groupBookingsByStatus,
  calculateBookingStats,
  exportBookingsToCSV,
  downloadCSV
};
