// Order types based on the Ethiopian business schema

export interface Order {
  id: number;
  order_type: string;
  customer_id?: number;
  business_customer_id?: number;
  supplier_id?: number;
  agent_id?: number;
  sales_channel_id?: number;
  order_date: string;
  total_amount: number;
  discount: number;
  order_status: string;
  payment_status: string;
  notes?: string;
  created_by_id: number;
  organization_id: number;
  created_at: string;
  updated_at: string;
  
  // Related entities
  customer?: {
    id: number;
    name: string;
  };
  business_customer?: {
    id: number;
    company_name: string;
  };
  supplier?: {
    id: number;
    name: string;
  };
  agent?: {
    id: number;
    name: string;
  };
  created_by_user?: {
    id: number;
    name: string;
    email: string;
  };
  organization?: {
    id: number;
    name: string;
  };
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  price_at_sale: number;
  cost_price_at_sale: number;
  discount: number;
  line_total: number;
  created_at: string;
  updated_at: string;
  
  // Related product info
  product?: {
    id: number;
    name: string;
    sku: string;
    price: number;
  };
}

export interface CreateOrderRequest {
  order_type: string;
  customer_id?: number;
  business_customer_id?: number;
  supplier_id?: number;
  agent_id?: number;
  sales_channel_id?: number;
  order_date: string;
  total_amount: number;
  discount: number;
  order_status: string;
  payment_status: string;
  notes?: string;
  order_items: CreateOrderItemRequest[];
}

export interface CreateOrderItemRequest {
  product_id: number;
  quantity: number;
  price_at_sale: number;
  cost_price_at_sale: number;
  discount: number;
  line_total: number;
}

export interface UpdateOrderRequest {
  order_type?: string;
  customer_id?: number;
  business_customer_id?: number;
  supplier_id?: number;
  agent_id?: number;
  sales_channel_id?: number;
  order_date?: string;
  total_amount?: number;
  discount?: number;
  order_status?: string;
  payment_status?: string;
  notes?: string;
}

export interface UpdateOrderItemRequest {
  product_id?: number;
  quantity?: number;
  price_at_sale?: number;
  cost_price_at_sale?: number;
  discount?: number;
  line_total?: number;
}

export interface OrderFilters {
  order_type?: string;
  order_status?: string;
  payment_status?: string;
  customer_id?: number;
  business_customer_id?: number;
  supplier_id?: number;
  agent_id?: number;
  sales_channel_id?: number;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface OrdersResponse {
  orders: Order[];
  page: number;
  limit: number;
  total: number;
  total_pages: number;
}

// Order status constants
export const ORDER_STATUSES = {
  DRAFT: 'DRAFT',
  CONFIRMED: 'CONFIRMED',
  DELIVERED: 'DELIVERED',
  CANCELLED: 'CANCELLED',
} as const;

export const PAYMENT_STATUSES = {
  PENDING: 'PENDING',
  PAID: 'PAID',
  PARTIAL: 'PARTIAL',
  REFUNDED: 'REFUNDED',
} as const;

export const ORDER_TYPES = {
  POS: 'POS',
  ONLINE: 'ONLINE',
  B2B: 'B2B',
  AGENT: 'AGENT',
  PURCHASE: 'PURCHASE',
} as const;

export type OrderStatus = typeof ORDER_STATUSES[keyof typeof ORDER_STATUSES];
export type PaymentStatus = typeof PAYMENT_STATUSES[keyof typeof PAYMENT_STATUSES];
export type OrderType = typeof ORDER_TYPES[keyof typeof ORDER_TYPES];