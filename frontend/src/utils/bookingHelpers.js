/**
 * Booking Utility Functions
 * 
 * This file contains reusable utility functions for booking-related operations
 * to improve code maintainability, readability, and consistency across components.
 */

/**
 * Format date and time for display
 * @param {string} dateString - ISO date string
 * @param {boolean} includeTime - Whether to include time in the format
 * @param {string} locale - Locale for formatting (default: 'en-US')
 * @returns {string} Formatted date string
 */
export const formatDateTime = (dateString, includeTime = true, locale = 'en-US') => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  
  // Check if date is valid
  if (isNaN(date.getTime())) return 'Invalid Date';
  
  const options = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(includeTime && { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    })
  };
  
  return date.toLocaleDateString(locale, options);
};

/**
 * Format date for input fields (YYYY-MM-DD)
 * @param {string|Date} date - Date to format
 * @returns {string} Formatted date string for input
 */
export const formatDateForInput = (date) => {
  if (!date) return '';
  
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(dateObj.getTime())) return '';
  
  return dateObj.toISOString().split('T')[0];
};

/**
 * Get status badge configuration
 * @param {string} status - Booking status
 * @returns {object} Badge configuration with styles and icon
 */
export const getStatusConfig = (status) => {
  const configs = {
    pending: {
      styles: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      icon: 'ClockIcon',
      label: 'Pending Review',
      description: 'Waiting for provider response'
    },
    approved: {
      styles: 'bg-green-100 text-green-800 border-green-200',
      icon: 'CheckCircleIcon',
      label: 'Approved',
      description: 'Booking has been approved'
    },
    rejected: {
      styles: 'bg-red-100 text-red-800 border-red-200',
      icon: 'XCircleIcon',
      label: 'Rejected',
      description: 'Booking has been rejected'
    },
    cancelled: {
      styles: 'bg-gray-100 text-gray-800 border-gray-200',
      icon: 'XCircleIcon',
      label: 'Cancelled',
      description: 'Booking has been cancelled'
    },
    completed: {
      styles: 'bg-blue-100 text-blue-800 border-blue-200',
      icon: 'CheckCircleIcon',
      label: 'Completed',
      description: 'Service has been completed'
    },
    confirmed: {
      styles: 'bg-green-100 text-green-800 border-green-200',
      icon: 'CheckCircleIcon',
      label: 'Confirmed',
      description: 'Booking is confirmed'
    },
    in_progress: {
      styles: 'bg-purple-100 text-purple-800 border-purple-200',
      icon: 'ClockIcon',
      label: 'In Progress',
      description: 'Service is currently in progress'
    }
  };
  
  return configs[status] || configs.pending;
};

/**
 * Get provider type display information
 * @param {string} providerType - Provider type
 * @returns {object} Provider type configuration
 */
export const getProviderTypeConfig = (providerType) => {
  const configs = {
    tour_guide: {
      label: 'Tour Guide',
      icon: 'MapPinIcon',
      color: 'blue',
      description: 'Professional tour guide services'
    },
    food_provider: {
      label: 'Food Provider',
      icon: 'UserIcon',
      color: 'orange',
      description: 'Restaurant and catering services'
    },
    event_manager: {
      label: 'Event Manager',
      icon: 'CalendarDaysIcon',
      color: 'purple',
      description: 'Event planning and management'
    },
    hotel_manager: {
      label: 'Hotel Manager',
      icon: 'BuildingOfficeIcon',
      color: 'green',
      description: 'Hotel and accommodation services'
    }
  };
  
  return configs[providerType] || {
    label: 'Service Provider',
    icon: 'UserIcon',
    color: 'gray',
    description: 'Professional service provider'
  };
};

/**
 * Validate booking form data
 * @param {object} formData - Form data to validate
 * @param {string} providerType - Type of provider
 * @returns {object} Validation result with errors
 */
