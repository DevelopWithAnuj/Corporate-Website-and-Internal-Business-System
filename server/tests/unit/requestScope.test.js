import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createScopedPrismaClient,
  runWithDatabaseScope,
} from '../../src/db/requestScope.js';

function createFakePrisma() {
  const calls = [];
  const transaction = {
    async $queryRaw(strings, ...values) {
      calls.push({ type: 'scope', sql: strings.join('?'), values });
      return [];
    },
    profile: {
      async findUnique(args) {
        calls.push({ type: 'query', args });
        return args.where.id;
      },
      findMany() {},
      findFirst() {},
    },
  };
  const client = {
    profile: transaction.profile,
    async $transaction(callback) {
      return callback(transaction);
    },
  };
  return { db: createScopedPrismaClient(client), calls };
}

test('scoped Prisma model queries set transaction-local caller context', async () => {
  const { db, calls } = createFakePrisma();
  const result = await runWithDatabaseScope(
    {
      accessMode: 'user',
      userId: 'user-123',
      userRole: 'sales_executive',
    },
    () => db.profile.findUnique({ where: { id: 'user-123' } }),
  );

  assert.equal(result, 'user-123');
  assert.equal(calls[0].type, 'scope');
  assert.match(calls[0].sql, /set_config\('app\.access_mode'/);
  assert.ok(calls[0].values.includes('user-123'));
  assert.ok(calls[0].values.includes('sales_executive'));
  assert.deepEqual(calls[1], {
    type: 'query',
    args: { where: { id: 'user-123' } },
  });
});

test('concurrent requests keep their database identities isolated', async () => {
  const { db, calls } = createFakePrisma();
  await Promise.all(
    ['user-a', 'user-b'].map((userId) =>
      runWithDatabaseScope({ accessMode: 'user', userId }, async () => {
        await new Promise((resolve) => setTimeout(resolve, 5));
        await db.profile.findUnique({ where: { id: userId } });
      }),
    ),
  );

  const scopedUsers = calls
    .filter((call) => call.type === 'scope')
    .map((call) =>
      call.values.find((value) => value === 'user-a' || value === 'user-b'),
    );
  assert.deepEqual(scopedUsers.sort(), ['user-a', 'user-b']);
});
