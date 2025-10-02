/**
 * Notification Utilities
 * Centralized notification system for success, error, and info messages
 */

import { toast } from 'react-hot-toast';

/**
 * Show success notification
 * @param {string} message - Success message
 * @param {Object} options - Toast options
 */
export const showSuccess = (message, options = {}) => {
  toast.success(message, {
    duration: 4000,
    position: 'top-right',
    ...options
  });
};

/**
 * Show error notification
 * @param {string|Error} error - Error message or Error object
 * @param {Object} options - Toast options
 */
export const showError = (error, options = {}) => {
  const message = typeof error === 'string' ? error : error.message || 'An error occurred';
  toast.error(message, {
    duration: 6000,
    position: 'top-right',
    ...options
  });
};

/**
 * Show info notification
 * @param {string} message - Info message
 * @param {Object} options - Toast options
 */
export const showInfo = (message, options = {}) => {
  toast(message, {
    duration: 4000,
    position: 'top-right',
    icon: 'ℹ️',
    ...options
  });
};

/**
 * Show warning notification
 * @param {string} message - Warning message
 * @param {Object} options - Toast options
 */
export const showWarning = (message, options = {}) => {
  toast(message, {
    duration: 5000,
    position: 'top-right',
    icon: '⚠️',
    style: {
      background: '#FEF3C7',
      color: '#92400E',
      border: '1px solid #F59E0B'
    },
    ...options
  });
};

/**
 * Show loading notification
 * @param {string} message - Loading message
 * @returns {string} Toast ID for dismissing
 */
export const showLoading = (message = 'Loading...') => {
  return toast.loading(message, {
    position: 'top-right'
  });
};

/**
 * Dismiss a specific toast
 * @param {string} toastId - Toast ID to dismiss
 */
export const dismissToast = (toastId) => {
  toast.dismiss(toastId);
};

/**
 * Dismiss all toasts
 */
export const dismissAllToasts = () => {
  toast.dismiss();
};

/**
 * Show API error with proper formatting
 * @param {Error|Object} error - API error
 * @param {string} defaultMessage - Default message if error parsing fails
 */
export const showApiError = (error, defaultMessage = 'An error occurred') => {
  let message = defaultMessage;
  
  if (error?.response?.data?.message) {
    message = error.response.data.message;
  } else if (error?.message) {
    message = error.message;
  } else if (typeof error === 'string') {
    message = error;
  }
  
  // Handle specific HTTP status codes
  if (error?.response?.status) {
    switch (error.response.status) {
      case 401:
        message = 'Please log in to continue';
        break;
      case 403:
        message = 'You do not have permission to perform this action';
        break;
      case 404:
        message = 'The requested resource was not found';
        break;
      case 422:
        message = error.response.data?.message || 'Please check your input and try again';
        break;
      case 500:
        message = 'Server error. Please try again later';
        break;
    }
  }
  
  showError(message);
};

/**
 * Show booking success message with details
 * @param {string} bookingType - Type of booking (food, hotel, event, tour)
 * @param {Object} bookingData - Booking data
 */
export const showBookingSuccess = (bookingType, bookingData = {}) => {
  const messages = {
    food: 'Food order created successfully!',
    hotel: 'Hotel booking created successfully!',
    event: 'Event booking created successfully!',
    tour: 'Tour booking created successfully!',
    general: 'Booking created successfully!'
  };
  
  const message = messages[bookingType] || messages.general;
  
  showSuccess(message, {
    duration: 5000
  });
  
  // Show additional info if booking ID is available
  if (bookingData.booking_id || bookingData.order_number) {
    const id = bookingData.booking_id || bookingData.order_number;
    showInfo(`Booking ID: ${id}`, {
      duration: 8000
    });
  }
};

/**
 * Show booking status update message
 * @param {string} status - New booking status
 * @param {string} bookingType - Type of booking
 */
export const showBookingStatusUpdate = (status, bookingType = 'booking') => {
  const messages = {
    confirmed: `Your ${bookingType} has been confirmed!`,
    rejected: `Your ${bookingType} has been rejected`,
    cancelled: `Your ${bookingType} has been cancelled`,
    completed: `Your ${bookingType} has been completed`,
    preparing: `Your food order is being prepared`,
    ready: `Your food order is ready for pickup/delivery`,
    delivered: `Your food order has been delivered`,
    'in-progress': `Your ${bookingType} is in progress`
  };
  
  const message = messages[status] || `${bookingType} status updated to ${status}`;
  
  if (status === 'confirmed' || status === 'completed' || status === 'delivered') {
    showSuccess(message);
  } else if (status === 'rejected' || status === 'cancelled') {
    showWarning(message);
  } else {
    showInfo(message);
  }
};

/**
 * Show form validation errors
 * @param {Object} errors - Validation errors object
 */
export const showValidationErrors = (errors) => {
  if (typeof errors === 'object' && errors !== null) {
    Object.values(errors).forEach(error => {
      if (typeof error === 'string') {
        showError(error);
      } else if (Array.isArray(error)) {
        error.forEach(err => showError(err));
      }
    });
  } else if (typeof errors === 'string') {
    showError(errors);
  }
};

/**
 * Show network error message
 */
export const showNetworkError = () => {
  showError('Network error. Please check your connection and try again.', {
    duration: 8000
  });
};

/**
 * Show authentication required message
 */
export const showAuthRequired = () => {
  showWarning('Please log in to continue', {
    duration: 6000
  });
};

/**
 * Show profile update success
 */
export const showProfileUpdateSuccess = () => {
  showSuccess('Profile updated successfully!');
};

/**
 * Show file upload success
 * @param {string} fileName - Name of uploaded file
 */
export const showFileUploadSuccess = (fileName) => {
  showSuccess(`${fileName} uploaded successfully!`);
};

/**
 * Show file upload error
 * @param {string} fileName - Name of file that failed to upload
 * @param {string} reason - Reason for failure
 */
export const showFileUploadError = (fileName, reason = 'Upload failed') => {
  showError(`${fileName}: ${reason}`);
};

export default {
  showSuccess,
  showError,
  showInfo,
  showWarning,
  showLoading,
  dismissToast,
  dismissAllToasts,
  showApiError,
  showBookingSuccess,
  showBookingStatusUpdate,
  showValidationErrors,
  showNetworkError,
  showAuthRequired,
  showProfileUpdateSuccess,
  showFileUploadSuccess,
  showFileUploadError
};