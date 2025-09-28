export type UserRole = 'tourist' | 'tour_guide' | 'food_provider' | 'event_manager' | 'hotel_manager' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  contact_number?: string;
  profile_picture?: string;
  last_login?: string;
  is_active?: boolean;
  verification_status?: 'pending' | 'verified' | 'rejected';
  created_at?: string;
  role_info?: {
    name: string;
    display_name: string;
    description: string;
  };
  // Role-specific data
  tourist_data?: TouristData;
  tour_guide?: TourGuideData;
  food_provider?: FoodProviderData;
  event_manager?: EventManagerData;
  hotel_manager?: HotelManagerData;
}

export interface TouristData {
  preferences?: string[];
  travel_history?: any[];
  saved_destinations?: string[];
  emergency_contact?: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface TourGuideData {
  languages: string[];
  specializations: string[];
  experience_years: number;
  license_number: string;
  bio: string;
  hourly_rate: number;
  available_days: string[];
  service_areas: string[];
  certifications?: string[];
  portfolio_images?: string[];
}

export interface FoodProviderData {
  business_name: string;
  business_type: 'restaurant' | 'catering' | 'food_truck' | 'home_kitchen';
  cuisines: string[];
  dietary_options: string[];
  business_license: string;
  health_permit: string;
  delivery_available: boolean;
  pickup_available: boolean;
  minimum_order?: number;
  delivery_radius?: number;
  operating_hours: {
    [key: string]: { open: string; close: string };
  };
  business_address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
}

export interface EventManagerData {
  company_name: string;
  event_types: string[];
  experience_years: number;
  team_size: number;
  portfolio: string[];
  certifications: string[];
  service_areas: string[];
  equipment_available: string[];
  pricing_range: {
    min: number;
    max: number;
  };
}

export interface HotelManagerData {
  hotel_name: string;
  hotel_type: 'hotel' | 'resort' | 'motel' | 'hostel' | 'boutique' | 'villa';
  star_rating: number;
  total_rooms: number;
  amenities: string[];
  check_in_time: string;
  check_out_time: string;
  cancellation_policy: string;
  property_address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  facilities: string[];
  room_types: Array<{
    type: string;
    count: number;
    price: number;
  }>;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  confirmPassword?: string;
  role: UserRole;
  contact_number: string;
  // Role-specific data will be added in the multi-step form
  tour_guide?: Partial<TourGuideData>;
  food_provider?: Partial<FoodProviderData>;
  event_manager?: Partial<EventManagerData>;
  hotel_manager?: Partial<HotelManagerData>;
  tourist?: Partial<TouristData>;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: User;
}

export interface ForgotPasswordData {
  email: string;
}

export interface ResetPasswordData {
  password: string;
  confirmPassword: string;
}