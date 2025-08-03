import api from '@/lib/api';
import type { CreateInventoryRequest } from '@/types/inventory';
import type { UpdateInventoryRequest } from '@/types/inventory';

// Generic type for API service
type Entity = {
  id: string | number;
  [key: string]: any;
};

// Base API service for CRUD operations
export default class ApiService<T extends Entity> {
  static get<T>(url: string): import("../types/inventory").InventoryResponse | import("../types/inventory").Inventory[] | PromiseLike<import("../types/inventory").InventoryResponse | import("../types/inventory").Inventory[]> {
    throw new Error('Method not implemented.');
  }
  static post<T>(arg0: string, arg1: { inventory: CreateInventoryRequest; }): import("../types/inventory").Inventory | PromiseLike<import("../types/inventory").Inventory> {
    throw new Error('Method not implemented.');
  }
  static put<T>(arg0: string, arg1: { inventory: UpdateInventoryRequest; }): import("../types/inventory").Inventory | PromiseLike<import("../types/inventory").Inventory> {
    throw new Error('Method not implemented.');
  }
  static delete(arg0: string): void | PromiseLike<void> {
    throw new Error('Method not implemented.');
  }
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  // Get all entities
  async getAll(params?: Record<string, any>): Promise<T[]> {
    try {
      const response = await api.get<T[]>(this.endpoint, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Get entity by ID
  async getById(id: string | number): Promise<T> {
    try {
      const response = await api.get<T>(`${this.endpoint}/${id}`);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Create new entity
  async create(data: Omit<T, 'id'>): Promise<T> {
    try {
      const response = await api.post<T>(this.endpoint, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Update entity
  async update(id: string | number, data: Partial<T>): Promise<T> {
    try {
      const response = await api.put<T>(`${this.endpoint}/${id}`, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Delete entity
  async delete(id: string | number): Promise<void> {
    try {
      await api.delete(`${this.endpoint}/${id}`);
    } catch (error) {
      throw error;
    }
  }

  // Custom endpoint call
  async custom<R>(method: 'get' | 'post' | 'put' | 'delete', path: string, data?: any): Promise<R> {
    try {
      const url = `${this.endpoint}/${path}`;
      let response;

      switch (method) {
        case 'get':
          response = await api.get<R>(url, { params: data });
          break;
        case 'post':
          response = await api.post<R>(url, data);
          break;
        case 'put':
          response = await api.put<R>(url, data);
          break;
        case 'delete':
          response = await api.delete<R>(url, { data });
          break;
      }

      return response.data;
    } catch (error) {
      throw error;
    }
  }
}