import  api  from '@/lib/api';
import { setToken, removeToken } from '@/lib/auth';
import type { 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest, 
  RegisterResponse, 
  ResetPasswordData, 
  AuthResponse,
  AuthUser,
  AuthOrganization,
  AuthLocation
} from '@/types/auth';

const AuthService = {
  // Login user
  login: async (email: string, password: string): Promise<LoginResponse> => {
    try {
      const response = await api.post<LoginResponse>('/login', { email, password });
      const { token } = response.data;
      setToken(token);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { error: error.message };
    }
  },

  // Register new organization and user
  register: async (
    organizationData: { name: string },
    userData: { name: string; email: string; password: string },
    locationData: {
      warehouse_address?: string;
      warehouse_contact?: string;
      shop_address?: string;
      shop_contact?: string;
    } = {}
  ): Promise<RegisterResponse> => {
    try {
      const response = await api.post<RegisterResponse>('/register', {
        organization: organizationData,
        user: userData,
        warehouse_address: locationData.warehouse_address,
        warehouse_contact: locationData.warehouse_contact,
        shop_address: locationData.shop_address,
        shop_contact: locationData.shop_contact
      });
      const { token } = response.data;
      setToken(token);
      return response.data;
    } catch (error: any) {
      throw error.response?.data || { error: error.message };
    }
  },

  // Logout user and clear token
  logout: (): void => {
    localStorage.removeItem('authToken');
    sessionStorage.removeItem('authToken');
    removeToken();
  },

  // Check if user is authenticated
  isAuthenticated: (): boolean => {
    return !!(localStorage.getItem('authToken') || sessionStorage.getItem('authToken'));
  },

  // Request password reset
  requestPasswordReset: async (email: string) => {
    try {
      const response = await api.post('/auth/password/reset', { email });
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Reset password with token
  resetPassword: async (data: ResetPasswordData) => {
    try {
      const response = await api.post('/auth/password/update', data);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Verify email with token
  verifyEmail: async (token: string) => {
    try {
      const response = await api.post('/auth/email/verify', { token });
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export { AuthService };