import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../features/auth/AuthContext.jsx';
import LoginPage from '../features/auth/LoginPage.jsx';
import RequireAuth from '../features/auth/RequireAuth.jsx';
import RequirePermission from '../features/auth/RequirePermission.jsx';
import RequireRole from '../features/auth/RequireRole.jsx';

describe('login page', () => {
  it('shows the solar home background and its required attribution', () => {
    render(
      <AuthContext.Provider
        value={{ loading: false, profile: null, login: vi.fn() }}
      >
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    expect(
      screen.getByRole('img', {
        name: '3D rendering of a modern home with rooftop solar panels and a rooftop garden',
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Solar Panels PNGs by Vecteezy' }),
    ).toHaveAttribute('href', 'https://www.vecteezy.com/free-png/solar-panels');
    expect(
      screen.getByRole('heading', { name: 'Account login' }),
    ).toBeVisible();
    expect(
      screen.getByRole('link', { name: 'Create an account' }),
    ).toHaveAttribute('href', '/signup');
  });
});

describe('staff auth guards', () => {
  it('keeps customer accounts out of the staff CRM', () => {
    render(
      <AuthContext.Provider
        value={{
          loading: false,
          profile: { id: 'customer-1', role: 'customer' },
        }}
      >
        <MemoryRouter initialEntries={['/app']}>
          <Routes>
            <Route element={<RequireRole roles={['admin', 'hr']} />}>
              <Route path="/app" element={<p>Staff CRM</p>} />
            </Route>
            <Route path="/account" element={<p>Customer space</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    expect(screen.getByText('Customer space')).toBeVisible();
    expect(screen.queryByText('Staff CRM')).not.toBeInTheDocument();
  });

  it('keeps staff accounts out of the customer portal', () => {
    render(
      <AuthContext.Provider
        value={{
          loading: false,
          profile: { id: 'staff-1', role: 'hr' },
        }}
      >
        <MemoryRouter initialEntries={['/account']}>
          <Routes>
            <Route element={<RequireRole roles={['customer']} />}>
              <Route path="/account" element={<p>Customer space</p>} />
            </Route>
            <Route path="/app" element={<p>Staff CRM</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    expect(screen.getByText('Staff CRM')).toBeVisible();
    expect(screen.queryByText('Customer space')).not.toBeInTheDocument();
  });

  it('redirects signed-out users to login', () => {
    render(
      <AuthContext.Provider value={{ loading: false, profile: null }}>
        <MemoryRouter initialEntries={['/app/users']}>
          <Routes>
            <Route element={<RequireAuth />}>
              <Route path="/app/users" element={<p>User page</p>} />
            </Route>
            <Route path="/login" element={<p>Login page</p>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    expect(screen.getByText('Login page')).toBeVisible();
  });

  it('blocks users without the required permission', () => {
    render(
      <AuthContext.Provider
        value={{ loading: false, profile: { role: 'sales_executive' } }}
      >
        <MemoryRouter>
          <Routes>
            <Route element={<RequirePermission permission="users:manage" />}>
              <Route path="/" element={<p>User page</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    expect(
      screen.getByRole('heading', { name: 'Access denied' }),
    ).toBeVisible();
  });

  it('allows permitted roles through the route guard', () => {
    render(
      <AuthContext.Provider
        value={{ loading: false, profile: { role: 'admin' } }}
      >
        <MemoryRouter>
          <Routes>
            <Route element={<RequirePermission permission="users:manage" />}>
              <Route path="/" element={<p>User page</p>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    );

    expect(screen.getByText('User page')).toBeVisible();
  });
});
