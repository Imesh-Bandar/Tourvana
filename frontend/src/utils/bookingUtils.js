/**
 * Utility functions for booking-related operations
 */

/**
 * Validates booking form data
 * @param {Object} bookingData - The booking data to validate
 * @param {string} bookingType - The type of booking (general, food, event, hotel)
 * @returns {Object} - Validation result with isValid and errors
 */
export const validateBookingData = (bookingData, bookingType) => {
  const errors = [];

  // Common validations
  if (!bookingData.contact_name?.trim()) {
    errors.push('Contact name is required');
  }

  if (!bookingData.contact_email?.trim()) {
    errors.push('Contact email is required');
  } else if (!isValidEmail(bookingData.contact_email)) {
    errors.push('Please enter a valid email address');
  }

  if (!bookingData.contact_phone?.trim()) {
    errors.push('Contact phone is required');
  }

  // Type-specific validations
  switch (bookingType) {
    case 'food':
      validateFoodBooking(bookingData, errors);
      break;
    case 'event':
      validateEventBooking(bookingData, errors);
      break;
    case 'hotel':
      validateHotelBooking(bookingData, errors);
      break;
    default:
      validateGeneralBooking(bookingData, errors);
      break;
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Validates food booking specific fields
 */
const validateFoodBooking = (data, errors) => {
  if (!data.items || data.items.length === 0) {
    errors.push('At least one food item is required');
  }

  if (!data.delivery_date) {
    errors.push('Delivery date is required');
  } else {
    const deliveryDate = new Date(data.delivery_date);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    if (deliveryDate < tomorrow) {
      errors.push('Delivery date must be at least tomorrow');
    }
  }

  if (!data.delivery_time) {
    errors.push('Delivery time is required');
  }

  if (!data.delivery_address?.street?.trim()) {
    errors.push('Delivery address is required');
  }

  if (!data.delivery_address?.city?.trim()) {
    errors.push('City is required');
  }

  if (!data.delivery_address?.postal_code?.trim()) {
    errors.push('Postal code is required');
  }
};

/**
 * Validates event booking specific fields
 */
const validateEventBooking = (data, errors) => {
  if (!data.event_id) {
    errors.push('Please select an event');
  }

  if (!data.number_of_tickets || data.number_of_tickets < 1) {
    errors.push('Number of tickets must be at least 1');
  }

  if (data.attendees && data.attendees.length > 0) {
    data.attendees.forEach((attendee, index) => {
      if (!attendee.name?.trim()) {
        errors.push(`Attendee ${index + 1} name is required`);
      }
      if (!attendee.email?.trim()) {
        errors.push(`Attendee ${index + 1} email is required`);
      } else if (!isValidEmail(attendee.email)) {
        errors.push(`Attendee ${index + 1} email is invalid`);
      }
    });
  }
};

/**
 * Validates hotel booking specific fields
 */
const validateHotelBooking = (data, errors) => {
  if (!data.check_in_date) {
    errors.push('Check-in date is required');
  }

  if (!data.check_out_date) {
    errors.push('Check-out date is required');
  }

  if (data.check_in_date && data.check_out_date) {
    const checkIn = new Date(data.check_in_date);
    const checkOut = new Date(data.check_out_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      errors.push('Check-in date cannot be in the past');
    }

    if (checkOut <= checkIn) {
      errors.push('Check-out date must be after check-in date');
    }
  }

  if (!data.rooms || data.rooms.length === 0) {
    errors.push('At least one room must be selected');
  }

  if (!data.number_of_guests || data.number_of_guests < 1) {
    errors.push('Number of guests must be at least 1');
  }
};

/**
 * Validates general booking specific fields
 */
const validateGeneralBooking = (data, errors) => {
  if (!data.service_date) {
    errors.push('Service date is required');
  } else {
    const serviceDate = new Date(data.service_date);
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    if (serviceDate < tomorrow) {
      errors.push('Service date must be at least tomorrow');
    }
  }

  if (!data.service_time) {
    errors.push('Service time is required');
  }

  if (!data.duration || data.duration <= 0) {
    errors.push('Duration must be greater than 0');
  }

  if (!data.group_size || data.group_size < 1) {
    errors.push('Group size must be at least 1');
  }

  if (!data.location?.trim()) {
    errors.push('Location is required');
  }
};

/**
 * Validates email format
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Formats booking data for API submission
 */
export const formatBookingData = (formData, bookingType, provider) => {
  const baseData = {
    contact_name: formData.contact_name?.trim(),
    contact_email: formData.contact_email?.trim(),
    contact_phone: formData.contact_phone?.trim(),
    special_requests: formData.special_requests?.trim() || ''
  };

  switch (bookingType) {
    case 'food':
      return {
        ...baseData,
        food_provider_id: provider._id,
        items: formData.items,
        delivery_address: formData.delivery_address,
        delivery_date: formData.delivery_date,
        delivery_time: formData.delivery_time,
        dietary_restrictions: formData.dietary_restrictions || []
      };

    case 'event':
      return {
        ...baseData,
        event_id: formData.event_id,
        number_of_tickets: parseInt(formData.number_of_tickets),
        attendees: formData.attendees?.filter(a => a.name?.trim()) || [],
        dietary_requirements: formData.dietary_requirements || [],
        accessibility_needs: formData.accessibility_needs || []
      };

    case 'hotel':
      return {
        ...baseData,
        hotel_manager_id: provider._id,
        rooms: formData.rooms,
        check_in_date: formData.check_in_date,
        check_out_date: formData.check_out_date,
        number_of_guests: parseInt(formData.number_of_guests),
        guests: formData.guests?.filter(g => g.name?.trim()) || [],
        room_preferences: formData.room_preferences || [],
        early_checkin_requested: formData.early_checkin_requested || false,
        late_checkout_requested: formData.late_checkout_requested || false
      };

    default:
      // General booking
      return {
        ...baseData,
        provider_id: provider._id,
        provider_type: provider.primary_role,
        service_date: formData.service_date,
        service_time: formData.service_time,
        duration: parseFloat(formData.duration),
        group_size: parseInt(formData.group_size),
        total_cost: parseFloat(formData.total_cost),
        location: formData.location?.trim(),
        additional_info: JSON.stringify(formData.additional_info || {})
      };
  }
};

/**
 * Calculates the total cost for different booking types
 */
export const calculateTotalCost = (formData, bookingType, provider) => {
  switch (bookingType) {
    case 'food':
      const subtotal = formData.items?.reduce((total, item) => {
        return total + (parseFloat(item.price) * item.quantity);
      }, 0) || 0;
      const deliveryFee = 5.00;
      const tax = subtotal * 0.1;
      return subtotal + deliveryFee + tax;

    case 'event':
      const ticketPrice = formData.selectedEvent?.price || 0;
      const numTickets = parseInt(formData.number_of_tickets) || 0;
      return ticketPrice * numTickets;

    case 'hotel':
      const nights = calculateNights(formData.check_in_date, formData.check_out_date);
      const roomCost = formData.selectedRooms?.reduce((total, room) => {
        return total + (room.price_per_night * room.number_of_rooms * nights);
      }, 0) || 0;
      const earlyCheckinFee = formData.early_checkin_requested ? 20 : 0;
      const lateCheckoutFee = formData.late_checkout_requested ? 25 : 0;
      const hotelTax = roomCost * 0.12;
      const serviceCharge = roomCost * 0.05;
      return roomCost + earlyCheckinFee + lateCheckoutFee + hotelTax + serviceCharge;

    default:
      // General booking
      const hourlyRate = provider.roles?.[provider.primary_role]?.hourly_rate || 50;
      const duration = parseFloat(formData.duration) || 2;
      return hourlyRate * duration;
  }
};

/**
 * Calculates number of nights between two dates
 */
const calculateNights = (checkInDate, checkOutDate) => {
  if (!checkInDate || !checkOutDate) return 0;
  const checkIn = new Date(checkInDate);
  const checkOut = new Date(checkOutDate);
  const timeDiff = checkOut.getTime() - checkIn.getTime();
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

/**
 * Formats date for display
 */
export const formatDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleDateString();
};

/**
 * Formats time for display
 */
export const formatTime = (time) => {
  if (!time) return '';
  if (typeof time === 'string' && time.includes(':')) {
    return time;
  }
  return new Date(time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

/**
 * Gets the appropriate status color class
 */
export const getStatusColor = (status) => {
  const statusColors = {
    pending: 'text-yellow-600 bg-yellow-100',
    confirmed: 'text-green-600 bg-green-100',
    preparing: 'text-blue-600 bg-blue-100',
    ready: 'text-purple-600 bg-purple-100',
    delivered: 'text-green-600 bg-green-100',
    checked_in: 'text-blue-600 bg-blue-100',
    checked_out: 'text-green-600 bg-green-100',
    completed: 'text-green-600 bg-green-100',
    cancelled: 'text-red-600 bg-red-100',
    rejected: 'text-red-600 bg-red-100'
  };

  return statusColors[status] || 'text-gray-600 bg-gray-100';
};

/**
 * Returns human-readable label for booking status
 */
export const getStatusLabel = (status) => {
  const statusLabels = {
    pending: 'Pending Review',
    confirmed: 'Confirmed',
    rejected: 'Rejected',
    cancelled: 'Cancelled',
    completed: 'Completed',
    preparing: 'Preparing',
    ready: 'Ready',
    delivered: 'Delivered',
    in_progress: 'In Progress',
    checked_in: 'Checked In',
    checked_out: 'Checked Out'
  };
  return statusLabels[status] || status;
};

/**
 * Determines if a booking can be cancelled
 */
export const canCancelBooking = (booking) => {
  // Check if booking has explicit can_cancel flag
  if (booking.can_cancel !== undefined) {
    return booking.can_cancel;
  }

  // Check if booking has canBeCancelled method result
  if (booking.canBeCancelled !== undefined) {
    return booking.canBeCancelled;
  }

  // Default logic based on status
  const cancellableStatuses = ['pending', 'confirmed'];
  return cancellableStatuses.includes(booking.status);
};

/**
 * Debounce function for performance optimization
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Creates a unique key for booking items
 */
export const createBookingKey = (booking) => {
  return `${booking.type || 'general'}-${booking._id || booking.id}`;
};

export default {
  validateBookingData,
  formatBookingData,
  calculateTotalCost,
  formatDate,
  formatTime,
  getStatusColor,
  getStatusLabel,
  canCancelBooking,
  debounce,
  createBookingKey
};