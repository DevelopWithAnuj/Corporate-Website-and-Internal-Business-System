import assert from 'node:assert/strict';
import test from 'node:test';
import { createAuditService } from '../../src/services/audit.js';

test('audit records redact sensitive fields and hash IP addresses', async () => {
  let recorded;
  const service = createAuditService({
    db: {
      async $executeRaw(strings, ...values) {
        recorded = { sql: strings.join('?'), values };
        return 1;
      },
    },
    hashIp: (ip) => `hashed:${ip}`,
  });

  await service.record({
    action: 'auth.password.change',
    entityType: 'auth',
    ip: '192.0.2.10',
    requestId: 'request-1',
    after: {
      password: 'should-not-persist',
      nested: { sessionToken: 'should-not-persist' },
      safe: 'retained',
    },
  });

  assert.match(recorded.sql, /INSERT INTO "audit_logs"/);
  assert.doesNotMatch(recorded.sql, /RETURNING/i);
  assert.equal(recorded.values[6], 'hashed:192.0.2.10');
  assert.equal(recorded.values[7], 'request-1');
  assert.deepEqual(JSON.parse(recorded.values[5]), {
    password: '[REDACTED]',
    nested: { sessionToken: '[REDACTED]' },
    safe: 'retained',
  });
});

test('audit listing paginates deterministically and applies safe filters', async () => {
  let findManyQuery;
  let countQuery;
  const service = createAuditService({
    db: {
      $executeRaw: async () => 1,
      auditLog: {
        findMany: async (query) => {
          findManyQuery = query;
          return [{ id: 'audit-1' }];
        },
        count: async (query) => {
          countQuery = query;
          return 21;
        },
      },
    },
    hashIp: (ip) => ip,
  });
  const from = new Date('2026-12-01T00:00:00.000Z');
  const to = new Date('2026-12-19T23:59:59.000Z');

  const result = await service.list({
    page: 2,
    pageSize: 10,
    action: 'auth.login.failure',
    entityType: 'auth',
    from,
    to,
  });

  assert.deepEqual(findManyQuery.where, {
    action: 'auth.login.failure',
    entityType: 'auth',
    createdAt: { gte: from, lte: to },
  });
  assert.deepEqual(countQuery, { where: findManyQuery.where });
  assert.equal(findManyQuery.skip, 10);
  assert.equal(findManyQuery.take, 10);
  assert.deepEqual(findManyQuery.orderBy, [
    { createdAt: 'desc' },
    { id: 'desc' },
  ]);
  assert.deepEqual(result.pagination, {
    page: 2,
    pageSize: 10,
    total: 21,
    totalPages: 3,
  });
});
