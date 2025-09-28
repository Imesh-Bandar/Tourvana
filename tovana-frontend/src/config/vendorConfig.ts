export interface VendorField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'number' | 'date' | 'select' | 'textarea' | 'file' | 'checkbox';
  required: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  validation?: {
    pattern?: RegExp;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
  helperText?: string;
  icon?: string;
}

export interface VendorConfig {
  name: string;
  description: string;
  icon: string;
  color: string;
  fields: VendorField[];
}

export const vendorConfigs: Record<string, VendorConfig> = {
  tourist: {
    name: 'Tourist',
    description: 'Explore amazing destinations and create memories',
    icon: '✈️',
    color: '#4CAF50',
    fields: [
      {
        name: 'nationality',
        label: 'Nationality',
        type: 'select',
        required: true,
        options: [
          { value: 'us', label: 'United States' },
          { value: 'uk', label: 'United Kingdom' },
          { value: 'ca', label: 'Canada' },
          { value: 'au', label: 'Australia' },
          { value: 'de', label: 'Germany' },
          { value: 'fr', label: 'France' },
          { value: 'jp', label: 'Japan' },
          { value: 'cn', label: 'China' },
          { value: 'in', label: 'India' },
          { value: 'other', label: 'Other' },
        ],
      },
      {
        name: 'passportNumber',
        label: 'Passport Number',
        type: 'text',
        required: true,
        placeholder: 'Enter your passport number',
        validation: {
          pattern: /^[A-Z0-9]{6,9}$/,
        },
        helperText: 'Enter valid passport number (6-9 characters)',
      },
      {
        name: 'dateOfBirth',
        label: 'Date of Birth',
        type: 'date',
        required: true,
      },
      {
        name: 'phoneNumber',
        label: 'Phone Number',
        type: 'tel',
        required: true,
        placeholder: '+1 (555) 123-4567',
        validation: {
          pattern: /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/,
        },
      },
      {
        name: 'emergencyContact',
        label: 'Emergency Contact',
        type: 'text',
        required: false,
        placeholder: 'Name and phone number',
      },
      {
        name: 'dietaryRestrictions',
        label: 'Dietary Restrictions',
        type: 'textarea',
        required: false,
        placeholder: 'Any dietary restrictions or allergies?',
      },
    ],
  },
  foodProvider: {
    name: 'Food Provider',
    description: 'Share your culinary creations with travelers',
    icon: '🍽️',
    color: '#FF9800',
    fields: [
      {
        name: 'businessName',
        label: 'Business Name',
        type: 'text',
        required: true,
        placeholder: 'Enter your restaurant/business name',
      },
      {
        name: 'businessType',
        label: 'Business Type',
        type: 'select',
        required: true,
        options: [
          { value: 'restaurant', label: 'Restaurant' },
          { value: 'cafe', label: 'Café' },
          { value: 'food_truck', label: 'Food Truck' },
          { value: 'catering', label: 'Catering Service' },
          { value: 'bakery', label: 'Bakery' },
          { value: 'bar', label: 'Bar/Pub' },
        ],
      },
      {
        name: 'cuisineType',
        label: 'Cuisine Type',
        type: 'select',
        required: true,
        options: [
          { value: 'italian', label: 'Italian' },
          { value: 'chinese', label: 'Chinese' },
          { value: 'indian', label: 'Indian' },
          { value: 'mexican', label: 'Mexican' },
          { value: 'japanese', label: 'Japanese' },
          { value: 'american', label: 'American' },
          { value: 'french', label: 'French' },
          { value: 'thai', label: 'Thai' },
          { value: 'mediterranean', label: 'Mediterranean' },
          { value: 'fusion', label: 'Fusion' },
          { value: 'other', label: 'Other' },
        ],
      },
      {
        name: 'businessLicense',
        label: 'Business License Number',
        type: 'text',
        required: true,
        placeholder: 'Enter your business license number',
      },
      {
        name: 'foodSafetyCertificate',
        label: 'Food Safety Certificate',
        type: 'file',
        required: true,
        helperText: 'Upload your food safety certificate (PDF/Image)',
      },
      {
        name: 'address',
        label: 'Business Address',
        type: 'text',
        required: true,
        placeholder: 'Enter full business address',
      },
      {
        name: 'deliveryAvailable',
        label: 'Delivery Available',
        type: 'checkbox',
        required: false,
      },
      {
        name: 'operatingHours',
        label: 'Operating Hours',
        type: 'textarea',
        required: true,
        placeholder: 'Mon-Fri: 9AM-10PM, Sat-Sun: 10AM-11PM',
      },
    ],
  },
  hotelManager: {
    name: 'Hotel Manager',
    description: 'Manage your property and welcome guests',
    icon: '🏨',
    color: '#9C27B0',
    fields: [
      {
        name: 'hotelName',
        label: 'Hotel/Property Name',
        type: 'text',
        required: true,
        placeholder: 'Enter your hotel name',
      },
      {
        name: 'propertyType',
        label: 'Property Type',
        type: 'select',
        required: true,
        options: [
          { value: 'hotel', label: 'Hotel' },
          { value: 'motel', label: 'Motel' },
          { value: 'resort', label: 'Resort' },
          { value: 'hostel', label: 'Hostel' },
          { value: 'bnb', label: 'Bed & Breakfast' },
          { value: 'apartment', label: 'Apartment' },
          { value: 'villa', label: 'Villa' },
        ],
      },
      {
        name: 'starRating',
        label: 'Star Rating',
        type: 'select',
        required: false,
        options: [
          { value: '1', label: '1 Star' },
          { value: '2', label: '2 Stars' },
          { value: '3', label: '3 Stars' },
          { value: '4', label: '4 Stars' },
          { value: '5', label: '5 Stars' },
        ],
      },
      {
        name: 'numberOfRooms',
        label: 'Number of Rooms',
        type: 'number',
        required: true,
        placeholder: 'Total number of rooms',
        validation: {
          min: 1,
          max: 10000,
        },
      },
      {
        name: 'propertyAddress',
        label: 'Property Address',
        type: 'text',
        required: true,
        placeholder: 'Enter complete property address',
      },
      {
        name: 'registrationNumber',
        label: 'Hotel Registration Number',
        type: 'text',
        required: true,
        placeholder: 'Enter registration/license number',
      },
      {
        name: 'amenities',
        label: 'Available Amenities',
        type: 'textarea',
        required: false,
        placeholder: 'WiFi, Pool, Gym, Spa, Restaurant, etc.',
      },
      {
        name: 'checkInTime',
        label: 'Check-in Time',
        type: 'text',
        required: true,
        placeholder: '3:00 PM',
      },
      {
        name: 'checkOutTime',
        label: 'Check-out Time',
        type: 'text',
        required: true,
        placeholder: '11:00 AM',
      },
    ],
  },
  eventProvider: {
    name: 'Event Provider',
    description: 'Organize and manage exciting events',
    icon: '🎉',
    color: '#FF5722',
    fields: [
      {
        name: 'companyName',
        label: 'Company Name',
        type: 'text',
        required: true,
        placeholder: 'Enter your company name',
      },
      {
        name: 'eventTypes',
        label: 'Event Types You Organize',
        type: 'textarea',
        required: true,
        placeholder: 'Conferences, Weddings, Concerts, etc.',
      },
      {
        name: 'experienceYears',
        label: 'Years of Experience',
        type: 'number',
        required: true,
        placeholder: 'Number of years in business',
        validation: {
          min: 0,
          max: 100,
        },
      },
      {
        name: 'teamSize',
        label: 'Team Size',
        type: 'number',
        required: false,
        placeholder: 'Number of team members',
        validation: {
          min: 1,
          max: 10000,
        },
      },
      {
        name: 'portfolio',
        label: 'Portfolio Website',
        type: 'text',
        required: false,
        placeholder: 'https://yourportfolio.com',
      },
      {
        name: 'insuranceCertificate',
        label: 'Insurance Certificate',
        type: 'file',
        required: true,
        helperText: 'Upload liability insurance certificate',
      },
      {
        name: 'serviceAreas',
        label: 'Service Areas/Locations',
        type: 'textarea',
        required: true,
        placeholder: 'Cities or regions you serve',
      },
    ],
  },
  tourGuide: {
    name: 'Tour Guide',
    description: 'Lead unforgettable adventures and experiences',
    icon: '🗺️',
    color: '#00BCD4',
    fields: [
      {
        name: 'guideName',
        label: 'Professional Name',
        type: 'text',
        required: true,
        placeholder: 'Name you use professionally',
      },
      {
        name: 'languages',
        label: 'Languages Spoken',
        type: 'textarea',
        required: true,
        placeholder: 'English, Spanish, French, etc.',
      },
      {
        name: 'specializations',
        label: 'Tour Specializations',
        type: 'textarea',
        required: true,
        placeholder: 'Historical tours, Adventure tours, Food tours, etc.',
      },
      {
        name: 'licenseNumber',
        label: 'Guide License Number',
        type: 'text',
        required: true,
        placeholder: 'Professional license number',
      },
      {
        name: 'experienceYears',
        label: 'Years of Experience',
        type: 'number',
        required: true,
        placeholder: 'Years as a tour guide',
        validation: {
          min: 0,
          max: 50,
        },
      },
      {
        name: 'certifications',
        label: 'Certifications',
        type: 'textarea',
        required: false,
        placeholder: 'First Aid, CPR, Special permits, etc.',
      },
      {
        name: 'operatingRegions',
        label: 'Operating Regions',
        type: 'textarea',
        required: true,
        placeholder: 'Cities or areas where you conduct tours',
      },
      {
        name: 'groupSize',
        label: 'Maximum Group Size',
        type: 'number',
        required: true,
        placeholder: 'Maximum people per tour',
        validation: {
          min: 1,
          max: 100,
        },
      },
      {
        name: 'availability',
        label: 'General Availability',
        type: 'textarea',
        required: true,
        placeholder: 'Days and hours typically available',
      },
    ],
  },
};