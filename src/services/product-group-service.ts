import api  from '@/lib/api';
import type{ AxiosResponse } from 'axios';
import type { ProductGroup, CreateProductGroupRequest, ProductGroupFilters, ProductGroupsResponse } from '@/types/product';

class ProductGroupService {
  // Get all product groups
  static async getAll(organizationId: number, filters?: ProductGroupFilters): Promise<AxiosResponse<ProductGroupsResponse>> {
    const params = filters ? new URLSearchParams(filters as any).toString() : '';
    const url = `/organizations/${organizationId}/product_groups${params ? `?${params}` : ''}`;
    return api.get(url);
  }

  // Get product group by ID
  static async getById(organizationId: number, productGroupId: number): Promise<AxiosResponse<ProductGroup>> {
    return api.get(`/organizations/${organizationId}/product_groups/${productGroupId}`);
  }

  // Create new product group
  static async create(organizationId: number, data: CreateProductGroupRequest): Promise<AxiosResponse<ProductGroup>> {
    return api.post(`/organizations/${organizationId}/product_groups`, { product_group: data });
  }

  // Update product group
  static async update(organizationId: number, productGroupId: number, data: Partial<CreateProductGroupRequest>): Promise<AxiosResponse<ProductGroup>> {
    return api.put(`/organizations/${organizationId}/product_groups/${productGroupId}`, { product_group: data });
  }

  // Delete product group
  static async delete(organizationId: number, productGroupId: number): Promise<AxiosResponse<void>> {
    return api.delete(`/organizations/${organizationId}/product_groups/${productGroupId}`);
  }

  // Search product groups
  static async search(organizationId: number, query: string): Promise<AxiosResponse<ProductGroup[]>> {
    return api.get(`/organizations/${organizationId}/product_groups/search?q=${encodeURIComponent(query)}`);
  }

  // Bulk delete product groups
  static async bulkDelete(organizationId: number, ids: number[]): Promise<AxiosResponse<void>> {
    return api.post(`/organizations/${organizationId}/product_groups/bulk-delete`, { ids });
  }

  // Bulk update product groups
  static async bulkUpdate(organizationId: number, updates: Array<{ id: number; data: Partial<CreateProductGroupRequest> }>): Promise<AxiosResponse<ProductGroup[]>> {
    return api.post(`/organizations/${organizationId}/product_groups/bulk-update`, { updates });
  }
}

export default ProductGroupService;