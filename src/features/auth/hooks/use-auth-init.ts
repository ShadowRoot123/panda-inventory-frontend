import { useEffect } from 'react';
import { useAuthStore } from '../stores/auth-store';
import { getToken } from '@/lib/auth';

/**
 * Hook to initialize authentication state on app startup
 * Checks for existing token and loads user data if available
 */
export const useAuthInit = () => {
  const { fetchCurrentUser, reset } = useAuthStore();

  useEffect(() => {
    const initAuth = async () => {
      const token = getToken();
      
      if (token) {
        try {
          // Try to fetch current user with existing token
          await fetchCurrentUser();
        } catch (error) {
          // If token is invalid, reset auth state
          console.error('Failed to initialize auth:', error);
          reset();
        }
      } else {
        // No token found, ensure auth state is reset
        reset();
      }
    };

    initAuth();
  }, [fetchCurrentUser, reset]);
};