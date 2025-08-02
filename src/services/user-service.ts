import ApiService from './api-service';

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
  created_at: string;
  updated_at: string;
}

class UserService extends ApiService<User> {
  constructor() {
    super('/users');
  }

  // Get current user's profile
  async getProfile(): Promise<User> {
    return this.custom<User>('get', 'profile');
  }

  // Update current user's profile
  async updateProfile(data: Partial<User>): Promise<User> {
    return this.custom<User>('put', 'profile', data);
  }

  // Change password
  async changePassword(currentPassword: string, newPassword: string, passwordConfirmation: string): Promise<void> {
    return this.custom<void>('post', 'change-password', {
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