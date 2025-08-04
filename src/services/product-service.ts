import  api  from '@/lib/api';
import type { AxiosResponse } from 'axios';
import type { Product, CreateProductRequest, ProductFilters, ProductsResponse } from '@/types/product';
import { useAuthStore } from '@/features/auth/stores/auth-store';

interface PaginationParams {
  page?: number;
  limit?: number;
}

class ProductService {

  /**
   * Get products with filters (uses current organization from auth store)
   */
  static async getProducts(filters: ProductFilters = {}): Promise<Product[] | ProductsResponse> {
    // Get current organization from auth store
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please log in.');
    }

    const response: AxiosResponse<Product[] | ProductsResponse> = await api.get(`/organizations/${organization.id}/products`, {
      params: filters
    });
    return response.data;
  }

  /**
   * Get all products for an organization
   */
  static async getAll(organizationId: number, params: PaginationParams = {}): Promise<Product[]> {
    const response: AxiosResponse<Product[]> = await api.get(`/organizations/${organizationId}/products`, {
      params
    });
    return response.data;
  }

  static async getById(organizationId: number, productId: number): Promise<Product> {
    const response: AxiosResponse<Product> = await api.get(`/organizations/${organizationId}/products/${productId}`);
    return response.data;
  }

  static async create(organizationId: number, productData: CreateProductRequest): Promise<Product> {
    const response: AxiosResponse<Product> = await api.post(`/organizations/${organizationId}/products`, {
      product: productData
    });
    return response.data;
  }

  static async update(organizationId: number, productId: number, productData: Partial<CreateProductRequest>): Promise<Product> {
    const response: AxiosResponse<Product> = await api.patch(`/organizations/${organizationId}/products/${productId}`, {
      product: productData
    });
    return response.data;
  }

  static async delete(organizationId: number, productId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/products/${productId}`);
    return true;
  }
}

export default ProductService;