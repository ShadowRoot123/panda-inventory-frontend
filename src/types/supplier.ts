// Supplier types

export interface Supplier {
  id: number;
  name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface SupplierCreateRequest {
  name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
}

export interface SupplierFilters {
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface SuppliersResponse {
  suppliers: Supplier[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}