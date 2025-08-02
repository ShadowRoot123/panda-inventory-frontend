import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isAuthenticated, hasRole, UserRole } from '@/lib/auth';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[] | UserRole;
  redirectPath?: string;
}

export default function ProtectedRoute({
  allowedRoles,
  redirectPath = '/auth/sign-in',
}: ProtectedRouteProps) {
  const location = useLocation();
  const isAuth = isAuthenticated();

  // If user is not authenticated, redirect to login
  if (!isAuth) {
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  // If roles are specified, check if user has required role
  if (allowedRoles) {
    const hasRequiredRole = hasRole(Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles]);
    
    if (!hasRequiredRole) {
      // Redirect to unauthorized page or dashboard based on your app's flow
      return <Navigate to="/unauthorized" replace />;
    }
  }

  // User is authenticated and has required role, render the protected content
  return <Outlet />;
}