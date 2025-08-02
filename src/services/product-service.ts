import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';
import type { Product, CreateProductRequest, UpdateProductRequest, ProductFilters, ProductsResponse } from '@/types/product';

class ProductService extends ApiService<Product> {
  constructor() {
    super('/products');
  }

  // Get products with filters and pagination
  async getProducts(filters?: ProductFilters): Promise<ProductsResponse> {
    try {
      const response = await this.custom<ProductsResponse>('get', '', filters);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get all products (simple list)
  async getAllProducts(): Promise<Product[]> {
    try {
      return await this.getAll();
    } catch (error) {
      throw error;
    }
  }

  // Get product by ID
  async getProduct(id: string): Promise<Product> {
    try {
      return await this.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new product
  async createProduct(data: CreateProductRequest): Promise<Product> {
    try {
      return await this.create(data as Omit<Product, 'id'>);
    } catch (error) {
      throw error;
    }
  }

  // Update product
  async updateProduct(id: string, data: UpdateProductRequest): Promise<Product> {
    try {
      return await this.update(id, data);
    } catch (error) {
      throw error;
    }
  }

  // Delete product
  async deleteProduct(id: string): Promise<void> {
    try {
      await this.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Search products
  async searchProducts(query: string): Promise<Product[]> {
    try {
      const response = await this.custom<Product[]>('get', '/search', { q: query });
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Get products by group
  async getProductsByGroup(groupId: string): Promise<Product[]> {
    try {
      const response = await this.custom<Product[]>('get', `/group/${groupId}`);
      return response;
    } catch (error) {
      throw error;
    }
  }

  // Bulk operations
  async bulkDelete(ids: string[]): Promise<void> {
    try {
      await this.custom<void>('post', '/bulk-delete', { ids });
    } catch (error) {
      throw error;
    }
  }

  async bulkUpdate(updates: Array<{ id: string; data: UpdateProductRequest }>): Promise<Product[]> {
    try {
      const response = await this.custom<Product[]>('post', '/bulk-update', { updates });
      return response;
    } catch (error) {
      throw error;
    }
  }
}

export default new ProductService();