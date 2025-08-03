import apiService  from './api-service';
import type {
  Inventory,
  CreateInventoryRequest,
  UpdateInventoryRequest,
  InventoryFilters,
  InventoryResponse,
  InventoryAdjustment,
  CreateInventoryAdjustmentRequest,
  UpdateInventoryAdjustmentRequest,
  InventoryAdjustmentFilters,
  InventoryAdjustmentResponse,
  Location,
  CreateLocationRequest,
  UpdateLocationRequest,
  LocationFilters,
  LocationResponse,
} from '@/types/inventory';

class InventoryService {
  private getOrgId(): string {
    // Get organization ID from auth context or local storage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.organization_id || '1'; // fallback for development
  }

  // Inventory CRUD operations
  async getInventories(filters?: InventoryFilters): Promise<Inventory[] | InventoryResponse> {
    const orgId = this.getOrgId();
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }
    
    const queryString = params.toString();
    const url = `/organizations/${orgId}/inventories${queryString ? `?${queryString}` : ''}`;
    
    return apiService.get<Inventory[] | InventoryResponse>(url);
  }

  async getInventory(id: string): Promise<Inventory> {
    const orgId = this.getOrgId();
    return apiService.get<Inventory>(`/organizations/${orgId}/inventories/${id}`);
  }

  async createInventory(data: CreateInventoryRequest): Promise<Inventory> {
    const orgId = this.getOrgId();
    return apiService.post<Inventory>(`/organizations/${orgId}/inventories`, {
      inventory: data
    });
  }

  async updateInventory(id: string, data: UpdateInventoryRequest): Promise<Inventory> {
    const orgId = this.getOrgId();
    return apiService.put<Inventory>(`/organizations/${orgId}/inventories/${id}`, {
      inventory: data
    });
  }

  async deleteInventory(id: string): Promise<void> {
    const orgId = this.getOrgId();
    return apiService.delete(`/organizations/${orgId}/inventories/${id}`);
  }

  // Inventory Adjustment operations
  async getInventoryAdjustments(filters?: InventoryAdjustmentFilters): Promise<InventoryAdjustment[] | InventoryAdjustmentResponse> {
    const orgId = this.getOrgId();
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }
    
    const queryString = params.toString();
    const url = `/organizations/${orgId}/inventory_adjustments${queryString ? `?${queryString}` : ''}`;
    
    return apiService.get<InventoryAdjustment[] | InventoryAdjustmentResponse>(url);
  }

  async getInventoryAdjustment(id: string): Promise<InventoryAdjustment> {
    const orgId = this.getOrgId();
    return apiService.get<InventoryAdjustment>(`/organizations/${orgId}/inventory_adjustments/${id}`);
  }

  async createInventoryAdjustment(data: CreateInventoryAdjustmentRequest): Promise<InventoryAdjustment> {
    const orgId = this.getOrgId();
    return apiService.post<InventoryAdjustment>(`/organizations/${orgId}/inventory_adjustments`, {
      inventory_adjustment: data
    });
  }

  async updateInventoryAdjustment(id: string, data: UpdateInventoryAdjustmentRequest): Promise<InventoryAdjustment> {
    const orgId = this.getOrgId();
    return apiService.put<InventoryAdjustment>(`/organizations/${orgId}/inventory_adjustments/${id}`, {
      inventory_adjustment: data
    });
  }

  async deleteInventoryAdjustment(id: string): Promise<void> {
    const orgId = this.getOrgId();
    return apiService.delete(`/organizations/${orgId}/inventory_adjustments/${id}`);
  }

  async adjustInventory(id: string): Promise<InventoryAdjustment> {
    const orgId = this.getOrgId();
    return apiService.put<InventoryAdjustment>(`/organizations/${orgId}/inventory_adjustments/${id}`, {
      inventory_adjustment: { status: 'ADJUSTED' }
    });
  }

  // Location operations
  async getLocations(filters?: LocationFilters): Promise<Location[] | LocationResponse> {
    const orgId = this.getOrgId();
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          params.append(key, value.toString());
        }
      });
    }
    
    const queryString = params.toString();
    const url = `/organizations/${orgId}/locations${queryString ? `?${queryString}` : ''}`;
    
    return apiService.get<Location[] | LocationResponse>(url);
  }

  async getLocation(id: string): Promise<Location> {
    const orgId = this.getOrgId();
    return apiService.get<Location>(`/organizations/${orgId}/locations/${id}`);
  }

  async createLocation(data: CreateLocationRequest): Promise<Location> {
    const orgId = this.getOrgId();
    return apiService.post<Location>(`/organizations/${orgId}/locations`, {
      location: data
    });
  }

  async updateLocation(id: string, data: UpdateLocationRequest): Promise<Location> {
    const orgId = this.getOrgId();
    return apiService.put<Location>(`/organizations/${orgId}/locations/${id}`, {
      inventory: data
    });
  }

  async deleteLocation(id: string): Promise<void> {
    const orgId = this.getOrgId();
    return apiService.delete(`/organizations/${orgId}/locations/${id}`);
  }
}

export default new InventoryService();