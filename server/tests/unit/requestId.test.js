import assert from 'node:assert/strict';
import test from 'node:test';
import { requestId } from '../../src/middleware/requestId.js';

const run = (incoming) => {
  const headers = {};
  const req = {
    get: (name) => (name === 'x-request-id' ? incoming : undefined),
  };
  const res = { setHeader: (name, value) => (headers[name] = value) };
  let called = false;
  requestId(req, res, () => {
    called = true;
  });
  return { req, headers, called };
};

test('generates an ID when none is supplied and sets the header', () => {
  const { req, headers, called } = run(undefined);
  assert.equal(called, true);
  assert.match(req.id, /^[0-9a-f-]{36}$/);
  assert.equal(headers['X-Request-Id'], req.id);
});

test('keeps a safe caller-supplied ID', () => {
  const { req } = run('abc12345-def');
  assert.equal(req.id, 'abc12345-def');
});

test('replaces unsafe or malformed IDs', () => {
  for (const bad of [
    'short',
    'has spaces in it',
    'x'.repeat(65),
    'a;b=c&d1234',
  ]) {
    const { req } = run(bad);
    assert.notEqual(req.id, bad);
    assert.match(req.id, /^[0-9a-f-]{36}$/);
  }
});
