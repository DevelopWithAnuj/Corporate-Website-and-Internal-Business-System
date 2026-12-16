import assert from 'node:assert/strict';
import { test } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { silentLogger } from '../helpers.js';

const app = createApp({ logger: silentLogger });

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
    .send('{"broken": ');
  assert.equal(res.status, 400);
  assert.equal(res.body.error.code, 'INVALID_JSON');
  assert.equal(JSON.stringify(res.body).includes('Unexpected'), false);
});

test('oversized JSON bodies return 413', async () => {
  const res = await request(app)
    .post('/api/v1/health')
    .send({ blob: 'x'.repeat(200 * 1024) });
  assert.equal(res.status, 413);
  assert.equal(res.body.error.code, 'PAYLOAD_TOO_LARGE');
});
