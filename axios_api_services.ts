// Panda Inventory API Services using Axios (TypeScript)
// This file provides ready-to-use API service classes with TypeScript support

import axios, { AxiosInstance, AxiosResponse } from 'axios';

// Type definitions
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
}

interface RegisterRequest {
  organization: {
    name: string;
  };
  user: {
    name: string;
    email: string;
    password: string;
  };
  warehouse_address?: string;
  warehouse_contact?: string;
  shop_address?: string;
  shop_contact?: string;
}

interface RegisterResponse {
  message: string;
  token: string;
  user: User;
  organization: Organization;
  locations: Location[];
}

interface Organization {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface Product {
  id: number;
  name: string;
  sku: string;
  price: number;
  description?: string;
  brand?: string;
  size?: string;
  unit?: string;
  cost_price?: number;
  image_uri?: string;
  product_group_id?: number;
  variant_type?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface ProductCreateRequest {
  name: string;
  sku: string;
  price: number;
  description?: string;
  brand?: string;
  size?: string;
  unit?: string;
  cost_price?: number;
  image_uri?: string;
  product_group_id?: number;
  variant_type?: string;
}

interface Order {
  id: number;
  customer_id?: number;
  status?: string;
  total_amount?: number;
  order_date?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface OrderCreateRequest {
  customer_id?: number;
  status?: string;
  total_amount?: number;
  order_date?: string;
}

interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  created_at: string;
  updated_at: string;
}

interface OrderItemCreateRequest {
  product_id: number;
  quantity: number;
  unit_price: number;
}

interface Customer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface CustomerCreateRequest {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface Inventory {
  id: number;
  product_id: number;
  location_id: number;
  quantity: number;
  reorder_level?: number;
  max_stock_level?: number;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface InventoryCreateRequest {
  product_id: number;
  location_id: number;
  quantity: number;
  reorder_level?: number;
  max_stock_level?: number;
}

interface Location {
  id: number;
  name: string;
  location_type: string;
  address: string;
  contact_number?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface LocationCreateRequest {
  name: string;
  location_type: string;
  address: string;
  contact_number?: string;
}

interface Category {
  id: number;
  name: string;
  description?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface CategoryCreateRequest {
  name: string;
  description?: string;
}

interface Supplier {
  id: number;
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface SupplierCreateRequest {
  name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface ProductGroup {
  id: number;
  name: string;
  description?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface ProductGroupCreateRequest {
  name: string;
  description?: string;
}

interface BusinessCustomer {
  id: number;
  company_name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  tax_id?: string;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface BusinessCustomerCreateRequest {
  company_name: string;
  contact_person?: string;
  email?: string;
  phone?: string;
  address?: string;
  tax_id?: string;
}

interface Agent {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  commission_rate?: number;
  organization_id: number;
  created_at: string;
  updated_at: string;
}

interface AgentCreateRequest {
  name: string;
  email?: string;
  phone?: string;
  commission_rate?: number;
}

interface Cart {
  id: number;
  customer_id?: number;
  status?: string;
  created_at: string;
  updated_at: string;
}

interface CartCreateRequest {
  customer_id?: number;
  status?: string;
}

interface RetailCustomer {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  created_at: string;
  updated_at: string;
}

interface RetailCustomerCreateRequest {
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface ApiError {
  error: string;
  [key: string]: any;
}

interface PaginationParams {
  page?: number;
  limit?: number;
}

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';

// Create axios instance with base configuration
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000 // 10 seconds timeout
});

// Request interceptor to add authentication token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for global error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem('authToken');
      sessionStorage.removeItem('authToken');
      // You can customize this redirect based on your routing setup
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    
    // Log error for debugging
    console.error('API Error:', {
      status: error.response?.status,
      data: error.response?.data,
      url: error.config?.url,
      method: error.config?.method
    });
    
    return Promise.reject(error);
  }
);

// Authentication Service
export class AuthService {
  /**
   * Login user and store JWT token
   */
  static async login(email: string, password: string): Promise<LoginResponse> {
    try {
      const response: AxiosResponse<LoginResponse> = await api.post('/login', { email, password });
      const { token } = response.data;
      localStorage.setItem('authToken', token);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { error: error.message };
    }
  }

