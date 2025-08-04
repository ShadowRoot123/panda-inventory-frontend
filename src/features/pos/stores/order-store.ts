import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import OrderService from '@/services/order-service';
import type {
  Order,
  OrderItem,
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderFilters,
  OrdersResponse,
} from '@/types/order';

interface OrderState {
  // State
  orders: Order[];
  currentOrder: Order | null;
  cartItems: OrderItem[];
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: string | null;
  filters: OrderFilters;
  selectedOrders: string[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };

  // Actions
  fetchOrders: (filters?: OrderFilters) => Promise<void>;
  fetchOrder: (id: string) => Promise<void>;
  createOrder: (data: CreateOrderRequest) => Promise<Order | null>;
  updateOrder: (id: string, data: UpdateOrderRequest) => Promise<Order | null>;
  deleteOrder: (id: string) => Promise<void>;
  deleteMultipleOrders: (ids: string[]) => Promise<void>;
  
  // Cart operations
  addToCart: (product: any, quantity: number, price: number) => void;
  removeFromCart: (productId: number) => void;
  updateCartItem: (productId: number, quantity: number) => void;
  clearCart: () => void;
  calculateCartTotal: () => number;
  
  // POS specific operations
  createPOSOrder: (customerInfo?: any) => Promise<Order | null>;
  completePOSOrder: (orderId: string, paymentStatus?: string) => Promise<Order | null>;
  processPayment: (orderId: string, paymentMethod: string, amount: number) => Promise<Order | null>;
  cancelOrder: (orderId: string, reason?: string) => Promise<Order | null>;
  refundOrder: (orderId: string, amount: number, reason?: string) => Promise<Order | null>;
  
  // Utility
  setFilters: (filters: OrderFilters) => void;
  clearError: () => void;
  setSelectedOrders: (ids: string[]) => void;
  selectAllOrders: () => void;
  clearSelection: () => void;
}

const initialState = {
  orders: [],
  currentOrder: null,
  cartItems: [],
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
  filters: {},
  selectedOrders: [],
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 0,
  },
};

