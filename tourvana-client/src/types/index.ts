export type ProviderRole = 'tour_guide' | 'hotel_manager' | 'event_manager' | 'food_provider';

export type VerificationStatus = 'pending' | 'approved' | 'rejected';

export interface RoleApprovalInfo {
  approval_status: VerificationStatus;
  approved_by?: string;
  approval_date?: string;
  [key: string]: unknown;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  primary_role: 'admin' | 'customer' | ProviderRole;
  verification_status: VerificationStatus;
  roles: Partial<Record<ProviderRole, RoleApprovalInfo & Record<string, unknown>>>;
  profile_picture?: string;
  token?: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginationQuery {
  page?: number;
  limit?: number;
  sort?: string;
}

export interface Event {
  _id?: string;
  manager_id: string;
  location_id?: string;
  title: string;
  description: string;
  event_date: string;
  start_time: string;
  end_time: string;
  price: number;
  capacity: number;
  registered_count?: number;
  category?: string;
  image_url?: string;
  is_featured?: boolean;
  is_active?: boolean;
}

export interface Booking {
  _id?: string;
  event_id?: string;
  user_id: string;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
}

