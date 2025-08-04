import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';
import type { ProductGroup, CreateProductGroupRequest, UpdateProductGroupRequest, ProductGroupFilters, ProductGroupsResponse } from '@/types/product';

class ProductGroupService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/product_groups`;
  }

  private getApiService(): ApiService<ProductGroup> {
    return new ApiService<ProductGroup>(this.getEndpoint());
  }

  // Get product groups with filters and pagination
  async getProductGroups(filters?: ProductGroupFilters): Promise<ProductGroupsResponse> {
    try {
      const apiService = this.getApiService();
      const response = await apiService.custom<ProductGroupsResponse>('get', '', filters);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get all product groups (simple list)
  async getAllProductGroups(): Promise<ProductGroup[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll();
    } catch (error) {
      throw error;
    }
  }

  // Get product group by ID
  async getProductGroup(id: string): Promise<ProductGroup> {
    try {
      const apiService = this.getApiService();
      return await apiService.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new product group
  async createProductGroup(data: CreateProductGroupRequest): Promise<ProductGroup> {
    try {
      const apiService = this.getApiService();
      return await apiService.create({ product_group: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Update product group
  async updateProductGroup(id: string, data: UpdateProductGroupRequest): Promise<ProductGroup> {
    try {
      const apiService = this.getApiService();
      return await apiService.update(id, { product_group: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Delete product group
  async deleteProductGroup(id: string): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Search product groups
  async searchProductGroups(query: string): Promise<ProductGroup[]> {
    try {
      const apiService = this.getApiService();
      const response = await apiService.custom<ProductGroup[]>('get', `/search?q=${encodeURIComponent(query)}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Bulk operations
  async bulkDelete(ids: string[]): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.custom<void>('post', '/bulk-delete', { ids });
    } catch (error) {
      throw error;
    }
  }

  async bulkUpdate(updates: Array<{ id: string; data: UpdateProductGroupRequest }>): Promise<ProductGroup[]> {
    try {
      const apiService = this.getApiService();
      const response = await apiService.custom<ProductGroup[]>('post', '/bulk-update', { updates });
      return response;
    } catch (error) {
      throw error;
    }
  }
}

export default new ProductGroupService();