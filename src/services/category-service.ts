import  api  from '@/lib/api';
import type{ AxiosResponse } from 'axios';
import type { Category, CategoryCreateRequest, CategoryFilters, CategoriesResponse } from '@/types/category';

export class CategoryService {
  static async getAll(organizationId: number): Promise<Category[]> {
    const response: AxiosResponse<Category[]> = await api.get(`/organizations/${organizationId}/categories`);
    return response.data;
  }

  static async getById(organizationId: number, categoryId: number): Promise<Category> {
    const response: AxiosResponse<Category> = await api.get(`/organizations/${organizationId}/categories/${categoryId}`);
    return response.data;
  }

  static async create(organizationId: number, categoryData: CategoryCreateRequest): Promise<Category> {
    const response: AxiosResponse<Category> = await api.post(`/organizations/${organizationId}/categories`, {
      category: categoryData
    });
    return response.data;
  }

  static async update(organizationId: number, categoryId: number, categoryData: Partial<CategoryCreateRequest>): Promise<Category> {
    const response: AxiosResponse<Category> = await api.patch(`/organizations/${organizationId}/categories/${categoryId}`, {
      category: categoryData
    });
    return response.data;
  }

  static async delete(organizationId: number, categoryId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/categories/${categoryId}`);
    return true;
  }
}

export default CategoryService;