  /**
   * Register new organization and user
   */
  static async register(
    organizationData: { name: string },
    userData: { name: string; email: string; password: string },
    locationData: {
      warehouse_address?: string;
      warehouse_contact?: string;
      shop_address?: string;
      shop_contact?: string;
    } = {}
  ): Promise<RegisterResponse> {
    try {
      const response: AxiosResponse<RegisterResponse> = await api.post('/register', {
        organization: organizationData,
        user: userData,
        warehouse_address: locationData.warehouse_address,
        warehouse_contact: locationData.warehouse_contact,
        shop_address: locationData.shop_address,
        shop_contact: locationData.shop_contact
      });
      const { token } = response.data;
      localStorage.setItem('authToken', token);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { error: error.message };
    }
  }

  /**
   * Logout user and clear token
   */
  static logout(): void {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
  }

  /**
   * Check if user is authenticated
   */
  static isAuthenticated(): boolean {
    return !!(localStorage.getItem('authToken') || sessionStorage.getItem('authToken'));
  }
}

// Organization Service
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

// Product Service
export class ProductService {
  /**
   * Get all products for an organization
   */
  static async getAll(organizationId: number, params: PaginationParams = {}): Promise<Product[]> {
    const response: AxiosResponse<Product[]> = await api.get(`/organizations/${organizationId}/products`, {
      params
    });
    return response.data;
  }

  static async getById(organizationId: number, productId: number): Promise<Product> {
    const response: AxiosResponse<Product> = await api.get(`/organizations/${organizationId}/products/${productId}`);
    return response.data;
  }

  static async create(organizationId: number, productData: ProductCreateRequest): Promise<Product> {
    const response: AxiosResponse<Product> = await api.post(`/organizations/${organizationId}/products`, {
      product: productData
    });
    return response.data;
  }

  static async update(organizationId: number, productId: number, productData: Partial<ProductCreateRequest>): Promise<Product> {
    const response: AxiosResponse<Product> = await api.patch(`/organizations/${organizationId}/products/${productId}`, {
      product: productData
    });
    return response.data;
  }

  static async delete(organizationId: number, productId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/products/${productId}`);
    return true;
  }
}

// Order Service
export class OrderService {
  static async getAll(organizationId: number): Promise<Order[]> {
    const response: AxiosResponse<Order[]> = await api.get(`/organizations/${organizationId}/orders`);
    return response.data;
  }

  static async getById(organizationId: number, orderId: number): Promise<Order> {
    const response: AxiosResponse<Order> = await api.get(`/organizations/${organizationId}/orders/${orderId}`);
    return response.data;
  }

  static async create(organizationId: number, orderData: OrderCreateRequest): Promise<Order> {
    const response: AxiosResponse<Order> = await api.post(`/organizations/${organizationId}/orders`, {
      order: orderData
    });
    return response.data;
  }

  static async update(organizationId: number, orderId: number, orderData: Partial<OrderCreateRequest>): Promise<Order> {
    const response: AxiosResponse<Order> = await api.patch(`/organizations/${organizationId}/orders/${orderId}`, {
      order: orderData
    });
    return response.data;
  }

  static async delete(organizationId: number, orderId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/orders/${orderId}`);
    return true;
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

  static async create(organizationId: number, orderId: number, orderItemData: OrderItemCreateRequest): Promise<OrderItem> {
    const response: AxiosResponse<OrderItem> = await api.post(`/organizations/${organizationId}/orders/${orderId}/order_items`, {
      order_item: orderItemData
    });
    return response.data;
  }

