import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';

export interface BusinessCustomer {
  id: string;
  company_name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
  tin_number: string;
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface CreateBusinessCustomerRequest {
  company_name: string;
  contact_name: string;
  phone_number: string;
  email: string;
  address: string;
  tin_number: string;
}

export interface UpdateBusinessCustomerRequest {
  company_name?: string;
  contact_name?: string;
  phone_number?: string;
  email?: string;
  address?: string;
  tin_number?: string;
}

class BusinessCustomerService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/business_customers`;
  }

  private getApiService(): ApiService<BusinessCustomer> {
    return new ApiService<BusinessCustomer>(this.getEndpoint());
  }

  // Get all business customers
  async getBusinessCustomers(params?: Record<string, any>): Promise<BusinessCustomer[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll(params);
    } catch (error) {
      throw error;
    }
  }

  // Get business customer by ID
  async getBusinessCustomer(id: string): Promise<BusinessCustomer> {
    try {
      const apiService = this.getApiService();
      return await apiService.getById(id);
    } catch (error) {
      throw error;
    }
  }

  // Create new business customer
  async createBusinessCustomer(data: CreateBusinessCustomerRequest): Promise<BusinessCustomer> {
    try {
      const apiService = this.getApiService();
      return await apiService.create({ business_customer: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Update business customer
  async updateBusinessCustomer(id: string, data: UpdateBusinessCustomerRequest): Promise<BusinessCustomer> {
    try {
      const apiService = this.getApiService();
      return await apiService.update(id, { business_customer: data } as any);
    } catch (error) {
      throw error;
    }
  }

  // Delete business customer
  async deleteBusinessCustomer(id: string): Promise<void> {
    try {
      const apiService = this.getApiService();
      await apiService.delete(id);
    } catch (error) {
      throw error;
    }
  }

  // Search business customers
  async searchBusinessCustomers(query: string): Promise<BusinessCustomer[]> {
    try {
      const apiService = this.getApiService();
      return await apiService.getAll({ search: query });
    } catch (error) {
      throw error;
    }
  }
}

export default new BusinessCustomerService();