import { type ReactNode } from 'react';
import { useAuthInit } from '../hooks/use-auth-init';

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * AuthProvider component that initializes authentication state
 * Wrap your app with this component to ensure auth state is properly initialized
 */
export const AuthProvider = ({ children }: AuthProviderProps) => {
  useAuthInit();
  
  return <>{children}</>;
};