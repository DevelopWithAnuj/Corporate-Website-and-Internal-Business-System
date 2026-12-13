import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { startTestServer } from './helpers.js';

let server;
before(async () => {
  server = await startTestServer();
});
after(async () => {
  await server.close();
});

const get = (path, init) => fetch(`${server.baseUrl}${path}`, init);

test('GET /api/v1/health returns the success envelope and a request ID', async () => {
  const res = await get('/api/v1/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { success: true, data: { status: 'ok' } });
  assert.match(res.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
});

test('does not advertise the framework', async () => {
  const res = await get('/api/v1/health');
  assert.equal(res.headers.get('x-powered-by'), null);
});

test('echoes a safe request ID and replaces an unsafe one', async () => {
  const safe = await get('/api/v1/health', {
    headers: { 'X-Request-Id': 'abc12345-def' },
  });
  assert.equal(safe.headers.get('x-request-id'), 'abc12345-def');
  const unsafe = await get('/api/v1/health', {
    headers: { 'X-Request-Id': 'bad id with spaces' },
  });
  assert.match(unsafe.headers.get('x-request-id'), /^[0-9a-f-]{36}$/);
});

test('GET /api/v1/ready reports the database as not configured', async () => {
  const res = await get('/api/v1/ready');
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.data.checks.database, 'not_configured');
});

test('unknown routes return the standard 404 envelope', async () => {
  const res = await get('/api/v1/nope');
  assert.equal(res.status, 404);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.equal(body.error.code, 'NOT_FOUND');
  assert.equal(body.error.requestId, res.headers.get('x-request-id'));
});

test('malformed JSON returns 400 INVALID_JSON without library details', async () => {
  const res = await get('/api/v1/health', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"broken": ',
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.error.code, 'INVALID_JSON');
  assert.equal(JSON.stringify(body).includes('Unexpected'), false);
});

test('oversized JSON bodies return 413', async () => {
  const res = await get('/api/v1/health', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ blob: 'x'.repeat(200 * 1024) }),
  });
  assert.equal(res.status, 413);
  assert.equal((await res.json()).error.code, 'PAYLOAD_TOO_LARGE');
});