  static async update(organizationId: number, orderId: number, orderItemId: number, orderItemData: Partial<OrderItemCreateRequest>): Promise<OrderItem> {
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

// User Service
export class UserService {
  static async getAll(organizationId: number): Promise<User[]> {
    const response: AxiosResponse<User[]> = await api.get(`/organizations/${organizationId}/users`);
    return response.data;
  }

  static async getById(organizationId: number, userId: number): Promise<User> {
    const response: AxiosResponse<User> = await api.get(`/organizations/${organizationId}/users/${userId}`);
    return response.data;
  }

  static async create(organizationId: number, userData: { name: string; email: string; password: string; role?: string; status?: string }): Promise<User> {
    const response: AxiosResponse<User> = await api.post(`/organizations/${organizationId}/users`, {
      user: userData
    });
    return response.data;
  }

  static async update(organizationId: number, userId: number, userData: Partial<{ name: string; email: string; password: string; role: string; status: string }>): Promise<User> {
    const response: AxiosResponse<User> = await api.patch(`/organizations/${organizationId}/users/${userId}`, {
      user: userData
    });
    return response.data;
  }

  static async delete(organizationId: number, userId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/users/${userId}`);
    return true;
  }
}

// Customer Service
export class CustomerService {
  static async getAll(organizationId: number): Promise<Customer[]> {
    const response: AxiosResponse<Customer[]> = await api.get(`/organizations/${organizationId}/customers`);
    return response.data;
  }

  static async getById(organizationId: number, customerId: number): Promise<Customer> {
    const response: AxiosResponse<Customer> = await api.get(`/organizations/${organizationId}/customers/${customerId}`);
    return response.data;
  }

  static async create(organizationId: number, customerData: CustomerCreateRequest): Promise<Customer> {
    const response: AxiosResponse<Customer> = await api.post(`/organizations/${organizationId}/customers`, {
      customer: customerData
    });
    return response.data;
  }

  static async update(organizationId: number, customerId: number, customerData: Partial<CustomerCreateRequest>): Promise<Customer> {
    const response: AxiosResponse<Customer> = await api.patch(`/organizations/${organizationId}/customers/${customerId}`, {
      customer: customerData
    });
    return response.data;
  }

  static async delete(organizationId: number, customerId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/customers/${customerId}`);
    return true;
  }
}

// Inventory Service
export class InventoryService {
  static async getAll(organizationId: number): Promise<Inventory[]> {
    const response: AxiosResponse<Inventory[]> = await api.get(`/organizations/${organizationId}/inventories`);
    return response.data;
  }

  static async getById(organizationId: number, inventoryId: number): Promise<Inventory> {
    const response: AxiosResponse<Inventory> = await api.get(`/organizations/${organizationId}/inventories/${inventoryId}`);
    return response.data;
  }

  static async create(organizationId: number, inventoryData: InventoryCreateRequest): Promise<Inventory> {
    const response: AxiosResponse<Inventory> = await api.post(`/organizations/${organizationId}/inventories`, {
      inventory: inventoryData
    });
    return response.data;
  }

