import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AuthContext } from '../features/auth/AuthContext.jsx';
import RequireAuth from '../features/auth/RequireAuth.jsx';
import RequirePermission from '../features/auth/RequirePermission.jsx';

describe('staff auth guards', () => {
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
