import  api  from '@/lib/api';
import type{ AxiosResponse } from 'axios';
import type { BusinessCustomer, BusinessCustomerCreateRequest, BusinessCustomerFilters, BusinessCustomersResponse } from '@/types/customer';

export class BusinessCustomerService {
  static async getAll(organizationId: number): Promise<BusinessCustomer[]> {
    const response: AxiosResponse<BusinessCustomer[]> = await api.get(`/organizations/${organizationId}/business_customers`);
    return response.data;
  }

  static async getById(organizationId: number, businessCustomerId: number): Promise<BusinessCustomer> {
    const response: AxiosResponse<BusinessCustomer> = await api.get(`/organizations/${organizationId}/business_customers/${businessCustomerId}`);
    return response.data;
  }

  static async create(organizationId: number, businessCustomerData: BusinessCustomerCreateRequest): Promise<BusinessCustomer> {
    const response: AxiosResponse<BusinessCustomer> = await api.post(`/organizations/${organizationId}/business_customers`, {
      business_customer: businessCustomerData
    });
    return response.data;
  }

  static async update(organizationId: number, businessCustomerId: number, businessCustomerData: Partial<BusinessCustomerCreateRequest>): Promise<BusinessCustomer> {
    const response: AxiosResponse<BusinessCustomer> = await api.patch(`/organizations/${organizationId}/business_customers/${businessCustomerId}`, {
      business_customer: businessCustomerData
    });
    return response.data;
  }

  static async delete(organizationId: number, businessCustomerId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/business_customers/${businessCustomerId}`);
    return true;
  }
}

export default BusinessCustomerService;