  static async update(organizationId: number, inventoryId: number, inventoryData: Partial<InventoryCreateRequest>): Promise<Inventory> {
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

// Location Service
export class LocationService {
  static async getAll(organizationId: number): Promise<Location[]> {
    const response: AxiosResponse<Location[]> = await api.get(`/organizations/${organizationId}/locations`);
    return response.data;
  }

  static async getById(organizationId: number, locationId: number): Promise<Location> {
    const response: AxiosResponse<Location> = await api.get(`/organizations/${organizationId}/locations/${locationId}`);
    return response.data;
  }

  static async create(organizationId: number, locationData: LocationCreateRequest): Promise<Location> {
    const response: AxiosResponse<Location> = await api.post(`/organizations/${organizationId}/locations`, {
      location: locationData
    });
    return response.data;
  }

  static async update(organizationId: number, locationId: number, locationData: Partial<LocationCreateRequest>): Promise<Location> {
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

// Category Service
export class CategoryService {
  static async getAll(organizationId: number): Promise<Category[]> {
    const response: AxiosResponse<Category[]> = await api.get(`/organizations/${organizationId}/categories`);
    return response.data;
  }

  static async getById(organizationId: number, categoryId: number): Promise<Category> {
    const response: AxiosResponse<Category> = await api.get(`/organizations/${organizationId}/categories/${categoryId}`);
    return response.data;
  }

  static async create(organizationId: number, categoryData: CategoryCreateRequest): Promise<Category> {
    const response: AxiosResponse<Category> = await api.post(`/organizations/${organizationId}/categories`, {
      category: categoryData
    });
    return response.data;
  }

  static async update(organizationId: number, categoryId: number, categoryData: Partial<CategoryCreateRequest>): Promise<Category> {
    const response: AxiosResponse<Category> = await api.patch(`/organizations/${organizationId}/categories/${categoryId}`, {
      category: categoryData
    });
    return response.data;
  }

  static async delete(organizationId: number, categoryId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/categories/${categoryId}`);
    return true;
  }
}

// Supplier Service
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

// Product Group Service
export class ProductGroupService {
  static async getAll(organizationId: number): Promise<ProductGroup[]> {
    const response: AxiosResponse<ProductGroup[]> = await api.get(`/organizations/${organizationId}/product_groups`);
    return response.data;
  }

  static async getById(organizationId: number, productGroupId: number): Promise<ProductGroup> {
    const response: AxiosResponse<ProductGroup> = await api.get(`/organizations/${organizationId}/product_groups/${productGroupId}`);
    return response.data;
  }

  static async create(organizationId: number, productGroupData: ProductGroupCreateRequest): Promise<ProductGroup> {
    const response: AxiosResponse<ProductGroup> = await api.post(`/organizations/${organizationId}/product_groups`, {
      product_group: productGroupData
    });
    return response.data;
  }

  static async update(organizationId: number, productGroupId: number, productGroupData: Partial<ProductGroupCreateRequest>): Promise<ProductGroup> {
    const response: AxiosResponse<ProductGroup> = await api.patch(`/organizations/${organizationId}/product_groups/${productGroupId}`, {
      product_group: productGroupData
    });
    return response.data;
  }

  static async delete(organizationId: number, productGroupId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/product_groups/${productGroupId}`);
    return true;
  }
}

// Business Customer Service
export class BusinessCustomerService {
  static async getAll(organizationId: number): Promise<BusinessCustomer[]> {
    const response: AxiosResponse<BusinessCustomer[]> = await api.get(`/organizations/${organizationId}/business_customers`);
    return response.data;
  }

  static async getById(organizationId: number, businessCustomerId: number): Promise<BusinessCustomer> {
    const response: AxiosResponse<BusinessCustomer> = await api.get(`/organizations/${organizationId}/business_customers/${businessCustomerId}`);
    return response.data;
  }

  static async create(organizationId: number, businessCustomerData: BusinessCustomerCreateRequest): Promise<BusinessCustomer> {
    const response: AxiosResponse<BusinessCustomer> = await api.post(`/organizations/${organizationId}/business_customers`, {
      business_customer: businessCustomerData
    });
    return response.data;
  }

  static async update(organizationId: number, businessCustomerId: number, businessCustomerData: Partial<BusinessCustomerCreateRequest>): Promise<BusinessCustomer> {
    const response: AxiosResponse<BusinessCustomer> = await api.patch(`/organizations/${organizationId}/business_customers/${businessCustomerId}`, {
      business_customer: businessCustomerData
    });
    return response.data;
  }

  static async delete(organizationId: number, businessCustomerId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/business_customers/${businessCustomerId}`);
    return true;
  }
}

// Agent Service
export class AgentService {
  static async getAll(organizationId: number): Promise<Agent[]> {
    const response: AxiosResponse<Agent[]> = await api.get(`/organizations/${organizationId}/agents`);
    return response.data;
  }

  static async getById(organizationId: number, agentId: number): Promise<Agent> {
    const response: AxiosResponse<Agent> = await api.get(`/organizations/${organizationId}/agents/${agentId}`);
    return response.data;
  }

  static async create(organizationId: number, agentData: AgentCreateRequest): Promise<Agent> {
    const response: AxiosResponse<Agent> = await api.post(`/organizations/${organizationId}/agents`, {
      agent: agentData
    });
    return response.data;
  }

  static async update(organizationId: number, agentId: number, agentData: Partial<AgentCreateRequest>): Promise<Agent> {
    const response: AxiosResponse<Agent> = await api.patch(`/organizations/${organizationId}/agents/${agentId}`, {
      agent: agentData
    });
    return response.data;
  }

  static async delete(organizationId: number, agentId: number): Promise<boolean> {
    await api.delete(`/organizations/${organizationId}/agents/${agentId}`);
    return true;
  }
}

// Cart Service (Global - not organization scoped)
export class CartService {
  static async getAll(): Promise<Cart[]> {
    const response: AxiosResponse<Cart[]> = await api.get('/carts');
    return response.data;
  }

  static async getById(cartId: number): Promise<Cart> {
    const response: AxiosResponse<Cart> = await api.get(`/carts/${cartId}`);
    return response.data;
  }

  static async create(cartData: CartCreateRequest): Promise<Cart> {
    const response: AxiosResponse<Cart> = await api.post('/carts', {
      cart: cartData
    });
    return response.data;
  }

  static async update(cartId: number, cartData: Partial<CartCreateRequest>): Promise<Cart> {
    const response: AxiosResponse<Cart> = await api.patch(`/carts/${cartId}`, {
      cart: cartData
    });
    return response.data;
  }

  static async delete(cartId: number): Promise<boolean> {
    await api.delete(`/carts/${cartId}`);
    return true;
  }
}

// Retail Customer Service (Global - not organization scoped)
export class RetailCustomerService {
  static async getAll(): Promise<RetailCustomer[]> {
    const response: AxiosResponse<RetailCustomer[]> = await api.get('/retail_customers');
    return response.data;
  }

  static async getById(retailCustomerId: number): Promise<RetailCustomer> {
    const response: AxiosResponse<RetailCustomer> = await api.get(`/retail_customers/${retailCustomerId}`);
    return response.data;
  }

  static async create(retailCustomerData: RetailCustomerCreateRequest): Promise<RetailCustomer> {
    const response: AxiosResponse<RetailCustomer> = await api.post('/retail_customers', {
      retail_customer: retailCustomerData
    });
    return response.data;
  }

  static async update(retailCustomerId: number, retailCustomerData: Partial<RetailCustomerCreateRequest>): Promise<RetailCustomer> {
    const response: AxiosResponse<RetailCustomer> = await api.patch(`/retail_customers/${retailCustomerId}`, {
      retail_customer: retailCustomerData
    });
    return response.data;
  }

  static async delete(retailCustomerId: number): Promise<boolean> {
    await api.delete(`/retail_customers/${retailCustomerId}`);
    return true;
  }
}

// Export the configured axios instance for custom requests
export { api };

// Export all types for use in other files
export type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  Organization,
  User,
  Product,
  ProductCreateRequest,
  Order,
  OrderCreateRequest,
  OrderItem,
  OrderItemCreateRequest,
  Customer,
  CustomerCreateRequest,
  Inventory,
  InventoryCreateRequest,
  Location,
  LocationCreateRequest,
  Category,
  CategoryCreateRequest,
  Supplier,
  SupplierCreateRequest,
  ProductGroup,
  ProductGroupCreateRequest,
  BusinessCustomer,
  BusinessCustomerCreateRequest,
  Agent,
  AgentCreateRequest,
  Cart,
  CartCreateRequest,
  RetailCustomer,
  RetailCustomerCreateRequest,
  ApiError,
  PaginationParams
};