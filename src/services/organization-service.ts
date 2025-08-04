import  api  from '@/lib/api';
import type { AxiosResponse } from 'axios';
import type { Organization, OrganizationCreateRequest, OrganizationFilters, OrganizationsResponse } from '@/types/organization';

export class OrganizationService {
  static async getAll(): Promise<Organization[]> {
    const response: AxiosResponse<Organization[]> = await api.get('/organizations');
    return response.data;
  }

  static async getById(id: number): Promise<Organization> {
    const response: AxiosResponse<Organization> = await api.get(`/organizations/${id}`);
    return response.data;
  }

  static async create(organizationData: { name: string }): Promise<Organization> {
    const response: AxiosResponse<Organization> = await api.post('/organizations', organizationData);
    return response.data;
  }

  static async update(id: number, organizationData: { name: string }): Promise<Organization> {
    const response: AxiosResponse<Organization> = await api.patch(`/organizations/${id}`, organizationData);
    return response.data;
  }

  static async delete(id: number): Promise<boolean> {
    await api.delete(`/organizations/${id}`);
    return true;
  }
}

export default OrganizationService;
