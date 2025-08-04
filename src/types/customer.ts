// Customer types

export interface Customer {
  id: number;
  name: string;
  phone_number: string;
  email: string;
  address: string;
  loyalty_points: number;
  registered_at: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface CustomerCreateRequest {
  name: string;
  phone_number: string;
  email: string;
  address: string;
  loyalty_points?: number;
}

export interface CustomerFilters {
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface CustomersResponse {
  customers: Customer[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

// Business Customer types

export interface BusinessCustomer {
  id: number;
  company_name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
  tin_number: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface BusinessCustomerCreateRequest {
  company_name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
  tin_number: string;
}

export interface BusinessCustomerFilters {
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface BusinessCustomersResponse {
  business_customers: BusinessCustomer[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}