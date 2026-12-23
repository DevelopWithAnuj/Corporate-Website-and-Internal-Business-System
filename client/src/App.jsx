import { BrowserRouter, Route, Routes } from 'react-router-dom';
import solarHomeImage from './assets/solar-home-vecteezy.png';
import ComponentShowcase from './dev/ComponentShowcase.jsx';
import TokenShowcase from './dev/TokenShowcase.jsx';
import AcceptInvitePage from './features/auth/AcceptInvitePage.jsx';
import AuthProvider from './features/auth/AuthProvider.jsx';
import CustomerSignupPage from './features/auth/CustomerSignupPage.jsx';
import ForgotPasswordPage from './features/auth/ForgotPasswordPage.jsx';
import LoginPage from './features/auth/LoginPage.jsx';
import RequireAuth from './features/auth/RequireAuth.jsx';
import RequirePermission from './features/auth/RequirePermission.jsx';
import RequireRole from './features/auth/RequireRole.jsx';
import ResetPasswordPage from './features/auth/ResetPasswordPage.jsx';
import VerifyEmailPage from './features/auth/VerifyEmailPage.jsx';
import CustomerAccountPage from './features/customers/CustomerAccountPage.jsx';
import CustomerLayout from './features/customers/CustomerLayout.jsx';
import CustomerProjectManagementPage from './features/customers/CustomerProjectManagementPage.jsx';
import CustomerProjectsPage from './features/customers/CustomerProjectsPage.jsx';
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
                <section className="mx-auto max-w-7xl px-6 py-12">
                  <div className="grid min-h-[50vh] items-center gap-8 rounded-card bg-white p-6 shadow-lg sm:p-8 md:grid-cols-2 lg:px-12 lg:py-12">
                    <div>
                      <h1 className="text-2xl font-semibold text-primary-900 sm:text-3xl">
                        URJAVYA POWER PRIVATE LIMITED
                      </h1>
                      <p className="mt-4 text-neutral-600">
                        Website under construction.
                      </p>
                    </div>
                    <figure className="mx-auto w-full max-w-xl">
                      <img
                        alt="3D rendering of a modern home with rooftop solar panels and a rooftop garden"
                        className="h-auto w-full"
                        decoding="async"
                        fetchPriority="high"
                        height="768"
                        src={solarHomeImage}
                        width="768"
                      />
                      <figcaption className="mt-2 text-center text-xs text-neutral-600">
                        <a href="https://www.vecteezy.com/free-png/solar-panels">
                          Solar Panels PNGs by Vecteezy
                        </a>
                      </figcaption>
                    </figure>
                  </div>
                </section>
              </PublicLayout>
            }
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<CustomerSignupPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/accept-invite" element={<AcceptInvitePage />} />

          <Route element={<RequireAuth />}>
            <Route
              element={
                <RequireRole
                  roles={[
                    'super_admin',
                    'admin',
                    'sales_manager',
                    'sales_executive',
                    'hr',
                  ]}
                />
              }
            >
              <Route element={<StaffLayout />}>
                <Route path="/app" element={<DashboardPage />} />
                <Route
                  element={
                    <RequirePermission permission="customer-projects:read:all" />
                  }
                >
                  <Route
                    path="/app/customer-projects"
                    element={<CustomerProjectManagementPage />}
                  />
                </Route>
                <Route
                  element={<RequirePermission permission="users:manage" />}
                >
                  <Route path="/app/users" element={<UserManagementPage />} />
                </Route>
              </Route>
            </Route>
            <Route element={<RequireRole roles={['customer']} />}>
              <Route element={<CustomerLayout />}>
                <Route path="/account" element={<CustomerAccountPage />} />
                <Route
                  path="/account/projects"
                  element={<CustomerProjectsPage />}
                />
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
