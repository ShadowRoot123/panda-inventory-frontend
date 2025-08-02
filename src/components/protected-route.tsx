import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { isAuthenticated } from '@/lib/auth';

interface ProtectedRouteProps {
  redirectPath?: string;
}

export default function ProtectedRoute({
  redirectPath = '/auth/sign-in',
}: ProtectedRouteProps) {
  const location = useLocation();
  const isAuth = isAuthenticated();

  // If user is not authenticated, redirect to login
  if (!isAuth) {
    return <Navigate to={redirectPath} state={{ from: location }} replace />;
  }

  // Role-based access control removed - all authenticated users can access protected routes

  // User is authenticated and has required role, render the protected content
  return <Outlet />;
}