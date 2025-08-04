import api  from '@/lib/api';
import type { AxiosResponse } from 'axios';
import type { User, UserCreateRequest, UserFilters, UsersResponse, UserProfile, UpdateProfileRequest, ChangePasswordRequest } from '@/types/user';

class UserService {
  // Get all users
  static async getAll(organizationId: number, params?: Record<string, any>): Promise<AxiosResponse<User[]>> {
    return api.get(`/organizations/${organizationId}/users`, { params });
  }

  // Get user by ID
  static async getById(organizationId: number, userId: number): Promise<AxiosResponse<User>> {
    return api.get(`/organizations/${organizationId}/users/${userId}`);
  }

  // Create user
  static async create(organizationId: number, data: UserCreateRequest): Promise<AxiosResponse<User>> {
    return api.post(`/organizations/${organizationId}/users`, { user: data });
  }

  // Update user
  static async update(organizationId: number, userId: number, data: Partial<UserCreateRequest>): Promise<AxiosResponse<User>> {
    return api.put(`/organizations/${organizationId}/users/${userId}`, { user: data });
  }

  // Delete user
  static async delete(organizationId: number, userId: number): Promise<AxiosResponse<void>> {
    return api.delete(`/organizations/${organizationId}/users/${userId}`);
  }

  // Get current user's profile
  static async getProfile(organizationId: number): Promise<AxiosResponse<User>> {
    return api.get(`/organizations/${organizationId}/users/profile`);
  }

  // Update current user's profile
  static async updateProfile(organizationId: number, data: Partial<UserCreateRequest>): Promise<AxiosResponse<User>> {
    return api.put(`/organizations/${organizationId}/users/profile`, { user: data });
  }

  // Change password
  static async changePassword(organizationId: number, currentPassword: string, newPassword: string, passwordConfirmation: string): Promise<AxiosResponse<void>> {
    return api.post(`/organizations/${organizationId}/users/change-password`, {
      current_password: currentPassword,
      password: newPassword,
      password_confirmation: passwordConfirmation,
    });
  }

  // Get users by role
  static async getByRole(organizationId: number, role: string): Promise<AxiosResponse<User[]>> {
    return this.getAll(organizationId, { role });
  }
}

export default UserService;