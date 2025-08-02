import api from '@/lib/api';
import { setToken, removeToken } from '@/lib/auth';

interface LoginCredentials {
  email: string;
  password: string;
}

interface RegisterData {
  email: string;
  password: string;
  password_confirmation: string;
  name?: string;
}

interface ResetPasswordData {
  email: string;
  password: string;
  password_confirmation: string;
  reset_token: string;
}

interface AuthResponse {
  token: string;
  user: {
    id: string;
    email: string;
    name?: string;
    role: string;
  };
}

const AuthService = {
  // Login user
  login: async (credentials: LoginCredentials) => {
    try {
      const response = await api.post<AuthResponse>('/login', credentials);
      setToken(response.data.token);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Register new user
  register: async (data: RegisterData) => {
    try {
      const response = await api.post<AuthResponse>('/auth/register', data);
      setToken(response.data.token);
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  // Logout user
  logout: () => {
    removeToken();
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

  // Get current user profile
  getCurrentUser: async () => {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch (error) {
      throw error;
    }
  },
};

export default AuthService;