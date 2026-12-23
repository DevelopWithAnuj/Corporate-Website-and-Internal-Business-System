import { Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';

export default function RequirePermission({ permission }) {
  const { profile } = useAuth();
  const rolePermissions = {
    super_admin: ['users:manage', 'audit:read'],
    admin: ['users:manage', 'audit:read'],
    sales_manager: [],
    sales_executive: [],
    hr: [],
  };
  if (!rolePermissions[profile?.role]?.includes(permission)) {
    return (
      <section className="p-8">
        <h1 className="text-2xl font-semibold text-primary-900">
          Access denied
        </h1>
        <p className="mt-2 text-neutral-600">
          Your account does not have permission to view this page.
        </p>
      </section>
    );
  }
  return <Outlet />;
}
