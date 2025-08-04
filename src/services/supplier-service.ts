import  api  from '@/lib/api';
import type{ AxiosResponse } from 'axios';
import type { Supplier, SupplierCreateRequest, SupplierFilters, SuppliersResponse } from '@/types/supplier';

export class SupplierService {
  static async getAll(organizationId: number): Promise<Supplier[]> {
    const response: AxiosResponse<Supplier[]> = await api.get(`/organizations/${organizationId}/suppliers`);
    return response.data;
  }

  static async getById(organizationId: number, supplierId: number): Promise<Supplier> {
    const response: AxiosResponse<Supplier> = await api.get(`/organizations/${organizationId}/suppliers/${supplierId}`);
    return response.data;
  }

  static async create(organizationId: number, supplierData: SupplierCreateRequest): Promise<Supplier> {
    const response: AxiosResponse<Supplier> = await api.post(`/organizations/${organizationId}/suppliers`, {
      supplier: supplierData
    });
    return response.data;
  }

  static async update(organizationId: number, supplierId: number, supplierData: Partial<SupplierCreateRequest>): Promise<Supplier> {
    const response: AxiosResponse<Supplier> = await api.patch(`/organizations/${organizationId}/suppliers/${supplierId}`, {
      supplier: supplierData
    });
    return response.data;
  }

  static async delete(organizationId: number, supplierId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/suppliers/${supplierId}`);
    return true;
  }
}

export default SupplierService;