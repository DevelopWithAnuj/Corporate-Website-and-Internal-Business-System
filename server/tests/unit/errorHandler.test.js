import assert from 'node:assert/strict';
import test from 'node:test';
import { errorHandler } from '../../src/middleware/errorHandler.js';
import { NotFoundError, ValidationError } from '../../src/utils/errors.js';

const run = (err, { headersSent = false } = {}) => {
  const logs = [];
  const logger = {
    error: (...args) => logs.push(['error', ...args]),
    warn: (...args) => logs.push(['warn', ...args]),
  };
  const result = { statusCode: undefined, body: undefined, nextArg: undefined };
  const res = {
    headersSent,
    status(code) {
      result.statusCode = code;
      return this;
    },
    json(body) {
      result.body = body;
      return this;
    },
  };
  const req = {
    id: 'req-12345678',
    method: 'GET',
    originalUrl: '/api/v1/x?code=secret',
  };
  errorHandler(logger)(err, req, res, (arg) => {
    result.nextArg = arg;
  });
  return { ...result, logs };
};

test('maps NotFoundError to the standard 404 envelope', () => {
  const { statusCode, body } = run(new NotFoundError('Nothing here'));
  assert.equal(statusCode, 404);
  assert.deepEqual(body, {
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'Nothing here',
      requestId: 'req-12345678',
    },
  });
});

test('includes validation details', () => {
  const { statusCode, body } = run(
    new ValidationError('Validation failed', [
      { field: 'phone', message: 'Required' },
    ]),
  );
  assert.equal(statusCode, 400);
  assert.deepEqual(body.error.details, [
    { field: 'phone', message: 'Required' },
  ]);
});

test('unknown errors become a generic 500 and never leak internals', () => {
  const secret = 'password=hunter2 at /srv/app/db.js:42';
  const error = new Error(secret);
  const { statusCode, body, logs } = run(error);
  assert.equal(statusCode, 500);
  assert.equal(body.error.code, 'INTERNAL_ERROR');
  assert.equal(JSON.stringify(body).includes('hunter2'), false);
  assert.equal(JSON.stringify(body).includes('db.js'), false);
  assert.equal(JSON.stringify(body).includes(error.stack), false);
  assert.equal(logs[0][0], 'error');
  assert.equal(logs[0][1].err, error);
});

test('maps body-parser errors without exposing library messages', () => {
  const tooLarge = run(
    Object.assign(new Error('raw'), { type: 'entity.too.large' }),
  );
  assert.equal(tooLarge.statusCode, 413);
  assert.equal(tooLarge.body.error.code, 'PAYLOAD_TOO_LARGE');
  const badJson = run(
    Object.assign(new Error('Unexpected token'), {
      type: 'entity.parse.failed',
    }),
  );
  assert.equal(badJson.statusCode, 400);
  assert.equal(badJson.body.error.code, 'INVALID_JSON');
  assert.equal(
    JSON.stringify(badJson.body).includes('Unexpected token'),
    false,
  );
});

test('other 4xx library errors keep their status with a generic message', () => {
  const { statusCode, body } = run(
    Object.assign(new Error('internal detail'), { status: 415 }),
  );
  assert.equal(statusCode, 415);
  assert.equal(body.error.code, 'BAD_REQUEST');
  assert.equal(JSON.stringify(body).includes('internal detail'), false);
});

test('logs the path without the query string', () => {
  const { logs } = run(new NotFoundError());
  assert.equal(logs[0][0], 'warn');
  assert.equal(logs[0][1].path, '/api/v1/x');
  assert.equal(JSON.stringify(logs).includes('secret'), false);
});

test('passes the error on when the response was already started', () => {
  const error = new Error('late');
  const { nextArg, body } = run(error, { headersSent: true });
  assert.equal(nextArg, error);
  assert.equal(body, undefined);
});
