// Authentication types

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: any;
  token: string;
}

export interface RegisterRequest {
  organization: {
    name: string;
  };
  user: {
    name: string;
    email: string;
    password: string;
  };
  warehouse_address?: string;
  warehouse_contact?: string;
  shop_address?: string;
  shop_contact?: string;
}

export interface RegisterResponse {
  message: string;
  token: string;
  user: AuthUser;
  organization: AuthOrganization;
  locations: AuthLocation[];
}

export interface ResetPasswordData {
  email: string;
  password: string;
  password_confirmation: string;
  reset_token: string;
}

export interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
  };
}

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface AuthOrganization {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface AuthLocation {
  id: number;
  name: string;
  location_type: string;
  address: string;
  contact_number?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}