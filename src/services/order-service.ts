import  api  from '@/lib/api';
import type { AxiosResponse } from 'axios';
import type { Order, OrderItem, CreateOrderRequest, CreateOrderItemRequest, OrderFilters, OrdersResponse } from '@/types/order';

class OrderService {

  static async getAll(organizationId: number): Promise<Order[]> {
    const response: AxiosResponse<Order[]> = await api.get(`/organizations/${organizationId}/orders`);
    return response.data;
  }

  static async getById(organizationId: number, orderId: number): Promise<Order> {
    const response: AxiosResponse<Order> = await api.get(`/organizations/${organizationId}/orders/${orderId}`);
    return response.data;
  }

  static async create(organizationId: number, orderData: CreateOrderRequest): Promise<Order> {
    const response: AxiosResponse<Order> = await api.post(`/organizations/${organizationId}/orders`, {
      order: orderData
    });
    return response.data;
  }

  static async update(organizationId: number, orderId: number, orderData: Partial<CreateOrderRequest>): Promise<Order> {
    const response: AxiosResponse<Order> = await api.patch(`/organizations/${organizationId}/orders/${orderId}`, {
      order: orderData
    });
    return response.data;
  }

  static async delete(organizationId: number, orderId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/orders/${orderId}`);
    return true;
  }

  // Alias methods to match store expectations
  static async createOrder(orderData: CreateOrderRequest): Promise<Order> {
    // For POS orders, we'll use a default organization ID or get it from the order data
    const organizationId = orderData.organization_id || 1; // You may need to adjust this
    return this.create(organizationId, orderData);
  }

  static async getOrder(id: string): Promise<Order> {
    // For POS orders, we'll use a default organization ID
    const organizationId = 1; // You may need to adjust this
    return this.getById(organizationId, parseInt(id));
  }

  static async getOrders(filters?: OrderFilters): Promise<Order[] | OrdersResponse> {
    // For POS orders, we'll use a default organization ID
    const organizationId = 1; // You may need to adjust this
    return this.getAll(organizationId);
  }

  // POS specific methods
  static async completePOSOrder(orderId: string, paymentStatus: string = 'PAID'): Promise<Order> {
    const response: AxiosResponse<Order> = await api.patch(`/orders/${orderId}/complete`, {
      payment_status: paymentStatus,
      order_status: 'CONFIRMED'
    });
    return response.data;
  }

  static async processPayment(orderId: string, paymentMethod: string, amount: number): Promise<Order> {
    const response: AxiosResponse<Order> = await api.post(`/orders/${orderId}/payment`, {
      payment_method: paymentMethod,
      amount: amount,
      payment_status: 'PAID'
    });
    return response.data;
  }

  static async cancelOrder(orderId: string, reason?: string): Promise<Order> {
    const response: AxiosResponse<Order> = await api.patch(`/orders/${orderId}/cancel`, {
      order_status: 'CANCELLED',
      notes: reason
    });
    return response.data;
  }

  static async refundOrder(orderId: string, amount: number, reason?: string): Promise<Order> {
    const response: AxiosResponse<Order> = await api.post(`/orders/${orderId}/refund`, {
      refund_amount: amount,
      payment_status: 'REFUNDED',
      notes: reason
    });
    return response.data;
  }

}

// Order Item Service
export class OrderItemService {
  static async getAll(organizationId: number, orderId: number): Promise<OrderItem[]> {
    const response: AxiosResponse<OrderItem[]> = await api.get(`/organizations/${organizationId}/orders/${orderId}/order_items`);
    return response.data;
  }

  static async getById(organizationId: number, orderId: number, orderItemId: number): Promise<OrderItem> {
    const response: AxiosResponse<OrderItem> = await api.get(`/organizations/${organizationId}/orders/${orderId}/order_items/${orderItemId}`);
    return response.data;
  }

  static async create(organizationId: number, orderId: number, orderItemData: CreateOrderItemRequest): Promise<OrderItem> {
    const response: AxiosResponse<OrderItem> = await api.post(`/organizations/${organizationId}/orders/${orderId}/order_items`, {
      order_item: orderItemData
    });
    return response.data;
  }

  static async update(organizationId: number, orderId: number, orderItemId: number, orderItemData: Partial<CreateOrderItemRequest>): Promise<OrderItem> {
    const response: AxiosResponse<OrderItem> = await api.patch(`/organizations/${organizationId}/orders/${orderId}/order_items/${orderItemId}`, {
      order_item: orderItemData
    });
    return response.data;
  }

  static async delete(organizationId: number, orderId: number, orderItemId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/orders/${orderId}/order_items/${orderItemId}`);
    return true;
  }
}

export default OrderService;