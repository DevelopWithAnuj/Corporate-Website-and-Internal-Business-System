import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function RequireRole({ roles }) {
  const { profile } = useAuth();

  if (!roles.includes(profile?.role)) {
    return (
      <Navigate
        replace
        to={profile?.role === 'customer' ? '/account' : '/app'}
      />
    );
  }

  return <Outlet />;
}