export const useOrderStore = create<OrderState>()(devtools(
  (set, get) => ({
    ...initialState,

    fetchOrders: async (filters?: OrderFilters) => {
      set({ isLoading: true, error: null });
      try {
        const response = await OrderService.getOrders(filters);
        
        let orders: Order[] = [];
        let pagination = get().pagination;
        
        if (Array.isArray(response)) {
          orders = response;
        } else {
          orders = response.orders || [];
          pagination = {
            page: response.page || pagination.page,
            limit: response.limit || pagination.limit,
            total: response.total || orders.length,
            total_pages: response.total_pages || 1,
          };
        }
        
        set({
          orders,
          pagination,
          isLoading: false,
          filters: filters || {},
        });
      } catch (error: any) {
        set({
          error: error.message || 'Failed to fetch orders',
          isLoading: false,
        });
      }
    },

    fetchOrder: async (id: string) => {
      set({ isLoading: true, error: null });
      try {
        const order = await OrderService.getOrder(id);
        set({
          currentOrder: order,
          isLoading: false,
        });
      } catch (error: any) {
        set({
          error: error.message || 'Failed to fetch order',
          isLoading: false,
        });
      }
    },

    createOrder: async (data: CreateOrderRequest) => {
      set({ isCreating: true, error: null });
      try {
        const newOrder = await OrderService.createOrder(data);
        set((state) => ({
          orders: [newOrder, ...state.orders],
          isCreating: false,
        }));
        return newOrder;
      } catch (error: any) {
        set({
          error: error.message || 'Failed to create order',
          isCreating: false,
        });
        return null;
      }
    },

    updateOrder: async (id: string, data: UpdateOrderRequest) => {
      set({ isUpdating: true, error: null });
      try {
        const updatedOrder = await OrderService.updateOrder(id, data);
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id.toString() === id ? updatedOrder : order
          ),
          currentOrder: state.currentOrder?.id.toString() === id ? updatedOrder : state.currentOrder,
          isUpdating: false,
        }));
        return updatedOrder;
      } catch (error: any) {
        set({
          error: error.message || 'Failed to update order',
          isUpdating: false,
        });
        return null;
      }
    },

    deleteOrder: async (id: string) => {
      set({ isDeleting: true, error: null });
      try {
        await OrderService.deleteOrder(id);
        set((state) => ({
          orders: state.orders.filter((order) => order.id.toString() !== id),
          currentOrder: state.currentOrder?.id.toString() === id ? null : state.currentOrder,
          selectedOrders: state.selectedOrders.filter((selectedId) => selectedId !== id),
          isDeleting: false,
        }));
      } catch (error: any) {
        set({
          error: error.message || 'Failed to delete order',
          isDeleting: false,
        });
      }
    },

    deleteMultipleOrders: async (ids: string[]) => {
      set({ isDeleting: true, error: null });
      try {
        await Promise.all(ids.map(id => OrderService.deleteOrder(id)));
        set((state) => ({
          orders: state.orders.filter((order) => !ids.includes(order.id.toString())),
          selectedOrders: [],
          isDeleting: false,
        }));
      } catch (error: any) {
        set({
          error: error.message || 'Failed to delete orders',
          isDeleting: false,
        });
      }
    },

    // Cart operations
    addToCart: (product: any, quantity: number, price: number) => {
      set((state) => {
        const existingItem = state.cartItems.find(item => item.product_id === product.id);
        
        if (existingItem) {
          return {
            cartItems: state.cartItems.map(item =>
              item.product_id === product.id
                ? {
                    ...item,
                    quantity: item.quantity + quantity,
                    line_total: (item.quantity + quantity) * price,
                  }
                : item
            ),
          };
        } else {
          const newItem: OrderItem = {
            id: Date.now(), // temporary ID
            order_id: 0, // will be set when order is created
            product_id: product.id,
            quantity,
            price_at_sale: price,
            cost_price_at_sale: product.cost_price || 0,
            discount: 0,
            line_total: quantity * price,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            product: {
              id: product.id,
              name: product.name,
              sku: product.sku,
              price: product.price,
            },
          };
          
          return {
            cartItems: [...state.cartItems, newItem],
          };
        }
      });
    },

    removeFromCart: (productId: number) => {
      set((state) => ({
        cartItems: state.cartItems.filter(item => item.product_id !== productId),
      }));
    },

    updateCartItem: (productId: number, quantity: number) => {
      set((state) => ({
        cartItems: state.cartItems.map(item =>
          item.product_id === productId
            ? {
                ...item,
                quantity,
                line_total: quantity * item.price_at_sale,
              }
            : item
        ),
      }));
    },

    clearCart: () => {
      set({ cartItems: [] });
    },

    calculateCartTotal: () => {
      const { cartItems } = get();
      return cartItems.reduce((total, item) => total + item.line_total, 0);
    },

    // POS specific operations
    createPOSOrder: async (customerInfo?: any) => {
      const { cartItems, calculateCartTotal } = get();
      
      if (cartItems.length === 0) {
        set({ error: 'Cart is empty' });
        return null;
      }
      
      const orderData: CreateOrderRequest = {
        order_type: 'POS',
        order_date: new Date().toISOString(),
        total_amount: calculateCartTotal(),
        discount: 0,
        order_status: 'DRAFT',
        payment_status: 'PENDING',
        notes: '',
        customer_id: customerInfo?.id,
        order_items: cartItems.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price_at_sale: item.price_at_sale,
          cost_price_at_sale: item.cost_price_at_sale,
          discount: item.discount,
          line_total: item.line_total,
        })),
      };
      
      const order = await get().createOrder(orderData);
      if (order) {
        get().clearCart();
      }
      return order;
    },

    completePOSOrder: async (orderId: string, paymentStatus: string = 'PAID') => {
      try {
        set({ isUpdating: true, error: null });
        const order = await OrderService.completePOSOrder(orderId, paymentStatus);
        
        // Update the order in the orders list if it exists
        const { orders } = get();
        const updatedOrders = orders.map(o => o.id.toString() === orderId ? order : o);
        set({ orders: updatedOrders, isUpdating: false });
        
        return order;
      } catch (error: any) {
        set({ 
          error: error.message || 'Failed to complete order',
          isUpdating: false 
        });
        return null;
      }
    },

    processPayment: async (orderId: string, paymentMethod: string, amount: number) => {
      try {
        set({ isUpdating: true, error: null });
        const order = await OrderService.processPayment(orderId, paymentMethod, amount);
        
        // Update the order in the orders list if it exists
        const { orders } = get();
        const updatedOrders = orders.map(o => o.id.toString() === orderId ? order : o);
        set({ orders: updatedOrders, isUpdating: false });
        
        return order;
      } catch (error: any) {
        set({ 
          error: error.message || 'Failed to process payment',
          isUpdating: false 
        });
        return null;
      }
    },

    cancelOrder: async (orderId: string, reason?: string) => {
      try {
        set({ isUpdating: true, error: null });
        const order = await OrderService.cancelOrder(orderId, reason);
        
        // Update the order in the orders list if it exists
        const { orders } = get();
        const updatedOrders = orders.map(o => o.id.toString() === orderId ? order : o);
        set({ orders: updatedOrders, isUpdating: false });
        
        return order;
      } catch (error: any) {
        set({ 
          error: error.message || 'Failed to cancel order',
          isUpdating: false 
        });
        return null;
      }
    },

    refundOrder: async (orderId: string, amount: number, reason?: string) => {
      try {
        set({ isUpdating: true, error: null });
        const order = await OrderService.refundOrder(orderId, amount, reason);
        
        // Update the order in the orders list if it exists
        const { orders } = get();
        const updatedOrders = orders.map(o => o.id.toString() === orderId ? order : o);
        set({ orders: updatedOrders, isUpdating: false });
        
        return order;
      } catch (error: any) {
        set({ 
          error: error.message || 'Failed to process refund',
          isUpdating: false 
        });
        return null;
      }
    },

    // Utility functions
    setFilters: (filters: OrderFilters) => {
      set({ filters });
    },

    clearError: () => {
      set({ error: null });
    },

    setSelectedOrders: (ids: string[]) => {
      set({ selectedOrders: ids });
    },

    selectAllOrders: () => {
      const { orders } = get();
      set({ selectedOrders: orders.map(order => order.id.toString()) });
    },

    clearSelection: () => {
      set({ selectedOrders: [] });
    },
  }),
  { name: 'order-store' }
));

// Selector hooks
export const useOrders = () => useOrderStore((state) => state.orders);
export const useCurrentOrder = () => useOrderStore((state) => state.currentOrder);
export const useCartItems = () => useOrderStore((state) => state.cartItems);
export const useOrderLoading = () => useOrderStore((state) => state.isLoading);
export const useOrderCreating = () => useOrderStore((state) => state.isCreating);
export const useOrderUpdating = () => useOrderStore((state) => state.isUpdating);
export const useOrderDeleting = () => useOrderStore((state) => state.isDeleting);
export const useOrderError = () => useOrderStore((state) => state.error);
export const useOrderFilters = () => useOrderStore((state) => state.filters);
export const useSelectedOrders = () => useOrderStore((state) => state.selectedOrders);
export const useOrderPagination = () => useOrderStore((state) => state.pagination);
export const useCartTotal = () => useOrderStore((state) => state.calculateCartTotal());