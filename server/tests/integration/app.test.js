import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Router } from 'express';
import request from 'supertest';
import { z } from 'zod';
import { createApp } from '../../src/app.js';
import { validate } from '../../src/middleware/validate.js';
import { silentLogger } from '../helpers.js';

const app = createApp({ logger: silentLogger });
const connectedApp = createApp({
  logger: silentLogger,
  db: {
    $queryRaw: async () => [{ ok: 1 }],
  },
});
const unavailableApp = createApp({
  logger: silentLogger,
  db: {
    $queryRaw: async () => {
      throw new Error('database details must stay private');
    },
  },
});
const limitedApp = createApp({
  logger: silentLogger,
  rateLimitMax: 2,
  rateLimitWindowMs: 60_000,
});
const validationRouter = Router();
validationRouter.post(
  '/validate',
  validate({ body: z.object({ name: z.string().min(2) }) }),
  (req, res) => res.json({ success: true, data: { name: req.body.name } }),
);
const validationApp = createApp({
  logger: silentLogger,
  routes: validationRouter,
});

test('GET /api/v1/health returns the success envelope and a request ID', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { success: true, data: { status: 'ok' } });
  assert.match(res.headers['x-request-id'], /^[0-9a-f-]{36}$/);
});

test('does not advertise the framework', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.headers['x-powered-by'], undefined);
});

test('adds security headers', async () => {
  const res = await request(app).get('/api/v1/health');
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.equal(
    res.headers['referrer-policy'],
    'strict-origin-when-cross-origin',
  );
  assert.equal(
    res.headers['permissions-policy'],
    'camera=(), microphone=(), geolocation=()',
  );
  assert.ok(res.headers['content-security-policy-report-only']);
});

test('allows configured CORS origins and rejects unknown origins', async () => {
  const allowed = await request(app)
    .get('/api/v1/health')
    .set('Origin', 'http://localhost:5173');
  assert.equal(allowed.status, 200);
  assert.equal(
    allowed.headers['access-control-allow-origin'],
    'http://localhost:5173',
  );

  const denied = await request(app)
    .get('/api/v1/health')
    .set('Origin', 'https://unknown.example');
  assert.equal(denied.status, 403);
  assert.equal(denied.body.error.code, 'ORIGIN_NOT_ALLOWED');
});

test('echoes a safe request ID and replaces an unsafe one', async () => {
  const safe = await request(app)
    .get('/api/v1/health')
    .set('X-Request-Id', 'abc12345-def');
  assert.equal(safe.headers['x-request-id'], 'abc12345-def');
  const unsafe = await request(app)
    .get('/api/v1/health')
    .set('X-Request-Id', 'bad id with spaces');
  assert.match(unsafe.headers['x-request-id'], /^[0-9a-f-]{36}$/);
});

test('GET /api/v1/ready reports the database as not configured', async () => {
  const res = await request(app).get('/api/v1/ready');
  assert.equal(res.status, 200);
  assert.equal(res.body.data.checks.database, 'not_configured');
});

test('state-changing requests require Origin and a custom header', async () => {
  const missingHeader = await request(app)
    .post('/api/v1/health')
    .set('Origin', 'http://localhost:5173');
  assert.equal(missingHeader.status, 403);
  assert.equal(missingHeader.body.error.code, 'CSRF_FAILED');

  const missingOrigin = await request(app)
    .post('/api/v1/health')
    .set('X-Requested-With', 'XMLHttpRequest');
  assert.equal(missingOrigin.status, 403);
  assert.equal(missingOrigin.body.error.code, 'CSRF_FAILED');

  const accepted = await request(app)
    .post('/api/v1/health')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest');
  assert.equal(accepted.status, 404);
});

test('GET /api/v1/ready reports a successful database check', async () => {
  const res = await request(connectedApp).get('/api/v1/ready');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body, {
    success: true,
    data: { status: 'ready', checks: { database: 'ok' } },
  });
});

test('GET /api/v1/ready hides database errors and returns 503', async () => {
  const res = await request(unavailableApp).get('/api/v1/ready');
  assert.equal(res.status, 503);
  assert.equal(res.body.error.code, 'SERVICE_UNAVAILABLE');
  assert.equal(res.body.error.message, 'Database is unavailable.');
  assert.equal(JSON.stringify(res.body).includes('database details'), false);
});
test('unknown routes return the standard 404 envelope', async () => {
  const res = await request(app).get('/api/v1/nope');
  assert.equal(res.status, 404);
  assert.equal(res.body.success, false);
  assert.equal(res.body.error.code, 'NOT_FOUND');
  assert.equal(res.body.error.requestId, res.headers['x-request-id']);
});

test('malformed JSON returns 400 INVALID_JSON without library details', async () => {
  const res = await request(app)
    .post('/api/v1/health')
    .set('Content-Type', 'application/json')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send('{"broken": ');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_JSON');
  assert.equal(JSON.stringify(res.body).includes('Unexpected'), false);
});

test('oversized JSON bodies return 413', async () => {
  const res = await request(app)
    .post('/api/v1/health')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ blob: 'x'.repeat(200 * 1024) });
  assert.equal(res.status, 413);
  assert.equal(res.body.error.code, 'PAYLOAD_TOO_LARGE');
});

test('rate limiting returns a standard 429 response', async () => {
  await request(limitedApp).get('/api/v1/health');
  await request(limitedApp).get('/api/v1/health');
  const res = await request(limitedApp).get('/api/v1/health');
  assert.equal(res.status, 429);
  assert.equal(res.body.error.code, 'RATE_LIMITED');
});

test('validation middleware returns the standard error envelope', async () => {
  const res = await request(validationApp)
    .post('/api/v1/validate')
    .set('Origin', 'http://localhost:5173')
    .set('X-Requested-With', 'XMLHttpRequest')
    .send({ name: 'x' });
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'VALIDATION_ERROR');
  assert.equal(res.body.error.details[0].field, 'name');
});
