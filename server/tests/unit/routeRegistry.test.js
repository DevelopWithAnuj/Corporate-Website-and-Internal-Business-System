import assert from 'node:assert/strict';
import test from 'node:test';
import { Router } from 'express';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import {
  assertRouteDeclarations,
  registerRoutes,
} from '../../src/routes/registry.js';
import { silentLogger } from '../helpers.js';

test('rejects protected routes without a declared known permission', () => {
  for (const route of [
    { method: 'GET', path: '/private', handlers: [() => {}] },
    {
      method: 'GET',
      path: '/private',
      permission: 'not:a:permission',
      handlers: [() => {}],
    },
  ]) {
    assert.throws(
      () => assertRouteDeclarations([route]),
      /requires a known permission/,
    );
  }
});

test('requires public routes to omit permissions and checks duplicate routes', () => {
  assert.throws(
    () =>
      assertRouteDeclarations([
        {
          method: 'GET',
          path: '/public',
          public: true,
          permission: 'auth:session:self',
          handlers: [() => {}],
        },
      ]),
    /cannot declare a permission/,
  );
  assert.throws(
    () =>
      assertRouteDeclarations([
        { method: 'GET', path: '/same', public: true, handlers: [() => {}] },
        { method: 'get', path: '/same', public: true, handlers: [() => {}] },
      ]),
    /Duplicate route declaration/,
  );
});

test('protected route registration requires an authentication middleware', () => {
  assert.throws(
    () =>
      registerRoutes(Router(), [
        {
          method: 'GET',
          path: '/private',
          permission: 'auth:session:self',
          handlers: [() => {}],
        },
      ]),
    /requires authentication middleware/,
  );
});

test('protected routes return 401 without auth, 403 without permission, and allow permitted roles', async () => {
  const router = registerRoutes(
    Router(),
    [
      {
        method: 'GET',
        path: '/products/manage',
        permission: 'products:write',
        handlers: [(req, res) => res.status(204).end()],
      },
    ],
    {
      authenticate: (req, res, next) => {
        const role = req.get('x-test-role');
        if (role) req.auth = { profile: { role } };
        next();
      },
    },
  );
  const app = createApp({ logger: silentLogger, routes: router });

  const unauthenticated = await request(app).get('/api/v1/products/manage');
  assert.equal(unauthenticated.status, 401);

  const forbidden = await request(app)
    .get('/api/v1/products/manage')
    .set('X-Test-Role', 'sales_executive');
  assert.equal(forbidden.status, 403);

  const allowed = await request(app)
    .get('/api/v1/products/manage')
    .set('X-Test-Role', 'admin');
  assert.equal(allowed.status, 204);
});
