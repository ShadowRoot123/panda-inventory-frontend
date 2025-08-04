// Panda Inventory API Services using Axios
// This file provides ready-to-use API service classes for the Panda Inventory backend

import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api/v1';

// Create axios instance with base configuration
const api = axios.create({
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
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Login response with token
   */
  static async login(email, password) {
    try {
      const response = await api.post('/login', { email, password });
      const { token } = response.data;
      localStorage.setItem('authToken', token);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  }

  /**
   * Register new organization and user
   * @param {Object} organizationData - Organization details
   * @param {Object} userData - User details
   * @param {Object} locationData - Optional location details
   * @returns {Promise<Object>} Registration response
   */
  static async register(organizationData, userData, locationData = {}) {
    try {
      const response = await api.post('/register', {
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
    } catch (error) {
      throw error.response?.data || { error: error.message };
    }
  }

  /**
   * Logout user and clear token
   */
  static logout() {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
  }

  /**
   * Check if user is authenticated
   * @returns {boolean} Authentication status
   */
  static isAuthenticated() {
    return !!(localStorage.getItem('authToken') || sessionStorage.getItem('authToken'));
  }
}

// Organization Service
export class OrganizationService {
  static async getAll() {
    const response = await api.get('/organizations');
    return response.data;
  }

  static async getById(id) {
    const response = await api.get(`/organizations/${id}`);
    return response.data;
  }

  static async create(organizationData) {
    const response = await api.post('/organizations', organizationData);
    return response.data;
  }

  static async update(id, organizationData) {
    const response = await api.patch(`/organizations/${id}`, organizationData);
    return response.data;
  }

  static async delete(id) {
    await api.delete(`/organizations/${id}`);
    return true;
  }
}

// Product Service
export class ProductService {
  /**
   * Get all products for an organization
   * @param {number} organizationId - Organization ID
   * @param {number} page - Page number for pagination
   * @param {number} limit - Items per page
   * @returns {Promise<Array>} List of products
   */
  static async getAll(organizationId, page = 1, limit = 10) {
    const response = await api.get(`/organizations/${organizationId}/products`, {
      params: { page, limit }
    });
    return response.data;
  }

  static async getById(organizationId, productId) {
    const response = await api.get(`/organizations/${organizationId}/products/${productId}`);
    return response.data;
  }

  static async create(organizationId, productData) {
    const response = await api.post(`/organizations/${organizationId}/products`, {
      product: productData
    });
    return response.data;
  }

  static async update(organizationId, productId, productData) {
    const response = await api.patch(`/organizations/${organizationId}/products/${productId}`, {
      product: productData
    });
    return response.data;
  }

  static async delete(organizationId, productId) {
    await api.delete(`/organizations/${organizationId}/products/${productId}`);
    return true;
  }
}

// Order Service
export class OrderService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/orders`);
    return response.data;
  }

  static async getById(organizationId, orderId) {
    const response = await api.get(`/organizations/${organizationId}/orders/${orderId}`);
    return response.data;
  }

  static async create(organizationId, orderData) {
    const response = await api.post(`/organizations/${organizationId}/orders`, {
      order: orderData
    });
    return response.data;
  }

  static async update(organizationId, orderId, orderData) {
    const response = await api.patch(`/organizations/${organizationId}/orders/${orderId}`, {
      order: orderData
    });
    return response.data;
  }

  static async delete(organizationId, orderId) {
    await api.delete(`/organizations/${organizationId}/orders/${orderId}`);
    return true;
  }
}

// Order Item Service
export class OrderItemService {
  static async getAll(organizationId, orderId) {
    const response = await api.get(`/organizations/${organizationId}/orders/${orderId}/order_items`);
    return response.data;
  }

  static async getById(organizationId, orderId, orderItemId) {
    const response = await api.get(`/organizations/${organizationId}/orders/${orderId}/order_items/${orderItemId}`);
    return response.data;
  }

  static async create(organizationId, orderId, orderItemData) {
    const response = await api.post(`/organizations/${organizationId}/orders/${orderId}/order_items`, {
      order_item: orderItemData
    });
    return response.data;
  }

  static async update(organizationId, orderId, orderItemId, orderItemData) {
    const response = await api.patch(`/organizations/${organizationId}/orders/${orderId}/order_items/${orderItemId}`, {
      order_item: orderItemData
    });
    return response.data;
  }

  static async delete(organizationId, orderId, orderItemId) {
    await api.delete(`/organizations/${organizationId}/orders/${orderId}/order_items/${orderItemId}`);
    return true;
  }
}

// User Service
export class UserService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/users`);
    return response.data;
  }

  static async getById(organizationId, userId) {
    const response = await api.get(`/organizations/${organizationId}/users/${userId}`);
    return response.data;
  }

  static async create(organizationId, userData) {
    const response = await api.post(`/organizations/${organizationId}/users`, {
      user: userData
    });
    return response.data;
  }

  static async update(organizationId, userId, userData) {
    const response = await api.patch(`/organizations/${organizationId}/users/${userId}`, {
      user: userData
    });
    return response.data;
  }

  static async delete(organizationId, userId) {
    await api.delete(`/organizations/${organizationId}/users/${userId}`);
    return true;
  }
}

// Customer Service
export class CustomerService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/customers`);
    return response.data;
  }

  static async getById(organizationId, customerId) {
    const response = await api.get(`/organizations/${organizationId}/customers/${customerId}`);
    return response.data;
  }

  static async create(organizationId, customerData) {
    const response = await api.post(`/organizations/${organizationId}/customers`, {
      customer: customerData
    });
    return response.data;
  }

  static async update(organizationId, customerId, customerData) {
    const response = await api.patch(`/organizations/${organizationId}/customers/${customerId}`, {
      customer: customerData
    });
    return response.data;
  }

  static async delete(organizationId, customerId) {
    await api.delete(`/organizations/${organizationId}/customers/${customerId}`);
    return true;
  }
}

// Inventory Service
export class InventoryService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/inventories`);
    return response.data;
  }

  static async getById(organizationId, inventoryId) {
    const response = await api.get(`/organizations/${organizationId}/inventories/${inventoryId}`);
    return response.data;
  }

  static async create(organizationId, inventoryData) {
    const response = await api.post(`/organizations/${organizationId}/inventories`, {
      inventory: inventoryData
    });
    return response.data;
  }

  static async update(organizationId, inventoryId, inventoryData) {
    const response = await api.patch(`/organizations/${organizationId}/inventories/${inventoryId}`, {
      inventory: inventoryData
    });
    return response.data;
  }

  static async delete(organizationId, inventoryId) {
    await api.delete(`/organizations/${organizationId}/inventories/${inventoryId}`);
    return true;
  }
}

