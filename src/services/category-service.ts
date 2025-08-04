import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';

export interface Category {
  id: string;
  name: string;
  parent_category_id?: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCategoryRequest {
  name: string;
  parent_category_id?: string;
}

export interface UpdateCategoryRequest {
  name?: string;
  parent_category_id?: string;
}

class CategoryService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/categories`;
  }

  private getApiService(): ApiService<Category> {
    return new ApiService<Category>(this.getEndpoint());
  }

  // Get all categories
  async getCategories(params?: Record<string, any>): Promise<Category[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll(params);
    } catch (error) {
      throw error;
    }
  }

  // Get category by ID
  async getCategory(id: string): Promise<Category> {
    try {
      const apiService = this.getApiService();
      return await apiService.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new category
  async createCategory(data: CreateCategoryRequest): Promise<Category> {
    try {
      const apiService = this.getApiService();
      return await apiService.create({ category: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Update category
  async updateCategory(id: string, data: UpdateCategoryRequest): Promise<Category> {
    try {
      const apiService = this.getApiService();
      return await apiService.update(id, { category: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Delete category
  async deleteCategory(id: string): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Get root categories (no parent)
  async getRootCategories(): Promise<Category[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ parent_category_id: null });
    } catch (error) {
      throw error;
    }
  }

  // Get subcategories of a parent category
  async getSubcategories(parentId: string): Promise<Category[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ parent_category_id: parentId });
    } catch (error) {
      throw error;
    }
  }

  // Search categories
  async searchCategories(query: string): Promise<Category[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ search: query });
    } catch (error) {
      throw error;
    }
  }
}

export default new CategoryService();