import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ComponentShowcase from './dev/ComponentShowcase.jsx';
import TokenShowcase from './dev/TokenShowcase.jsx';
import AcceptInvitePage from './features/auth/AcceptInvitePage.jsx';
import AuthProvider from './features/auth/AuthProvider.jsx';
import ForgotPasswordPage from './features/auth/ForgotPasswordPage.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import RequireAuth from './features/auth/RequireAuth.jsx';
import RequirePermission from './features/auth/RequirePermission.jsx';
import ResetPasswordPage from './features/auth/ResetPasswordPage.jsx';
import UserManagementPage from './features/users/UserManagementPage.jsx';
import PublicLayout from './layouts/PublicLayout.jsx';
import StaffLayout from './layouts/StaffLayout.jsx';
import DashboardPage from './pages/app/DashboardPage.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  if (import.meta.env.DEV && window.location.pathname === '/_dev/tokens') {
    return <TokenShowcase />;
  }
  if (import.meta.env.DEV && window.location.pathname === '/_dev/components') {
    return <ComponentShowcase />;
  }

  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <PublicLayout>
                <section className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center gap-4 p-6 text-center">
                  <h1 className="text-3xl font-semibold text-primary-900">
                    URJAVYA POWER PRIVATE LIMITED
                  </h1>
                  <p className="text-neutral-600">
                    Website under construction.
                  </p>
                </section>
              </PublicLayout>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/accept-invite" element={<AcceptInvitePage />} />

          <Route element={<RequireAuth />}>
            <Route element={<StaffLayout />}>
              <Route path="/app" element={<DashboardPage />} />
              <Route element={<RequirePermission permission="users:manage" />}>
                <Route path="/app/users" element={<UserManagementPage />} />
              </Route>
            </Route>
          </Route>

          <Route
            path="*"
            element={
              <PublicLayout>
                <NotFound />
              </PublicLayout>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
