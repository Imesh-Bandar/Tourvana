// User types
export interface User {
  _id: string;
  name: string;
  email: string;
  primary_role: 'customer' | 'admin' | 'event_manager' | 'hotel_manager' | 'food_provider' | 'tour_guide';
  verification_status: 'pending' | 'verified' | 'rejected';
  profile_picture?: string;
  created_at: string;
  updated_at: string;
  roles: {
    tour_guide?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      experience_years: number;
      languages: string[];
      specializations: string[];
      hourly_rate: number;
      bio: string;
      location: string;
      approved_by?: string;
      approval_date?: string;
    };
    hotel_manager?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      hotel_name: string;
      hotel_address: string;
      contact_number: string;
      license_number: string;
      approved_by?: string;
      approval_date?: string;
    };
    event_manager?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      company_name: string;
      experience_years: number;
      event_types: string[];
      portfolio_url?: string;
      approved_by?: string;
      approval_date?: string;
    };
    food_provider?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      restaurant_name: string;
      cuisine_types: string[];
      location: string;
      contact_number: string;
      approved_by?: string;
      approval_date?: string;
    };
  };
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  primary_role: string;
  role_data?: any;
}

export interface AuthResponse {
  token: string;
  user: User;
}

// Event types
export interface Event {
  _id: string;
  manager_id: string;
  location_id?: string;
  title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  price: number;
  capacity: number;
  registered_count: number;
  category: string;
  image_url?: string;
  is_featured: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateEventData {
  title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  price: number;
  capacity: number;
  category: string;
  is_featured?: boolean;
  is_active?: boolean;
  image?: File;
}

// Booking types
export interface Booking {
  _id: string;
  event_id?: string;
  room_id?: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  booking_date: string;
  check_in_date?: string;
  check_out_date?: string;
  guests?: number;
  total_amount: number;
  created_at: string;
  updated_at: string;
  event?: Event;
  user?: User;
}

// Room types
export interface Room {
  _id: string;
  hotel_manager_id: string;
  room_number: string;
  room_type: string;
  price_per_night: number;
  capacity: number;
  amenities: string[];
  description: string;
  image_urls: string[];
  is_available: boolean;
  created_at: string;
  updated_at: string;
}

export interface Package {
  _id: string;
  hotel_manager_id: string;
  name: string;
  description: string;
  price: number;
  duration_days: number;
  included_services: string[];
  image_urls: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Search types
export interface SearchFilters {
  location?: string;
  from?: string;
  to?: string;
  provider?: string;
  page?: number;
  limit?: number;
  sort?: string;
}

export interface SearchResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// Form types
export interface FormErrors {
  [key: string]: string;
}

// Provider types
export interface Provider {
  _id: string;
  name: string;
  email: string;
  primary_role: string;
  profile_picture?: string;
  rating?: number;
  location?: string;
  description?: string;
}