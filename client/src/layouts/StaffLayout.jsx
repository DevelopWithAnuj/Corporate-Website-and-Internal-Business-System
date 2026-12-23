import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext.jsx';

const navItems = [
  {
    to: '/app',
    label: 'Dashboard',
    end: true,
    roles: ['super_admin', 'admin', 'sales_manager', 'sales_executive', 'hr'],
  },
  { to: '/app/users', label: 'Users', roles: ['super_admin', 'admin'] },
  {
    to: '/app/customer-projects',
    label: 'Customer projects',
    roles: ['super_admin', 'admin'],
  },
];

export default function StaffLayout() {
  const { logout, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const items = navItems.filter((item) => item.roles.includes(profile?.role));

  return (
    <div className="min-h-screen bg-neutral-50 lg:grid lg:grid-cols-[250px_1fr]">
      {open && (
        <button
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-primary-900/60 lg:hidden"
          onClick={() => setOpen(false)}
          type="button"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[250px] border-r border-neutral-200 bg-white p-4 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <a
          className="inline-flex min-h-11 items-center rounded-control font-heading font-semibold text-primary-900"
          href="/"
        >
          URJAVYA POWER PRIVATE LIMITED
        </a>
        <nav aria-label="Staff" className="mt-6">
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.to}>
                <NavLink
                  end={item.end}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center rounded-control px-3 font-medium ${isActive ? 'bg-primary-100 text-primary-900' : 'text-neutral-600 hover:bg-neutral-50'}`
                  }
                  to={item.to}
                  onClick={() => setOpen(false)}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="flex min-h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 lg:px-8">
          <button
            aria-label="Open sidebar"
            className="min-h-11 min-w-11 rounded-control border border-neutral-400 lg:hidden"
            onClick={() => setOpen(true)}
            type="button"
          >
            Menu
          </button>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-neutral-900">
                {profile?.fullName || profile?.email}
              </p>
              <p className="text-xs text-neutral-600">{profile?.role}</p>
            </div>
            <button
              className="min-h-11 rounded-control px-3 text-sm font-medium text-primary-700 hover:bg-primary-100"
              onClick={() => void logout()}
              type="button"
            >
              Sign out
            </button>
          </div>
        </header>
        <main className="p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
