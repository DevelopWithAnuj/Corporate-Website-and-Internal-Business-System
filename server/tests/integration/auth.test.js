import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createAuthRoutes } from '../../src/modules/auth/routes.js';
import { silentLogger } from '../helpers.js';

function createAuthApp(
  service,
  userManagementService = {
    acceptInvite: async () => ({ accepted: true }),
  },
  customerAuthService = {
    register: async () => ({ accepted: true }),
    verifyEmail: async () => ({ verified: true }),
  },
) {
  return createApp({
    logger: silentLogger,
    authRoutes: createAuthRoutes({
      authService: service,
      sessionCookieName: '__Host-sid',
      cookieSecure: true,
      sessionIdleMinutes: 30,
      userManagementService,
      customerAuthService,
    }),
  });
}

test('POST /api/v1/auth/signup accepts customer registration without revealing account state', async () => {
  let registration;
  const app = createAuthApp({}, undefined, {
    register: async (input) => {
      registration = input;
      return {
        accepted: true,
        message:
          'If this email can be registered, a verification link will be sent.',
      };
    },
    verifyEmail: async () => ({ verified: true }),
  });
  const res = await request(app)
    .post('/api/v1/auth/signup')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({
      email: 'customer@example.com',
      fullName: 'Customer',
      password: 'a-strong-customer-password',
    });

  assert.equal(res.status, 202);
  assert.equal(registration.email, 'customer@example.com');
  assert.equal(res.body.data.accepted, true);
  assert.match(res.headers['cache-control'], /no-store/);
});

test('POST /api/v1/auth/verify-email validates one-time token shape', async () => {
  let verifiedToken;
  const app = createAuthApp({}, undefined, {
    register: async () => ({ accepted: true }),
    verifyEmail: async (token) => {
      verifiedToken = token;
      return { verified: true };
    },
  });
  const res = await request(app)
    .post('/api/v1/auth/verify-email')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ token: 'a'.repeat(43) });

  assert.equal(res.status, 200);
  assert.equal(verifiedToken, 'a'.repeat(43));

  const invalid = await request(app)
    .post('/api/v1/auth/verify-email')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ token: 'invalid' });
  assert.equal(invalid.status, 400);
});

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
  assert.match(res.headers['set-cookie'][0], /Secure/);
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
  assert.equal(res.body.error.message, 'Invalid email or password.');
});

test('GET /api/v1/auth/me uses the session cookie', async () => {
  const app = createAuthApp({
    authenticate: async (token) =>
      token === 'session-token'
        ? {
            profile: {
              id: '11111111-1111-4111-8111-111111111111',
              email: 'staff@example.com',
              fullName: 'Staff Member',
              role: 'admin',
            },
          }
        : undefined,
  });
  const res = await request(app)
    .get('/api/v1/auth/me')
    .set('Cookie', '__Host-sid=session-token');

  assert.equal(res.status, 200);
  assert.equal(res.body.data.profile.role, 'admin');
});

test('GET /api/v1/auth/me requires an authenticated session', async () => {
  const app = createAuthApp({ authenticate: async () => undefined });
  const res = await request(app).get('/api/v1/auth/me');

  assert.equal(res.status, 401);
  assert.equal(res.body.error.code, 'UNAUTHORIZED');
});

test('GET /api/v1/auth/me rejects an unknown role', async () => {
  const app = createAuthApp({
    authenticate: async () => ({
      profile: {
        id: '11111111-1111-4111-8111-111111111111',
        email: 'staff@example.com',
        fullName: 'Staff Member',
        role: 'unknown',
      },
    }),
  });
  const res = await request(app)
    .get('/api/v1/auth/me')
    .set('Cookie', '__Host-sid=session-token');

  assert.equal(res.status, 403);
  assert.equal(res.body.error.code, 'FORBIDDEN');
});

test('GET /api/v1/auth/me replaces the cookie when the session rotates', async () => {
  const app = createAuthApp({
    authenticate: async () => ({
      token: 'rotated-token',
      profile: {
        id: '11111111-1111-4111-8111-111111111111',
        email: 'staff@example.com',
        fullName: 'Staff Member',
        role: 'admin',
      },
    }),
  });
  const res = await request(app)
    .get('/api/v1/auth/me')
    .set('Cookie', '__Host-sid=session-token');

  assert.equal(res.status, 200);
  assert.match(res.headers['set-cookie'][0], /__Host-sid=rotated-token/);
});

test('POST /api/v1/auth/forgot-password uses an enumeration-safe response', async () => {
  let recoveryEmail;
  const app = createAuthApp({
    forgotPassword: async (email) => {
      recoveryEmail = email;
      return { ok: true };
    },
  });

  const res = await request(app)
    .post('/api/v1/auth/forgot-password')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ email: 'unknown@example.com' });

  assert.equal(res.status, 200);
  assert.equal(recoveryEmail, 'unknown@example.com');
  assert.match(res.body.data.message, /If an account matches/);
});

test('POST /api/v1/auth/reset-password revokes the browser cookie', async () => {
  let resetInput;
  const app = createAuthApp({
    resetPassword: async (accessToken, password) => {
      resetInput = { accessToken, password };
      return { ok: true };
    },
  });

  const res = await request(app)
    .post('/api/v1/auth/reset-password')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({
      accessToken: 'recovery-access-token',
      password: 'a-strong-password',
    });

  assert.equal(res.status, 200);
  assert.equal(resetInput.accessToken, 'recovery-access-token');
  assert.equal(resetInput.password, 'a-strong-password');
  assert.match(res.headers['set-cookie'][0], /Max-Age=0/);
  assert.match(res.headers['cache-control'], /no-store/);
});

test('POST /api/v1/auth/logout clears the session cookie', async () => {
  let revokedToken;
  const app = createAuthApp({
    authenticate: async () => ({
      profile: {
        id: '11111111-1111-4111-8111-111111111111',
        email: 'staff@example.com',
        fullName: 'Staff Member',
        role: 'admin',
      },
    }),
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

test('POST /api/v1/auth/accept-invite validates and does not cache invitation acceptance', async () => {
  let accepted;
  const app = createAuthApp(
    {},
    {
      acceptInvite: async (input) => {
        accepted = input;
        return { accepted: true };
      },
    },
  );
  const res = await request(app)
    .post('/api/v1/auth/accept-invite')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ token: 'a'.repeat(43), password: 'a-strong-password' });

  assert.equal(res.status, 200);
  assert.match(res.headers['cache-control'], /no-store/);
  assert.equal(accepted.token, 'a'.repeat(43));

  const invalid = await request(app)
    .post('/api/v1/auth/accept-invite')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ token: 'short', password: 'a-strong-password' });
  assert.equal(invalid.status, 400);
});
