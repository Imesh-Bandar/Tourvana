// Error handling utilities
export const handleApiError = (error) => {
  console.error('API Error:', error);
  
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        return data.message || 'Invalid request. Please check your input.';
      case 401:
        return 'Unauthorized. Please sign in again.';
      case 403:
        return 'Access denied. You do not have permission to perform this action.';
      case 404:
        return 'Resource not found.';
      case 409:
        return data.message || 'Conflict. This resource already exists.';
      case 422:
        return data.message || 'Validation error. Please check your input.';
      case 429:
        return 'Too many requests. Please try again later.';
      case 500:
        return 'Internal server error. Please try again later.';
      case 503:
        return 'Service unavailable. Please try again later.';
      default:
        return data.message || 'An unexpected error occurred.';
    }
  } else if (error.request) {
    // Network error
    return 'Network error. Please check your connection and try again.';
  } else {
    // Other error
    return error.message || 'An unexpected error occurred.';
  }
};

export const handleValidationError = (error) => {
  if (error.response && error.response.status === 422) {
    const { data } = error.response;
    if (data.errors) {
      // Handle field-specific validation errors
      const fieldErrors = {};
      Object.keys(data.errors).forEach(field => {
        fieldErrors[field] = data.errors[field][0]; // Take first error message
      });
      return { fieldErrors, message: 'Please fix the validation errors below.' };
    }
    return { message: data.message || 'Validation error. Please check your input.' };
  }
  return { message: 'Validation error occurred.' };
};

export const handleAuthError = (error) => {
  if (error.response && error.response.status === 401) {
    return 'Invalid credentials. Please check your email and password.';
  }
  return handleApiError(error);
};

export const showErrorNotification = (error, showNotification) => {
  const message = handleApiError(error);
  if (showNotification) {
    showNotification(message, 'error');
  }
  return message;
};

export const showSuccessNotification = (message, showNotification) => {
  if (showNotification) {
    showNotification(message, 'success');
  }
};

// Form validation error helpers
export const getFieldError = (errors, fieldName) => {
  return errors[fieldName] || '';
};

export const hasFieldError = (errors, fieldName) => {
  return !!errors[fieldName];
};

export const hasAnyError = (errors) => {
  return Object.keys(errors).length > 0;
};

// Network status helpers
export const isNetworkError = (error) => {
  return !error.response && error.request;
};

export const isServerError = (error) => {
  return error.response && error.response.status >= 500;
};

export const isClientError = (error) => {
  return error.response && error.response.status >= 400 && error.response.status < 500;
};