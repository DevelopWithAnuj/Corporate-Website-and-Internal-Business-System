import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createUserRoutes } from '../../src/modules/users/routes.js';
import { silentLogger } from '../helpers.js';

const PROFILE_ID = '11111111-1111-4111-8111-111111111111';

function createUsersApp({ role, service = {} } = {}) {
  return createApp({
    logger: silentLogger,
    userRoutes: createUserRoutes({
      userManagementService: service,
      authService: {
        authenticate: async (token) =>
          token
            ? {
                profile: {
                  id: PROFILE_ID,
                  email: 'staff@example.com',
                  fullName: 'Staff Member',
                  role,
                },
              }
            : undefined,
      },
      sessionCookieName: '__Host-sid',
      cookieSecure: true,
      sessionIdleMinutes: 30,
    }),
  });
}

test('user management endpoints require an authenticated permitted role', async () => {
  const app = createUsersApp({ role: 'sales_manager' });
  const res = await request(app)
    .get('/api/v1/users')
    .set('Cookie', '__Host-sid=valid-session');

  assert.equal(res.status, 403);
  assert.equal(res.body.error.code, 'FORBIDDEN');
});

test('Administrator can list users with validated filters', async () => {
  let received;
  const app = createUsersApp({
    role: 'admin',
    service: {
      list: async (filters) => {
        received = filters;
        return { users: [], pagination: { page: filters.page } };
      },
    },
  });
  const res = await request(app)
    .get('/api/v1/users?page=2&isActive=false')
    .set('Cookie', '__Host-sid=valid-session');

  assert.equal(res.status, 200);
  assert.equal(received.actor.role, 'admin');
  assert.equal(received.page, 2);
  assert.equal(received.isActive, false);

  const invalid = await request(app)
    .get('/api/v1/users?pageSize=500')
    .set('Cookie', '__Host-sid=valid-session');
  assert.equal(invalid.status, 400);
});

test('invite endpoint returns the one-time link without allowing cached responses', async () => {
  const app = createUsersApp({
    role: 'super_admin',
    service: {
      invite: async () => ({
        profile: { id: PROFILE_ID, isActive: false },
        inviteUrl: 'https://staff.example.com/accept-invite#token=one-time',
        expiresAt: '2026-12-19T13:00:00.000Z',
      }),
    },
  });
  const res = await request(app)
    .post('/api/v1/users')
    .set('Cookie', '__Host-sid=valid-session')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({
      email: 'staff@example.com',
      fullName: 'Staff Member',
      role: 'hr',
    });

  assert.equal(res.status, 201);
  assert.match(res.headers['cache-control'], /no-store/);
  assert.equal(
    res.body.data.inviteUrl,
    'https://staff.example.com/accept-invite#token=one-time',
  );
});
