import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function CustomerLayout() {
  const { logout, profile } = useAuth();

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <a
            className="font-heading font-semibold text-primary-900"
            href="/account"
          >
            URJAVYA POWER
          </a>
          <nav
            aria-label="Customer"
            className="flex items-center gap-2 sm:gap-4"
          >
            <NavLink
              className={({ isActive }) =>
                `rounded-control px-3 py-2 text-sm font-medium ${isActive ? 'bg-primary-100 text-primary-900' : 'text-neutral-600 hover:bg-neutral-50'}`
              }
              end
              to="/account"
            >
              Overview
            </NavLink>
            <NavLink
              className={({ isActive }) =>
                `rounded-control px-3 py-2 text-sm font-medium ${isActive ? 'bg-primary-100 text-primary-900' : 'text-neutral-600 hover:bg-neutral-50'}`
              }
              to="/account/projects"
            >
              My projects
            </NavLink>
            <button
              className="min-h-11 rounded-control px-3 text-sm font-medium text-primary-700 hover:bg-primary-100"
              onClick={() => void logout()}
              type="button"
            >
              Sign out
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <p className="mb-6 text-sm text-neutral-600">
          Signed in as {profile?.fullName || profile?.email}
        </p>
        <Outlet />
      </main>
    </div>
  );
}
