import api  from '@/lib/api';
import type{ AxiosResponse } from 'axios';
import type { Customer, CustomerCreateRequest, CustomerFilters, CustomersResponse } from '@/types/customer';

export class CustomerService {
  static async getAll(organizationId: number): Promise<Customer[]> {
    const response: AxiosResponse<Customer[]> = await api.get(`/organizations/${organizationId}/customers`);
    return response.data;
  }

  static async getById(organizationId: number, customerId: number): Promise<Customer> {
    const response: AxiosResponse<Customer> = await api.get(`/organizations/${organizationId}/customers/${customerId}`);
    return response.data;
  }

  static async create(organizationId: number, customerData: CustomerCreateRequest): Promise<Customer> {
    const response: AxiosResponse<Customer> = await api.post(`/organizations/${organizationId}/customers`, {
      customer: customerData
    });
    return response.data;
  }

  static async update(organizationId: number, customerId: number, customerData: Partial<CustomerCreateRequest>): Promise<Customer> {
    const response: AxiosResponse<Customer> = await api.patch(`/organizations/${organizationId}/customers/${customerId}`, {
      customer: customerData
    });
    return response.data;
  }

  static async delete(organizationId: number, customerId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/customers/${customerId}`);
    return true;
  }
}

export default CustomerService;