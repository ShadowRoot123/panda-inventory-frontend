import apiService from './api-service';
import type {
  Order,
  OrderItem,
  CreateOrderRequest,
  UpdateOrderRequest,
  CreateOrderItemRequest,
  UpdateOrderItemRequest,
  OrderFilters,
  OrdersResponse,
} from '@/types/order';

class OrderService {
  private getOrgId(): string {
    // Get organization ID from auth context or local storage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.organization_id || '1'; // fallback for development
  }

  // Order CRUD operations
  async getOrders(filters?: OrderFilters): Promise<Order[] | OrdersResponse> {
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
    const url = `/organizations/${orgId}/orders${queryString ? `?${queryString}` : ''}`;
    
    return apiService.get<Order[] | OrdersResponse>(url);
  }

  async getOrder(id: string): Promise<Order> {
    const orgId = this.getOrgId();
    return apiService.get<Order>(`/organizations/${orgId}/orders/${id}`);
  }

  async createOrder(data: CreateOrderRequest): Promise<Order> {
    const orgId = this.getOrgId();
    return apiService.post<Order>(`/organizations/${orgId}/orders`, {
      order: data
    });
  }

  async updateOrder(id: string, data: UpdateOrderRequest): Promise<Order> {
    const orgId = this.getOrgId();
    return apiService.put<Order>(`/organizations/${orgId}/orders/${id}`, {
      order: data
    });
  }

  async deleteOrder(id: string): Promise<void> {
    const orgId = this.getOrgId();
    return apiService.delete(`/organizations/${orgId}/orders/${id}`);
  }

  // Order Items CRUD operations
  async getOrderItems(orderId: string): Promise<OrderItem[]> {
    const orgId = this.getOrgId();
    return apiService.get<OrderItem[]>(`/organizations/${orgId}/orders/${orderId}/order_items`);
  }

  async getOrderItem(orderId: string, itemId: string): Promise<OrderItem> {
    const orgId = this.getOrgId();
    return apiService.get<OrderItem>(`/organizations/${orgId}/orders/${orderId}/order_items/${itemId}`);
  }

  async createOrderItem(orderId: string, data: CreateOrderItemRequest): Promise<OrderItem> {
    const orgId = this.getOrgId();
    return apiService.post<OrderItem>(`/organizations/${orgId}/orders/${orderId}/order_items`, {
      order_item: data
    });
  }

  async updateOrderItem(orderId: string, itemId: string, data: UpdateOrderItemRequest): Promise<OrderItem> {
    const orgId = this.getOrgId();
    return apiService.put<OrderItem>(`/organizations/${orgId}/orders/${orderId}/order_items/${itemId}`, {
      order_item: data
    });
  }

  async deleteOrderItem(orderId: string, itemId: string): Promise<void> {
    const orgId = this.getOrgId();
    return apiService.delete(`/organizations/${orgId}/orders/${orderId}/order_items/${itemId}`);
  }

  // POS specific operations
  async createPOSOrder(data: CreateOrderRequest): Promise<Order> {
    const posData = {
      ...data,
      order_type: 'POS',
      order_date: new Date().toISOString(),
    };
    return this.createOrder(posData);
  }

  async completePOSOrder(id: string, paymentStatus: string = 'PAID'): Promise<Order> {
    return this.updateOrder(id, {
      order_status: 'CONFIRMED',
      payment_status: paymentStatus,
    });
  }

  // Search operations
  async searchOrders(query: string): Promise<Order[]> {
    return this.getOrders({ search: query }) as Promise<Order[]>;
  }

  // Statistics
  async getOrderStats(dateFrom?: string, dateTo?: string): Promise<{
    total_orders: number;
    total_revenue: number;
    avg_order_value: number;
    orders_by_status: Record<string, number>;
  }> {
    const orgId = this.getOrgId();
    const params = new URLSearchParams();
    
    if (dateFrom) params.append('date_from', dateFrom);
    if (dateTo) params.append('date_to', dateTo);
    
    const queryString = params.toString();
    const url = `/organizations/${orgId}/orders/stats${queryString ? `?${queryString}` : ''}`;
    
    return apiService.get(url);
  }
}

export default new OrderService();