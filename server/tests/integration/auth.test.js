import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createAuthRoutes } from '../../src/modules/auth/routes.js';
import { silentLogger } from '../helpers.js';

function createAuthApp(service) {
  return createApp({
    logger: silentLogger,
    authRoutes: createAuthRoutes({
      authService: service,
      sessionCookieName: '__Host-sid',
      cookieSecure: false,
      sessionIdleMinutes: 30,
    }),
  });
}

test('POST /api/v1/auth/login sets an HttpOnly session cookie', async () => {
  const app = createAuthApp({
    login: async () => ({
      ok: true,
      token: 'session-token',
      profile: {
        id: '11111111-1111-4111-8111-111111111111',
        email: 'staff@example.com',
        fullName: 'Staff Member',
        role: 'admin',
      },
    }),
  });

  const res = await request(app)
    .post('/api/v1/auth/login')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ email: 'staff@example.com', password: 'password123' });

  assert.equal(res.status, 200);
  assert.equal(res.body.data.profile.email, 'staff@example.com');
  assert.match(res.headers['set-cookie'][0], /__Host-sid=session-token/);
  assert.match(res.headers['set-cookie'][0], /HttpOnly/);
  assert.match(res.headers['set-cookie'][0], /SameSite=Strict/);
});

test('POST /api/v1/auth/login returns a generic unauthorized response', async () => {
  const app = createAuthApp({
    login: async () => ({ ok: false }),
  });
  const res = await request(app)
    .post('/api/v1/auth/login')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ email: 'staff@example.com', password: 'password123' });

  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'UNAUTHORIZED');
  assert.equal(res.body.error.message, 'Authentication is required.');
});

test('GET /api/v1/auth/me uses the session cookie', async () => {
  const app = createAuthApp({
    authenticate: async (token) =>
      token === 'session-token'
        ? {
            id: '11111111-1111-4111-8111-111111111111',
            email: 'staff@example.com',
            fullName: 'Staff Member',
            role: 'admin',
          }
        : undefined,
  });
  const res = await request(app)
    .get('/api/v1/auth/me')
    .set('Cookie', '__Host-sid=session-token');

  assert.equal(res.status, 200);
  assert.equal(res.body.data.profile.role, 'admin');
});

test('POST /api/v1/auth/logout clears the session cookie', async () => {
  let revokedToken;
  const app = createAuthApp({
    logout: async (token) => {
      revokedToken = token;
    },
  });
  const res = await request(app)
    .post('/api/v1/auth/logout')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .set('Cookie', '__Host-sid=session-token');

  assert.equal(res.status, 200);
  assert.equal(revokedToken, 'session-token');
  assert.match(res.headers['set-cookie'][0], /Max-Age=0/);
});
