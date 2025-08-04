import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';

export interface Supplier {
  id: string;
  name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateSupplierRequest {
  name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
}

export interface UpdateSupplierRequest {
  name?: string;
  contact_name?: string;
  phone_number?: string;
  email?: string;
  address?: string;
}

class SupplierService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/suppliers`;
  }

  private getApiService(): ApiService<Supplier> {
    return new ApiService<Supplier>(this.getEndpoint());
  }

  // Get all suppliers
  async getSuppliers(params?: Record<string, any>): Promise<Supplier[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll(params);
    } catch (error) {
      throw error;
    }
  }

  // Get supplier by ID
  async getSupplier(id: string): Promise<Supplier> {
    try {
      const apiService = this.getApiService();
      return await apiService.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new supplier
  async createSupplier(data: CreateSupplierRequest): Promise<Supplier> {
    try {
      const apiService = this.getApiService();
      return await apiService.create({ supplier: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Update supplier
  async updateSupplier(id: string, data: UpdateSupplierRequest): Promise<Supplier> {
    try {
      const apiService = this.getApiService();
      return await apiService.update(id, { supplier: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Delete supplier
  async deleteSupplier(id: string): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Search suppliers
  async searchSuppliers(query: string): Promise<Supplier[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ search: query });
    } catch (error) {
      throw error;
    }
  }
}

export default new SupplierService();