export const validateBookingForm = (formData, providerType) => {
  const errors = {};
  
  // Basic validation
  if (!formData.booking_date) {
    errors.booking_date = 'Booking date is required';
  } else if (new Date(formData.booking_date) < new Date()) {
    errors.booking_date = 'Booking date cannot be in the past';
  }
  
  if (!formData.number_of_people || formData.number_of_people < 1) {
    errors.number_of_people = 'Number of people must be at least 1';
  }
  
  if (formData.start_time && formData.end_time && formData.start_time >= formData.end_time) {
    errors.end_time = 'End time must be after start time';
  }
  
  // Contact validation
  if (!formData.contact_name?.trim()) {
    errors.contact_name = 'Contact name is required';
  }
  
  if (!formData.contact_email?.trim()) {
    errors.contact_email = 'Contact email is required';
  } else if (!/\S+@\S+\.\S+/.test(formData.contact_email)) {
    errors.contact_email = 'Please enter a valid email address';
  }
  
  if (!formData.contact_phone?.trim()) {
    errors.contact_phone = 'Contact phone is required';
  } else if (!/^\+?[\d\s\-\(\)]{10,}$/.test(formData.contact_phone)) {
    errors.contact_phone = 'Please enter a valid phone number';
  }
  
  // Provider-specific validation
  if (providerType === 'hotel_manager' && formData.service_details) {
    const { check_in_date, check_out_date } = formData.service_details;
    if (check_in_date && check_out_date) {
      const checkIn = new Date(check_in_date);
      const checkOut = new Date(check_out_date);
      
      if (checkIn >= checkOut) {
        errors['service_details.check_out_date'] = 'Check-out date must be after check-in date';
      }
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Get provider-specific field configurations
 * @param {string} providerType - Type of provider
 * @returns {array} Array of field configurations
 */
export const getProviderSpecificFields = (providerType) => {
  const fieldConfigs = {
    tour_guide: [
      {
        key: 'tour_type',
        label: 'Tour Type',
        type: 'select',
        options: ['City Tour', 'Nature Tour', 'Cultural Tour', 'Adventure Tour', 'Custom Tour'],
        required: true,
        description: 'Select the type of tour you prefer'
      },
      {
        key: 'tour_location',
        label: 'Preferred Tour Location',
        type: 'text',
        placeholder: 'Enter preferred locations or attractions',
        description: 'Specify locations or attractions you want to visit'
      },
      {
        key: 'languages_required',
        label: 'Language Preferences',
        type: 'multiselect',
        options: ['English', 'Spanish', 'French', 'German', 'Italian', 'Japanese', 'Chinese'],
        description: 'Select preferred languages for the tour guide'
      }
    ],
    
    food_provider: [
      {
        key: 'meal_type',
        label: 'Meal Type',
        type: 'select',
        options: ['Breakfast', 'Lunch', 'Dinner', 'Brunch', 'Catering', 'Custom'],
        required: true,
        description: 'Select the type of meal service'
      },
      {
        key: 'cuisine_preference',
        label: 'Cuisine Preferences',
        type: 'multiselect',
        options: ['Italian', 'Chinese', 'Indian', 'Mexican', 'Thai', 'Japanese', 'Mediterranean', 'Local'],
        description: 'Select your preferred cuisine types'
      },
      {
        key: 'dietary_restrictions',
        label: 'Dietary Restrictions',
        type: 'multiselect',
        options: ['Vegetarian', 'Vegan', 'Gluten-Free', 'Halal', 'Kosher', 'Dairy-Free', 'Nut-Free'],
        description: 'Select any dietary restrictions or preferences'
      },
      {
        key: 'delivery_address',
        label: 'Delivery Address',
        type: 'textarea',
        placeholder: 'Enter full delivery address if delivery is required',
        description: 'Provide delivery address if food delivery is needed'
      }
    ],
    
    event_manager: [
      {
        key: 'event_type',
        label: 'Event Type',
        type: 'select',
        options: ['Wedding', 'Birthday Party', 'Corporate Event', 'Conference', 'Workshop', 'Concert', 'Festival', 'Other'],
        required: true,
        description: 'Select the type of event you are planning'
      },
      {
        key: 'event_venue',
        label: 'Preferred Venue',
        type: 'text',
        placeholder: 'Enter preferred venue or location',
        description: 'Specify your preferred venue or location type'
      },
      {
        key: 'event_theme',
        label: 'Event Theme',
        type: 'text',
        placeholder: 'Describe your event theme or style',
        description: 'Describe the theme, style, or atmosphere you want'
      },
      {
        key: 'expected_guests',
        label: 'Expected Number of Guests',
        type: 'number',
        min: 1,
        max: 10000,
        description: 'Estimated number of guests attending the event'
      }
    ],
    
    hotel_manager: [
      {
        key: 'room_type',
        label: 'Room Type Preference',
        type: 'select',
        options: ['Single', 'Double', 'Twin', 'Suite', 'Family Room', 'Deluxe', 'Standard'],
        required: true,
        description: 'Select your preferred room type'
      },
      {
        key: 'check_in_date',
        label: 'Check-in Date',
        type: 'date',
        required: true,
        description: 'Select your check-in date'
      },
      {
        key: 'check_out_date',
        label: 'Check-out Date',
        type: 'date',
        required: true,
        description: 'Select your check-out date'
      },
      {
        key: 'number_of_rooms',
        label: 'Number of Rooms',
        type: 'number',
        min: 1,
        max: 50,
        required: true,
        description: 'Number of rooms needed'
      },
      {
        key: 'room_preferences',
        label: 'Room Preferences',
        type: 'multiselect',
        options: ['Sea View', 'Mountain View', 'Balcony', 'Non-Smoking', 'Ground Floor', 'High Floor', 'Quiet Area'],
        description: 'Select any specific room preferences'
      }
    ]
  };
  
  return fieldConfigs[providerType] || [];
};

/**
 * Calculate booking duration in days
 * @param {string} startDate - Start date
 * @param {string} endDate - End date
 * @returns {number} Duration in days
 */
export const calculateBookingDuration = (startDate, endDate) => {
  if (!startDate || !endDate) return 0;
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
  
  const diffTime = Math.abs(end - start);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  return diffDays;
};

/**
 * Generate booking reference number
 * @param {string} providerType - Type of provider
 * @param {string} bookingId - Booking ID
 * @returns {string} Formatted booking reference
 */
export const generateBookingReference = (providerType, bookingId) => {
  const prefixes = {
    tour_guide: 'TG',
    food_provider: 'FP',
    event_manager: 'EM',
    hotel_manager: 'HM'
  };
  
  const prefix = prefixes[providerType] || 'BK';
  const shortId = bookingId ? bookingId.slice(-8).toUpperCase() : 'XXXXXXXX';
  
  return `${prefix}${shortId}`;
};

/**
 * Check if booking can be cancelled
 * @param {object} booking - Booking object
 * @param {string} userRole - Current user role
 * @returns {boolean} Whether booking can be cancelled
 */
export const canCancelBooking = (booking, userRole) => {
  if (!booking) return false;
  
  // Tourist can cancel pending or approved bookings
  if (userRole === 'tourist') {
    return ['pending', 'approved'].includes(booking.status) && 
           new Date(booking.booking_date) > new Date();
  }
  
  // Provider can cancel approved bookings
  if (['tour_guide', 'food_provider', 'event_manager', 'hotel_manager'].includes(userRole)) {
    return booking.status === 'approved' && 
           new Date(booking.booking_date) > new Date();
  }
  
  return false;
};

/**
 * Check if booking can be modified by provider
 * @param {object} booking - Booking object
 * @returns {boolean} Whether booking can be modified
 */
export const canModifyBooking = (booking) => {
  if (!booking) return false;
  
  return booking.status === 'pending' && 
         new Date(booking.booking_date) > new Date();
};

/**
 * Get booking status priority for sorting
 * @param {string} status - Booking status
 * @returns {number} Priority number (lower = higher priority)
 */
export const getStatusPriority = (status) => {
  const priorities = {
    pending: 1,
    approved: 2,
    confirmed: 2,
    in_progress: 3,
    completed: 4,
    rejected: 5,
    cancelled: 6
  };
  
  return priorities[status] || 7;
};

/**
 * Filter bookings based on search criteria
 * @param {array} bookings - Array of bookings
 * @param {object} filters - Filter criteria
 * @returns {array} Filtered bookings
 */
export const filterBookings = (bookings, filters) => {
  if (!bookings || !Array.isArray(bookings)) return [];
  
  let filtered = [...bookings];
  
  // Status filter
  if (filters.status && filters.status !== 'all') {
    filtered = filtered.filter(booking => booking.status === filters.status);
  }
  
  // Search term filter
  if (filters.searchTerm) {
    const searchLower = filters.searchTerm.toLowerCase();
    filtered = filtered.filter(booking => 
      booking.tourist_id?.name?.toLowerCase().includes(searchLower) ||
      booking.contact_name?.toLowerCase().includes(searchLower) ||
      booking.contact_email?.toLowerCase().includes(searchLower) ||
      booking.contact_phone?.includes(searchLower) ||
      booking.location?.toLowerCase().includes(searchLower) ||
      booking.booking_reference?.toLowerCase().includes(searchLower) ||
      booking.provider_id?.name?.toLowerCase().includes(searchLower)
    );
  }
  
  // Date range filter
  if (filters.dateRange && filters.dateRange !== 'all') {
    const now = new Date();
    const startDate = new Date();
    
    switch (filters.dateRange) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        filtered = filtered.filter(b => {
          const bookingDate = new Date(b.booking_date);
          return bookingDate >= startDate && bookingDate < new Date(startDate.getTime() + 24 * 60 * 60 * 1000);
        });
        break;
      case 'week':
        startDate.setDate(now.getDate() - 7);
        filtered = filtered.filter(b => new Date(b.booking_date) >= startDate);
        break;
      case 'month':
        startDate.setMonth(now.getMonth() - 1);
        filtered = filtered.filter(b => new Date(b.booking_date) >= startDate);
        break;
      case 'upcoming':
        filtered = filtered.filter(b => new Date(b.booking_date) >= now);
        break;
    }
  }
  
  // Provider type filter
  if (filters.providerType && filters.providerType !== 'all') {
    filtered = filtered.filter(booking => booking.provider_type === filters.providerType);
  }
  
  return filtered;
};

/**
 * Sort bookings based on criteria
 * @param {array} bookings - Array of bookings
 * @param {string} sortBy - Sort field
 * @param {string} sortOrder - Sort order ('asc' or 'desc')
 * @returns {array} Sorted bookings
 */
export const sortBookings = (bookings, sortBy, sortOrder = 'desc') => {
  if (!bookings || !Array.isArray(bookings)) return [];
  
  return [...bookings].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];
    
    // Handle nested properties
    if (sortBy === 'tourist_name') {
      aValue = a.tourist_id?.name || a.contact_name;
      bValue = b.tourist_id?.name || b.contact_name;
    } else if (sortBy === 'provider_name') {
      aValue = a.provider_id?.name;
      bValue = b.provider_id?.name;
    }
    
    // Handle dates
    if (sortBy === 'booking_date' || sortBy === 'createdAt' || sortBy === 'updatedAt') {
      aValue = new Date(aValue);
      bValue = new Date(bValue);
    }
    
    // Handle numbers
    if (sortBy === 'final_price' || sortBy === 'estimated_price' || sortBy === 'number_of_people') {
      aValue = parseFloat(aValue) || 0;
      bValue = parseFloat(bValue) || 0;
    }
    
    // Handle status priority
    if (sortBy === 'status_priority') {
      aValue = getStatusPriority(a.status);
      bValue = getStatusPriority(b.status);
    }
    
    // Compare values
    if (aValue === bValue) return 0;
    
    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });
};

