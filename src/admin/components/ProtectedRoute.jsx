import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-amber" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export function OwnerRoute() {
  const { isOwner } = useAuth();
  if (!isOwner) {
    return <Navigate to="/admin" replace />;
  }
  return <Outlet />;
}
