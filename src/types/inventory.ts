export interface Location {
  id: string;
  name: string;
  address: string;
  contact_number: string;
  location_type: 'warehouse' | 'shop' | 'both';
  organization_id: string;
  created_at: string;
  updated_at: string;
}

export interface Inventory {
  id: string;
  quantity: number;
  reorder_level: number;
  created_at: string;
  updated_at: string;
  product: {
    id: string;
    name: string;
    sku: string;
    price: number;
  };
  location: {
    id: string;
    name: string;
    location_type: 'warehouse' | 'shop' | 'both';
  };
  organization: {
    id: string;
    name: string;
  };
}

export interface CreateInventoryRequest {
  product_id: string;
  location_id: string;
  quantity: number;
  reorder_level: number;
}

export interface UpdateInventoryRequest {
  product_id?: string;
  location_id?: string;
  quantity?: number;
  reorder_level?: number;
}

export interface InventoryFilters {
  search?: string;
  product_id?: string;
  location_id?: string;
  low_stock?: boolean;
  page?: number;
  limit?: number;
}

export interface InventoryResponse {
  inventories: Inventory[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Inventory Adjustment types
export interface InventoryAdjustment {
  id: string;
  date: string;
  reason: string;
  description: string;
  status: 'DRAFT' | 'ADJUSTED';
  reference_number: string;
  type: 'Value' | 'Quantity';
  created_by: string;
  created_time: string;
  last_modified_by: string;
  last_modified_time: string;
  adjustment_items: InventoryAdjustmentItem[];
}

export interface InventoryAdjustmentItem {
  id: string;
  item_description: string;
  adjusted_value: number;
  inventory_adjustment_id: string;
}

export interface CreateInventoryAdjustmentRequest {
  reason: string;
  description: string;
  type: 'Value' | 'Quantity';
  status?: 'DRAFT' | 'ADJUSTED';
  adjustment_items: {
    item_description: string;
    adjusted_value: number;
  }[];
}

export interface UpdateInventoryAdjustmentRequest {
  reason?: string;
  description?: string;
  type?: 'Value' | 'Quantity';
  status?: 'DRAFT' | 'ADJUSTED';
  adjustment_items?: {
    id?: string;
    item_description: string;
    adjusted_value: number;
  }[];
}

export interface InventoryAdjustmentFilters {
  search?: string;
  status?: 'DRAFT' | 'ADJUSTED';
  type?: 'Value' | 'Quantity';
  date_from?: string;
  date_to?: string;
  page?: number;
  limit?: number;
}

export interface InventoryAdjustmentResponse {
  adjustments: InventoryAdjustment[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Location types
export interface CreateLocationRequest {
  name: string;
  address: string;
  contact_number: string;
  location_type: 'warehouse' | 'shop' | 'both';
}

export interface UpdateLocationRequest {
  name?: string;
  address?: string;
  contact_number?: string;
  location_type?: 'warehouse' | 'shop' | 'both';
}

export interface LocationFilters {
  search?: string;
  location_type?: 'warehouse' | 'shop' | 'both';
  page?: number;
  limit?: number;
}

export interface LocationResponse {
  locations: Location[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}