/**
 * Export booking data to CSV format
 * @param {array} bookings - Array of bookings
 * @param {string} userRole - Current user role
 * @returns {string} CSV formatted string
 */
export const exportBookingsToCSV = (bookings, userRole) => {
  if (!bookings || !Array.isArray(bookings) || bookings.length === 0) {
    return '';
  }
  
  // Define CSV headers based on user role
  const headers = userRole === 'tourist' 
    ? ['Booking Reference', 'Provider', 'Service Type', 'Booking Date', 'Status', 'Final Price', 'Created Date']
    : ['Booking Reference', 'Customer', 'Booking Date', 'People', 'Status', 'Final Price', 'Contact Phone', 'Created Date'];
  
  // Convert bookings to CSV rows
  const rows = bookings.map(booking => {
    if (userRole === 'tourist') {
      return [
        booking.booking_reference || '',
        booking.provider_id?.name || '',
        getProviderTypeConfig(booking.provider_type).label,
        formatDateTime(booking.booking_date, false),
        booking.status,
        booking.final_price ? `$${booking.final_price.toFixed(2)}` : '',
        formatDateTime(booking.createdAt, false)
      ];
    } else {
      return [
        booking.booking_reference || '',
        booking.tourist_id?.name || booking.contact_name || '',
        formatDateTime(booking.booking_date, false),
        booking.number_of_people,
        booking.status,
        booking.final_price ? `$${booking.final_price.toFixed(2)}` : '',
        booking.contact_phone || '',
        formatDateTime(booking.createdAt, false)
      ];
    }
  });
  
  // Combine headers and rows
  const csvContent = [headers, ...rows]
    .map(row => row.map(field => `"${field}"`).join(','))
    .join('\n');
  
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
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};