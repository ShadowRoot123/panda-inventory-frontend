import ApiService from './api-service';
import { useAuthStore } from '@/features/auth/stores/auth-store';

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  created_at: string;
  updated_at: string;
}

class UserService {
  private getEndpoint(): string {
    const organization = useAuthStore.getState().organization;
    if (!organization) {
      throw new Error('No organization found. Please ensure you are logged in.');
    }
    return `/organizations/${organization.id}/users`;
  }

  private getApiService(): ApiService<User> {
    return new ApiService<User>(this.getEndpoint());
  }

  // Get all users
  async getAll(params?: Record<string, any>): Promise<User[]> {
    const apiService = this.getApiService();
    return await apiService.getAll(params);
  }

  // Get user by ID
  async getById(id: string): Promise<User> {
    const apiService = this.getApiService();
    return await apiService.getById(id);
  }

  // Create user
  async create(data: Omit<User, 'id'>): Promise<User> {
    const apiService = this.getApiService();
    return await apiService.create({ user: data } as any);
  }

  // Update user
  async update(id: string, data: Partial<User>): Promise<User> {
    const apiService = this.getApiService();
    return await apiService.update(id, { user: data } as any);
  }

  // Delete user
  async delete(id: string): Promise<void> {
    const apiService = this.getApiService();
    return await apiService.delete(id);
  }

  // Get current user's profile
  async getProfile(): Promise<User> {
    const apiService = this.getApiService();
    return await apiService.custom<User>('get', 'profile');
  }

  // Update current user's profile
  async updateProfile(data: Partial<User>): Promise<User> {
    const apiService = this.getApiService();
    return await apiService.custom<User>('put', 'profile', { user: data });
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string, passwordConfirmation: string): Promise<void> {
    const apiService = this.getApiService();
    return await apiService.custom<void>('post', 'change-password', {
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: passwordConfirmation,
    });
  }

  // Get users by role
  async getByRole(role: string): Promise<User[]> {
    return this.getAll({ role });
  }
}

export default new UserService();