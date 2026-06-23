import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';

/**
 * Protects routes that require authentication.
 * Optionally restricts access to a specific role (e.g. 'admin').
 */
export default function ProtectedRoute({ requiredRole = null }) {
  const { isAuth, user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuth) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
