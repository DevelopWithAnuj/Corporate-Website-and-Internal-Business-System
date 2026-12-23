import assert from 'node:assert/strict';
import test from 'node:test';
import { assertRuntimeRole } from '../../src/db/assertRuntimeRole.js';

function dbWithRole(role) {
  return {
    async $queryRaw() {
      return role ? [role] : [];
    },
  };
}

test('accepts the restricted app_role runtime connection', async () => {
  await assertRuntimeRole(
    dbWithRole({
      name: 'app_role',
      is_superuser: false,
      bypasses_rls: false,
    }),
  );
});

test('rejects a privileged runtime database role', async () => {
  for (const role of [
    { name: 'postgres', is_superuser: false, bypasses_rls: true },
    { name: 'app_role', is_superuser: true, bypasses_rls: false },
    { name: 'app_role', is_superuser: false, bypasses_rls: true },
  ]) {
    await assert.rejects(
      assertRuntimeRole(dbWithRole(role)),
      /must use app_role without superuser or RLS-bypass privileges/,
    );
  }
});

test('rejects a database connection with no identifiable role', async () => {
  await assert.rejects(
    assertRuntimeRole(dbWithRole(undefined)),
    /must use app_role without superuser or RLS-bypass privileges/,
  );
});

test('retries transient database reachability failures', async () => {
  const role = {
    name: 'app_role',
    is_superuser: false,
    bypasses_rls: false,
  };
  let attempts = 0;
  const db = {
    async $queryRaw() {
      attempts += 1;
      if (attempts < 2) {
        const error = new Error(
          "Can't reach database server at [database endpoint]",
        );
        error.name = 'PrismaClientInitializationError';
        throw error;
      }
      return [role];
    },
  };
  const originalWarn = console.warn;
  console.warn = () => {};
  try {
    await assertRuntimeRole(db);
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(attempts, 2);
});

test('does not retry non-connectivity database errors', async () => {
  let attempts = 0;
  const db = {
    async $queryRaw() {
      attempts += 1;
      const error = new Error('Authentication failed');
      error.name = 'PrismaClientInitializationError';
      throw error;
    },
  };
  await assert.rejects(assertRuntimeRole(db), /Authentication failed/);
  assert.equal(attempts, 1);
});
