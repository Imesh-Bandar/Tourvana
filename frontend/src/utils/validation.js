// Form validation utilities
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  return {
    isValid: password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers && hasSpecialChar,
    errors: {
      minLength: password.length < minLength ? `Password must be at least ${minLength} characters` : null,
      hasUpperCase: !hasUpperCase ? 'Password must contain at least one uppercase letter' : null,
      hasLowerCase: !hasLowerCase ? 'Password must contain at least one lowercase letter' : null,
      hasNumbers: !hasNumbers ? 'Password must contain at least one number' : null,
      hasSpecialChar: !hasSpecialChar ? 'Password must contain at least one special character' : null
    }
  };
};

export const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

export const validateRequired = (value) => {
  return value && value.trim().length > 0;
};

export const validateForm = (formData, role) => {
  const errors = {};

  // Common validations
  if (!validateRequired(formData.fullName)) {
    errors.fullName = 'Full name is required';
  }

  if (!validateRequired(formData.email)) {
    errors.email = 'Email is required';
  } else if (!validateEmail(formData.email)) {
    errors.email = 'Please enter a valid email address';
  }

  if (!validateRequired(formData.password)) {
    errors.password = 'Password is required';
  } else {
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      errors.password = Object.values(passwordValidation.errors).filter(Boolean)[0];
    }
  }

  if (!validateRequired(formData.confirmPassword)) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (formData.password !== formData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }

  // Role-specific validations
  switch (role) {
    case 'tourist':
      if (!validateRequired(formData.phone)) {
        errors.phone = 'Phone number is required';
      } else if (!validatePhone(formData.phone)) {
        errors.phone = 'Please enter a valid phone number';
      }
      if (!validateRequired(formData.nationality)) {
        errors.nationality = 'Nationality is required';
      }
      break;

    case 'food-provider':
      if (!validateRequired(formData.businessName)) {
        errors.businessName = 'Business name is required';
      }
      if (!validateRequired(formData.phone)) {
        errors.phone = 'Phone number is required';
      } else if (!validatePhone(formData.phone)) {
        errors.phone = 'Please enter a valid phone number';
      }
      if (!validateRequired(formData.businessAddress)) {
        errors.businessAddress = 'Business address is required';
      }
      if (!validateRequired(formData.cuisineType)) {
        errors.cuisineType = 'Cuisine type is required';
      }
      if (!validateRequired(formData.licenseNumber)) {
        errors.licenseNumber = 'License number is required';
      }
      break;

    case 'hotel-manager':
      if (!validateRequired(formData.hotelName)) {
        errors.hotelName = 'Hotel name is required';
      }
      if (!validateRequired(formData.phone)) {
        errors.phone = 'Phone number is required';
      } else if (!validatePhone(formData.phone)) {
        errors.phone = 'Please enter a valid phone number';
      }
      if (!validateRequired(formData.hotelAddress)) {
        errors.hotelAddress = 'Hotel address is required';
      }
      if (!validateRequired(formData.hotelCategory)) {
        errors.hotelCategory = 'Hotel category is required';
      }
      if (!validateRequired(formData.numberOfRooms)) {
        errors.numberOfRooms = 'Number of rooms is required';
      }
      if (!validateRequired(formData.licenseNumber)) {
        errors.licenseNumber = 'License number is required';
      }
      break;

    case 'event-provider':
      if (!validateRequired(formData.companyName)) {
        errors.companyName = 'Company name is required';
      }
      if (!validateRequired(formData.phone)) {
        errors.phone = 'Phone number is required';
      } else if (!validatePhone(formData.phone)) {
        errors.phone = 'Please enter a valid phone number';
      }
      if (!validateRequired(formData.businessAddress)) {
        errors.businessAddress = 'Business address is required';
      }
      if (!formData.eventTypes || formData.eventTypes.length === 0) {
        errors.eventTypes = 'Please select at least one event type';
      }
      break;

    case 'tour-guide':
      if (!validateRequired(formData.phone)) {
        errors.phone = 'Phone number is required';
      } else if (!validatePhone(formData.phone)) {
        errors.phone = 'Please enter a valid phone number';
      }
      if (!validateRequired(formData.idNumber)) {
        errors.idNumber = 'ID number is required';
      }
      if (!validateRequired(formData.address)) {
        errors.address = 'Address is required';
      }
      if (!formData.languages || formData.languages.length === 0) {
        errors.languages = 'Please select at least one language';
      }
      break;

    default:
      break;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};