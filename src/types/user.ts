// User types

export interface User {
  id: number;
  email: string;
  name?: string;
  role: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface UserCreateRequest {
  email: string;
  name?: string;
  role: string;
  password?: string;
}

export interface UserFilters {
  search?: string;
  role?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface UsersResponse {
  users: User[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// Profile types
export interface UserProfile {
  id: number;
  email: string;
  name?: string;
  role: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  confirm_password: string;
}