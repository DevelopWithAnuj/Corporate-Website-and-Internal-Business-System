import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function RequireAuth() {
  const { loading, profile } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="p-6 text-neutral-600">Loading session…</p>;
  }
  if (!profile) {
    return (
      <Navigate
        replace
        to="/login"
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <Outlet />;
}
