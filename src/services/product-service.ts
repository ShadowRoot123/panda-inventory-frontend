import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';
import type { Product, CreateProductRequest, UpdateProductRequest, ProductFilters, ProductsResponse } from '@/types/product';

class ProductService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/products`;
  }

  private getApiService(): ApiService<Product> {
    return new ApiService<Product>(this.getEndpoint());
  }

  // Get products with filters and pagination
  async getProducts(filters?: ProductFilters): Promise<ProductsResponse> {
    try {
      const apiService = this.getApiService();
      const response = await apiService.custom<ProductsResponse>('get', '', filters);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get all products (simple list)
  async getAllProducts(): Promise<Product[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll();
    } catch (error) {
      throw error;
    }
  }

  // Get product by ID
  async getProduct(id: string): Promise<Product> {
    try {
      const apiService = this.getApiService();
      return await apiService.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new product
  async createProduct(data: CreateProductRequest): Promise<Product> {
    try {
      const apiService = this.getApiService();
      return await apiService.create({ product: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Update product
  async updateProduct(id: string, data: UpdateProductRequest): Promise<Product> {
    try {
      const apiService = this.getApiService();
      return await apiService.update(id, { product: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Delete product
  async deleteProduct(id: string): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Search products
  async searchProducts(query: string): Promise<Product[]> {
    try {
      const apiService = this.getApiService();
      const response = await apiService.custom<Product[]>('get', '/search', { q: query });
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get products by group
  async getProductsByGroup(groupId: string): Promise<Product[]> {
    try {
      const apiService = this.getApiService();
      const response = await apiService.custom<Product[]>('get', `/group/${groupId}`);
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

  async bulkUpdate(updates: Array<{ id: string; data: UpdateProductRequest }>): Promise<Product[]> {
    try {
      const apiService = this.getApiService();
      const response = await apiService.custom<Product[]>('post', '/bulk-update', { updates });
      return response;
    } catch (error) {
      throw error;
    }
  }
}

export default new ProductService();