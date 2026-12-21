import assert from 'node:assert/strict';
import test from 'node:test';
import { createLoginThrottle } from '../../src/modules/auth/loginThrottle.js';

function createDb() {
  const attempts = [];
  return {
    attempts,
    authLoginAttempt: {
      count: async ({ where }) =>
        attempts.filter((attempt) => {
          const matchesIdentifier =
            !where.identifierHash ||
            attempt.identifierHash === where.identifierHash;
          const matchesIp = !where.ipHash || attempt.ipHash === where.ipHash;
          return (
            matchesIdentifier &&
            matchesIp &&
            attempt.failedAt > where.failedAt.gt
          );
        }).length,
      create: async ({ data }) => attempts.push(data),
      deleteMany: async ({ where }) => {
        const before = attempts.length;
        for (let index = attempts.length - 1; index >= 0; index -= 1) {
          const attempt = attempts[index];
          if (
            (where.identifierHash &&
              attempt.identifierHash === where.identifierHash) ||
            (where.failedAt && attempt.failedAt < where.failedAt.lt)
          ) {
            attempts.splice(index, 1);
          }
        }
        return { count: before - attempts.length };
      },
    },
  };
}

test('progressively delays failures for one account without locking it', async () => {
  const db = createDb();
  const delays = [];
  const throttle = createLoginThrottle({
    db,
    key: 'test-key-with-at-least-thirty-two-characters',
    now: () => new Date('2026-12-19T00:00:00.000Z'),
    sleep: async (delay) => delays.push(delay),
  });

  assert.equal(await throttle.delay('staff@example.com', '192.0.2.1'), 0);
  await throttle.recordFailure('staff@example.com', '192.0.2.1');
  assert.equal(await throttle.delay('staff@example.com', '192.0.2.1'), 1000);
  await throttle.recordFailure('staff@example.com', '192.0.2.1');
  assert.equal(await throttle.delay('staff@example.com', '192.0.2.1'), 2000);

  for (let attempt = 0; attempt < 10; attempt += 1) {
    await throttle.recordFailure('staff@example.com', '192.0.2.1');
  }
  assert.equal(await throttle.delay('staff@example.com', '192.0.2.1'), 30_000);
  assert.deepEqual(delays, [1000, 2000, 30_000]);
});

test('applies a small shared-IP delay only after the configured threshold', async () => {
  const db = createDb();
  const throttle = createLoginThrottle({
    db,
    key: 'test-key-with-at-least-thirty-two-characters',
    now: () => new Date('2026-12-19T00:00:00.000Z'),
    sleep: async () => {},
  });

  for (let attempt = 0; attempt < 50; attempt += 1) {
    await throttle.recordFailure(`staff${attempt}@example.com`, '192.0.2.1');
  }
  assert.equal(await throttle.delay('new@example.com', '192.0.2.1'), 100);
  for (let attempt = 0; attempt < 10; attempt += 1) {
    await throttle.recordFailure(`more${attempt}@example.com`, '192.0.2.1');
  }
  assert.equal(await throttle.delay('new@example.com', '192.0.2.1'), 2000);
});

test('stores only keyed account hashes and clears failures after successful login', async () => {
  const db = createDb();
  const throttle = createLoginThrottle({
    db,
    key: 'test-key-with-at-least-thirty-two-characters',
    now: () => new Date('2026-12-19T00:00:00.000Z'),
    sleep: async () => {},
  });

  await throttle.recordFailure('Staff@Example.com', '192.0.2.1');
  assert.notEqual(db.attempts[0].identifierHash, 'staff@example.com');
  assert.notEqual(db.attempts[0].ipHash, '192.0.2.1');
  await throttle.clearIdentifier('staff@example.com');
  assert.equal(db.attempts.length, 0);
});
