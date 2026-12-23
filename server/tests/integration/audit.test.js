import assert from 'node:assert/strict';
import test from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createAuditRoutes } from '../../src/modules/audit/routes.js';
import { silentLogger } from '../helpers.js';

function createAuditApp({ role, list = async () => ({ entries: [] }) } = {}) {
  return createApp({
    logger: silentLogger,
    auditRoutes: createAuditRoutes({
      auditService: { list },
      authService: {
        authenticate: async (token) =>
          token
            ? {
                profile: {
                  id: '11111111-1111-4111-8111-111111111111',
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

test('audit log endpoint requires an authenticated user', async () => {
  const res = await request(createAuditApp({ role: 'admin' })).get(
    '/api/v1/audit-logs',
  );
  assert.equal(res.status, 401);
});

test('audit log endpoint denies roles outside the audit reader matrix', async () => {
  const res = await request(createAuditApp({ role: 'sales_manager' }))
    .get('/api/v1/audit-logs')
    .set('Cookie', '__Host-sid=valid-session');
  assert.equal(res.status, 403);
});

test('audit log endpoint authorizes readers and validates bounded filters', async () => {
  let filters;
  const app = createAuditApp({
    role: 'admin',
    list: async (query) => {
      filters = query;
      return {
        entries: [{ id: 'audit-1', action: query.action }],
        pagination: { page: query.page, pageSize: query.pageSize },
      };
    },
  });
  const res = await request(app)
    .get('/api/v1/audit-logs?page=2&pageSize=20&action=auth.login.failure')
    .set('Cookie', '__Host-sid=valid-session');

  assert.equal(res.status, 200);
  assert.equal(filters.page, 2);
  assert.equal(filters.pageSize, 20);
  assert.equal(filters.action, 'auth.login.failure');
  assert.equal(res.body.data.entries[0].id, 'audit-1');

  const invalid = await request(app)
    .get('/api/v1/audit-logs?pageSize=500')
    .set('Cookie', '__Host-sid=valid-session');
  assert.equal(invalid.status, 400);
});

test('audit log endpoint rejects an inverted date range', async () => {
  const res = await request(createAuditApp({ role: 'super_admin' }))
    .get(
      '/api/v1/audit-logs?from=2026-12-20T00:00:00.000Z&to=2026-12-19T00:00:00.000Z',
    )
    .set('Cookie', '__Host-sid=valid-session');

  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
});
