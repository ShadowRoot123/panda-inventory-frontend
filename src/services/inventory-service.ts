import  api  from '@/lib/api';
import { type AxiosResponse } from 'axios';
import type {
  Inventory,
  Location,
  InventoryAdjustment,
  CreateInventoryRequest,
  UpdateInventoryRequest,
  InventoryFilters,
  InventoryResponse,
  CreateInventoryAdjustmentRequest,
  UpdateInventoryAdjustmentRequest,
  InventoryAdjustmentFilters,
  InventoryAdjustmentResponse,
  CreateLocationRequest,
  UpdateLocationRequest,
  LocationFilters,
  LocationResponse
} from '@/types/inventory';

export class InventoryService {
  static async getAll(organizationId: number): Promise<Inventory[]> {
    const response: AxiosResponse<Inventory[]> = await api.get(`/organizations/${organizationId}/inventories`);
    return response.data;
  }

  static async getById(organizationId: number, inventoryId: number): Promise<Inventory> {
    const response: AxiosResponse<Inventory> = await api.get(`/organizations/${organizationId}/inventories/${inventoryId}`);
    return response.data;
  }

  static async create(organizationId: number, inventoryData: CreateInventoryRequest): Promise<Inventory> {
    const response: AxiosResponse<Inventory> = await api.post(`/organizations/${organizationId}/inventories`, {
      inventory: inventoryData
    });
    return response.data;
  }

  static async update(organizationId: number, inventoryId: number, inventoryData: Partial<CreateInventoryRequest>): Promise<Inventory> {
    const response: AxiosResponse<Inventory> = await api.patch(`/organizations/${organizationId}/inventories/${inventoryId}`, {
      inventory: inventoryData
    });
    return response.data;
  }

  static async delete(organizationId: number, inventoryId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/inventories/${inventoryId}`);
    return true;
  }
}

export class InventoryAdjustmentService {
  static async getAll(organizationId: number): Promise<InventoryAdjustment[]> {
    const response: AxiosResponse<InventoryAdjustment[]> = await api.get(`/organizations/${organizationId}/inventory_adjustments`);
    return response.data;
  }

  static async getById(organizationId: number, adjustmentId: number): Promise<InventoryAdjustment> {
    const response: AxiosResponse<InventoryAdjustment> = await api.get(`/organizations/${organizationId}/inventory_adjustments/${adjustmentId}`);
    return response.data;
  }

  static async create(organizationId: number, adjustmentData: CreateInventoryAdjustmentRequest): Promise<InventoryAdjustment> {
    const response: AxiosResponse<InventoryAdjustment> = await api.post(`/organizations/${organizationId}/inventory_adjustments`, {
      inventory_adjustment: adjustmentData
    });
    return response.data;
  }

  static async update(organizationId: number, adjustmentId: number, adjustmentData: Partial<CreateInventoryAdjustmentRequest>): Promise<InventoryAdjustment> {
    const response: AxiosResponse<InventoryAdjustment> = await api.patch(`/organizations/${organizationId}/inventory_adjustments/${adjustmentId}`, {
      inventory_adjustment: adjustmentData
    });
    return response.data;
  }

  static async delete(organizationId: number, adjustmentId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/inventory_adjustments/${adjustmentId}`);
    return true;
  }

  static async adjust(organizationId: number, adjustmentId: number): Promise<InventoryAdjustment> {
    const response: AxiosResponse<InventoryAdjustment> = await api.patch(`/organizations/${organizationId}/inventory_adjustments/${adjustmentId}`, {
      inventory_adjustment: { status: 'ADJUSTED' }
    });
    return response.data;
  }
}

export class LocationService {
  static async getAll(organizationId: number): Promise<Location[]> {
    const response: AxiosResponse<Location[]> = await api.get(`/organizations/${organizationId}/locations`);
    return response.data;
  }

  static async getById(organizationId: number, locationId: number): Promise<Location> {
    const response: AxiosResponse<Location> = await api.get(`/organizations/${organizationId}/locations/${locationId}`);
    return response.data;
  }

  static async create(organizationId: number, locationData: CreateLocationRequest): Promise<Location> {
    const response: AxiosResponse<Location> = await api.post(`/organizations/${organizationId}/locations`, {
      location: locationData
    });
    return response.data;
  }

  static async update(organizationId: number, locationId: number, locationData: Partial<CreateLocationRequest>): Promise<Location> {
    const response: AxiosResponse<Location> = await api.patch(`/organizations/${organizationId}/locations/${locationId}`, {
      location: locationData
    });
    return response.data;
  }

  static async delete(organizationId: number, locationId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/locations/${locationId}`);
    return true;
  }
}

export default InventoryService;