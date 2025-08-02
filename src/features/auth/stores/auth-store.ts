import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import AuthService from '@/services/auth-service';
import { OrganizationService, type Organization } from '@/services/organization-service';

interface User {
  id: string;
  email: string;
  name?: string;
  role: string;
}

interface AuthState {
  // State
  user: User | null;
  organization: Organization | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  setOrganization: (organization: Organization) => void;
  fetchCurrentUser: () => Promise<void>;
  fetchUserOrganization: () => Promise<void>;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  user: null,
  organization: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      ...initialState,

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await AuthService.login({ email, password });
          const user = response.user;
          
          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          });

          // Fetch organization data after successful login
          await get().fetchUserOrganization();
        } catch (error: any) {
          set({ 
            error: error.response?.data?.message || 'Login failed', 
            isLoading: false 
          });
          throw error;
        }
      },

      logout: () => {
        AuthService.logout();
        set(initialState);
      },

      setUser: (user: User) => {
        set({ user, isAuthenticated: true });
      },

      setOrganization: (organization: Organization) => {
        set({ organization });
      },

      fetchCurrentUser: async () => {
        set({ isLoading: true, error: null });
        try {
          const user = await AuthService.getCurrentUser();
          set({ 
            user, 
            isAuthenticated: true, 
            isLoading: false 
          });
        } catch (error: any) {
          set({ 
            error: error.response?.data?.message || 'Failed to fetch user', 
            isLoading: false,
            isAuthenticated: false,
            user: null
          });
        }
      },

      fetchUserOrganization: async () => {
        try {
          // Assuming the user belongs to the first organization they have access to
          // You might need to adjust this based on your API structure
          const organizations = await OrganizationService.getAll();
          if (organizations.length > 0) {
            set({ organization: organizations[0] });
          }
        } catch (error: any) {
          console.error('Failed to fetch organization:', error);
          // Don't set error state for organization fetch failure
          // as it's not critical for authentication
        }
      },

      clearError: () => {
        set({ error: null });
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        organization: state.organization,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Selectors for easier access to specific parts of the state
export const useUser = () => useAuthStore((state) => state.user);
export const useOrganization = () => useAuthStore((state) => state.organization);
export const useIsAuthenticated = () => useAuthStore((state) => state.isAuthenticated);
export const useAuthLoading = () => useAuthStore((state) => state.isLoading);
export const useAuthError = () => useAuthStore((state) => state.error);