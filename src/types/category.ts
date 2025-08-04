// Category types

export interface Category {
  id: number;
  name: string;
  parent_category_id?: number;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

export interface CategoryCreateRequest {
  name: string;
  parent_category_id?: number;
}

export interface CategoryFilters {
  search?: string;
  parent_category_id?: number;
  page?: number;
  per_page?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface CategoriesResponse {
  categories: Category[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}