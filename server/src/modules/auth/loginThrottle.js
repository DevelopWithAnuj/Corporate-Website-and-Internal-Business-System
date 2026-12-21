import { createHmac } from 'node:crypto';

const WINDOW_MS = 15 * 60 * 1000;
const ACCOUNT_BASE_DELAY_MS = 1000;
const ACCOUNT_MAX_DELAY_MS = 30_000;
const IP_THRESHOLD = 50;
const IP_MAX_DELAY_MS = 2000;

function hashIdentifier(identifier, key) {
  return createHmac('sha256', key)
    .update(identifier.trim().toLowerCase())
    .digest('hex');
}

function hashIp(ip, key) {
  return createHmac('sha256', key).update(ip).digest('hex');
}

export function createLoginThrottle({
  db,
  key,
  now = () => new Date(),
  sleep = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds)),
}) {
  if (!key || key.length < 32) {
    throw new Error('AUTH_THROTTLE_KEY must contain at least 32 characters');
  }

  const identifierHash = (identifier) => hashIdentifier(identifier, key);
  const pruneExpired = (cutoff) =>
    db.authLoginAttempt.deleteMany({
      where: { failedAt: { lt: cutoff } },
    });

  return Object.freeze({
    identifierHash,
    async delay(identifier, ip) {
      const current = now();
      const windowStart = new Date(current.getTime() - WINDOW_MS);
      await pruneExpired(windowStart);
      const accountFailures = await db.authLoginAttempt.count({
        where: {
          identifierHash: identifierHash(identifier),
          failedAt: { gt: windowStart },
        },
      });
      const ipFailures = await db.authLoginAttempt.count({
        where: { ipHash: hashIp(ip, key), failedAt: { gt: windowStart } },
      });
      const accountDelay =
        accountFailures === 0
          ? 0
          : Math.min(
              ACCOUNT_BASE_DELAY_MS * 2 ** (accountFailures - 1),
              ACCOUNT_MAX_DELAY_MS,
            );
      const ipDelay =
        ipFailures < IP_THRESHOLD
          ? 0
          : Math.min(100 * 2 ** (ipFailures - IP_THRESHOLD), IP_MAX_DELAY_MS);
      const delayMs = Math.max(accountDelay, ipDelay);
      if (delayMs > 0) await sleep(delayMs);
      return delayMs;
    },
    async recordFailure(identifier, ip) {
      const current = now();
      await db.authLoginAttempt.create({
        data: {
          identifierHash: identifierHash(identifier),
          ipHash: hashIp(ip, key),
          failedAt: current,
        },
      });
      await pruneExpired(new Date(current.getTime() - WINDOW_MS));
    },
    async clearIdentifier(identifier) {
      await db.authLoginAttempt.deleteMany({
        where: { identifierHash: identifierHash(identifier) },
      });
    },
  });
}
