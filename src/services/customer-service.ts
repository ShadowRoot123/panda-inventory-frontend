import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';

export interface Customer {
  id: string;
  name: string;
  phone_number: string;
  email: string;
  address: string;
  loyalty_points: number;
  registered_at: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateCustomerRequest {
  name: string;
  phone_number: string;
  email: string;
  address: string;
  loyalty_points?: number;
}

export interface UpdateCustomerRequest {
  name?: string;
  phone_number?: string;
  email?: string;
  address?: string;
  loyalty_points?: number;
}

class CustomerService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/customers`;
  }

  private getApiService(): ApiService<Customer> {
    return new ApiService<Customer>(this.getEndpoint());
  }

  // Get all customers
  async getCustomers(params?: Record<string, any>): Promise<Customer[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll(params);
    } catch (error) {
      throw error;
    }
  }

  // Get customer by ID
  async getCustomer(id: string): Promise<Customer> {
    try {
      const apiService = this.getApiService();
      return await apiService.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new customer
  async createCustomer(data: CreateCustomerRequest): Promise<Customer> {
    try {
      const apiService = this.getApiService();
      return await apiService.create({ customer: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Update customer
  async updateCustomer(id: string, data: UpdateCustomerRequest): Promise<Customer> {
    try {
      const apiService = this.getApiService();
      return await apiService.update(id, { customer: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Delete customer
  async deleteCustomer(id: string): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Search customers
  async searchCustomers(query: string): Promise<Customer[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ search: query });
    } catch (error) {
      throw error;
    }
  }
}

export default new CustomerService();