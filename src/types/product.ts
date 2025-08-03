export interface ProductGroup {
  id: string;
  name: string;
  description?: string;
  image_uri?: string;
  category_id: string;
  organization_id: string;
  variant_options?: Record<string, string[]>; // e.g. { "color": ["Red", "Blue"], "size": ["M", "L"] }
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  description?: string;
  sku: string;
  brand?: string;
  size?: string;
  unit: string;
  price: number;
  cost_price: number;
  image_uri?: string;
  product_group_id: string;
  organization_id: string;
  variant_type?: string; // e.g. "Red L F"
  created_at: string;
  updated_at: string;
  // Relations
  product_group?: ProductGroup;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  sku: string;
  brand?: string;
  size?: string;
  unit: string;
  price: number;
  cost_price: number;
  image_uri?: string;
  product_group_id: string;
  variant_type?: string;
}

export interface UpdateProductRequest {
  name?: string;
  description?: string;
  sku?: string;
  brand?: string;
  size?: string;
  unit?: string;
  price?: number;
  cost_price?: number;
  image_uri?: string;
  product_group_id?: string;
  variant_type?: string;
}

export interface ProductFilters {
  search?: string;
  product_group_id?: string;
  brand?: string;
  min_price?: number;
  max_price?: number;
  page?: number;
  limit?: number;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Product Group types
export interface CreateProductGroupRequest {
  name: string;
  description?: string;
  image_uri?: string;
  category_id: string;
  variant_options?: Record<string, string[]>;
}

export interface UpdateProductGroupRequest {
  name?: string;
  description?: string;
  image_uri?: string;
  category_id?: string;
  variant_options?: Record<string, string[]>;
}

export interface ProductGroupFilters {
  search?: string;
  category_id?: string;
  page?: number;
  limit?: number;
}

export interface ProductGroupsResponse {
  product_groups: ProductGroup[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}