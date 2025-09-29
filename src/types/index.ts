export interface User {
  _id: string;
  name: string;
  email: string;
  primary_role: 'admin' | 'customer' | 'event_manager' | 'hotel_manager' | 'food_provider' | 'tour_guide';
  verification_status: 'pending' | 'approved' | 'rejected';
  profile_picture?: string;
  phone?: string;
  address?: string;
  roles: {
    tour_guide?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      experience_years?: number;
      languages?: string[];
      specializations?: string[];
      license_number?: string;
      documents?: string[];
    };
    hotel_manager?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      hotel_name?: string;
      hotel_address?: string;
      business_license?: string;
      documents?: string[];
    };
    event_manager?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      company_name?: string;
      business_license?: string;
      documents?: string[];
    };
    food_provider?: {
      approval_status: 'pending' | 'approved' | 'rejected';
      restaurant_name?: string;
      cuisine_type?: string[];
      business_license?: string;
      documents?: string[];
    };
  };
  approved_by?: string;
  approval_date?: string;
  createdAt: string;
  updatedAt: string;
}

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
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  _id: string;
  event_id: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  booking_date: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  _id: string;
  hotel_manager_id: string;
  name: string;
  description: string;
  type: string;
  price_per_night: number;
  capacity: number;
  amenities: string[];
  images: string[];
  is_available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RoomBooking {
  _id: string;
  room_id: string;
  user_id: string;
  check_in_date: string;
  check_out_date: string;
  guests: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  special_requests?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Package {
  _id: string;
  hotel_manager_id: string;
  name: string;
  description: string;
  price: number;
  duration_days: number;
  includes: string[];
  images: string[];
  is_active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  register: (userData: RegisterData) => Promise<void>;
  updateProfile: (userData: Partial<User>, profilePicture?: File) => Promise<void>;
  loading: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  primary_role: string;
  phone?: string;
  address?: string;
  role_specific_data?: any;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SearchFilters {
  location?: string;
  from?: string;
  to?: string;
  provider?: string;
  page?: number;
  limit?: number;
  sort?: string;
}