// Location Service
export class LocationService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/locations`);
    return response.data;
  }

  static async getById(organizationId, locationId) {
    const response = await api.get(`/organizations/${organizationId}/locations/${locationId}`);
    return response.data;
  }

  static async create(organizationId, locationData) {
    const response = await api.post(`/organizations/${organizationId}/locations`, {
      location: locationData
    });
    return response.data;
  }

  static async update(organizationId, locationId, locationData) {
    const response = await api.patch(`/organizations/${organizationId}/locations/${locationId}`, {
      location: locationData
    });
    return response.data;
  }

  static async delete(organizationId, locationId) {
    await api.delete(`/organizations/${organizationId}/locations/${locationId}`);
    return true;
  }
}

// Category Service
export class CategoryService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/categories`);
    return response.data;
  }

  static async getById(organizationId, categoryId) {
    const response = await api.get(`/organizations/${organizationId}/categories/${categoryId}`);
    return response.data;
  }

  static async create(organizationId, categoryData) {
    const response = await api.post(`/organizations/${organizationId}/categories`, {
      category: categoryData
    });
    return response.data;
  }

  static async update(organizationId, categoryId, categoryData) {
    const response = await api.patch(`/organizations/${organizationId}/categories/${categoryId}`, {
      category: categoryData
    });
    return response.data;
  }

  static async delete(organizationId, categoryId) {
    await api.delete(`/organizations/${organizationId}/categories/${categoryId}`);
    return true;
  }
}

// Supplier Service
export class SupplierService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/suppliers`);
    return response.data;
  }

  static async getById(organizationId, supplierId) {
    const response = await api.get(`/organizations/${organizationId}/suppliers/${supplierId}`);
    return response.data;
  }

  static async create(organizationId, supplierData) {
    const response = await api.post(`/organizations/${organizationId}/suppliers`, {
      supplier: supplierData
    });
    return response.data;
  }

  static async update(organizationId, supplierId, supplierData) {
    const response = await api.patch(`/organizations/${organizationId}/suppliers/${supplierId}`, {
      supplier: supplierData
    });
    return response.data;
  }

  static async delete(organizationId, supplierId) {
    await api.delete(`/organizations/${organizationId}/suppliers/${supplierId}`);
    return true;
  }
}

// Product Group Service
export class ProductGroupService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/product_groups`);
    return response.data;
  }

  static async getById(organizationId, productGroupId) {
    const response = await api.get(`/organizations/${organizationId}/product_groups/${productGroupId}`);
    return response.data;
  }

  static async create(organizationId, productGroupData) {
    const response = await api.post(`/organizations/${organizationId}/product_groups`, {
      product_group: productGroupData
    });
    return response.data;
  }

  static async update(organizationId, productGroupId, productGroupData) {
    const response = await api.patch(`/organizations/${organizationId}/product_groups/${productGroupId}`, {
      product_group: productGroupData
    });
    return response.data;
  }

  static async delete(organizationId, productGroupId) {
    await api.delete(`/organizations/${organizationId}/product_groups/${productGroupId}`);
    return true;
  }
}

