// Organization types

export interface Organization {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationCreateRequest {
  name: string;
}

export interface OrganizationFilters {
  search?: string;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface OrganizationsResponse {
  organizations: Organization[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}