// Business Customer Service
export class BusinessCustomerService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/business_customers`);
    return response.data;
  }

  static async getById(organizationId, businessCustomerId) {
    const response = await api.get(`/organizations/${organizationId}/business_customers/${businessCustomerId}`);
    return response.data;
  }

  static async create(organizationId, businessCustomerData) {
    const response = await api.post(`/organizations/${organizationId}/business_customers`, {
      business_customer: businessCustomerData
    });
    return response.data;
  }

  static async update(organizationId, businessCustomerId, businessCustomerData) {
    const response = await api.patch(`/organizations/${organizationId}/business_customers/${businessCustomerId}`, {
      business_customer: businessCustomerData
    });
    return response.data;
  }

  static async delete(organizationId, businessCustomerId) {
    await api.delete(`/organizations/${organizationId}/business_customers/${businessCustomerId}`);
    return true;
  }
}

// Agent Service
export class AgentService {
  static async getAll(organizationId) {
    const response = await api.get(`/organizations/${organizationId}/agents`);
    return response.data;
  }

  static async getById(organizationId, agentId) {
    const response = await api.get(`/organizations/${organizationId}/agents/${agentId}`);
    return response.data;
  }

  static async create(organizationId, agentData) {
    const response = await api.post(`/organizations/${organizationId}/agents`, {
      agent: agentData
    });
    return response.data;
  }

  static async update(organizationId, agentId, agentData) {
    const response = await api.patch(`/organizations/${organizationId}/agents/${agentId}`, {
      agent: agentData
    });
    return response.data;
  }

  static async delete(organizationId, agentId) {
    await api.delete(`/organizations/${organizationId}/agents/${agentId}`);
    return true;
  }
}

// Cart Service (Global - not organization scoped)
export class CartService {
  static async getAll() {
    const response = await api.get('/carts');
    return response.data;
  }

  static async getById(cartId) {
    const response = await api.get(`/carts/${cartId}`);
    return response.data;
  }

  static async create(cartData) {
    const response = await api.post('/carts', {
      cart: cartData
    });
    return response.data;
  }

  static async update(cartId, cartData) {
    const response = await api.patch(`/carts/${cartId}`, {
      cart: cartData
    });
    return response.data;
  }

  static async delete(cartId) {
    await api.delete(`/carts/${cartId}`);
    return true;
  }
}

// Retail Customer Service (Global - not organization scoped)
export class RetailCustomerService {
  static async getAll() {
    const response = await api.get('/retail_customers');
    return response.data;
  }

  static async getById(retailCustomerId) {
    const response = await api.get(`/retail_customers/${retailCustomerId}`);
    return response.data;
  }

  static async create(retailCustomerData) {
    const response = await api.post('/retail_customers', {
      retail_customer: retailCustomerData
    });
    return response.data;
  }

  static async update(retailCustomerId, retailCustomerData) {
    const response = await api.patch(`/retail_customers/${retailCustomerId}`, {
      retail_customer: retailCustomerData
    });
    return response.data;
  }

  static async delete(retailCustomerId) {
    await api.delete(`/retail_customers/${retailCustomerId}`);
    return true;
  }
}

// Export the configured axios instance for custom requests
export { api };

// Usage Examples:
/*
// Authentication
try {
  const loginResult = await AuthService.login('user@example.com', 'password123');
  console.log('Login successful:', loginResult);
} catch (error) {
  console.error('Login failed:', error);
}

// Create a product
try {
  const newProduct = await ProductService.create(organizationId, {
    name: 'New Product',
    sku: 'SKU123',
    price: 29.99,
    description: 'Product description'
  });
  console.log('Product created:', newProduct);
} catch (error) {
  console.error('Failed to create product:', error);
}

// Get all orders with error handling
try {
  const orders = await OrderService.getAll(organizationId);
  console.log('Orders:', orders);
} catch (error) {
  if (error.response?.status === 404) {
    console.log('No orders found');
  } else {
    console.error('Error fetching orders:', error);
  }
}
*/