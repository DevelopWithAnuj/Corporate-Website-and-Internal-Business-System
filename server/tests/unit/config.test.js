import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  ConfigError,
  loadEnvFile,
  parseConfig,
} from '../../src/config/index.js';

const valid = {
  NODE_ENV: 'development',
  PORT: '4000',
  CLIENT_ORIGIN: 'http://localhost:5173',
};

const problemsFor = (env) => {
  try {
    parseConfig(env);
  } catch (error) {
    assert.ok(error instanceof ConfigError);
    return error.problems;
  }
  return [];
};

test('accepts a valid configuration and applies defaults', () => {
  const config = parseConfig(valid);
  assert.equal(config.nodeEnv, 'development');
  assert.equal(config.isProduction, false);
  assert.equal(config.port, 4000);
  assert.equal(config.host, '127.0.0.1');
  assert.equal(config.logLevel, 'info');
  assert.equal(config.trustProxyHops, 1);
  assert.equal(config.rateLimitMax, 100);
  assert.equal(config.rateLimitWindowMs, 15 * 60 * 1000);
  assert.equal(config.sessionIdleMinutes, 30);
  assert.equal(config.sessionAbsoluteDays, 30);
  assert.equal(config.cookieSecure, true);
  assert.equal(config.sessionCookieName, '__Host-sid');
  assert.deepEqual([...config.clientOrigins], ['http://localhost:5173']);
});

test('the returned config cannot be changed', () => {
  const config = parseConfig(valid);
  assert.throws(() => {
    config.port = 1;
  }, TypeError);
});

test('accepts several comma-separated origins', () => {
  const config = parseConfig({
    ...valid,
    CLIENT_ORIGIN: 'http://localhost:5173, http://127.0.0.1:5173',
  });
  assert.equal(config.clientOrigins.length, 2);
});

test('reports every problem at once when required values are missing', () => {
  const problems = problemsFor({});
  assert.equal(problems.length, 3);
  assert.match(problems.join('\n'), /NODE_ENV/);
  assert.match(problems.join('\n'), /PORT/);
  assert.match(problems.join('\n'), /CLIENT_ORIGIN/);
});

test('rejects an unknown NODE_ENV', () => {
  assert.match(problemsFor({ ...valid, NODE_ENV: 'staging' })[0], /NODE_ENV/);
});

test('rejects invalid ports', () => {
  for (const PORT of ['0', '65536', 'abc', '40.5', '-1', '']) {
    assert.match(problemsFor({ ...valid, PORT }).join('\n'), /PORT/, PORT);
  }
});

test('rejects a wildcard origin', () => {
  const problems = problemsFor({ ...valid, CLIENT_ORIGIN: '*' });
  assert.match(problems.join('\n'), /wildcard/);
});

test('rejects origins with a path, trailing slash or bad format', () => {
  for (const CLIENT_ORIGIN of [
    'http://localhost:5173/',
    'http://localhost:5173/app',
    'localhost:5173',
    'ftp://example.com',
  ]) {
    assert.ok(
      problemsFor({ ...valid, CLIENT_ORIGIN }).length > 0,
      CLIENT_ORIGIN,
    );
  }
});

test('requires https origins in production', () => {
  const insecure = { ...valid, NODE_ENV: 'production' };
  assert.match(problemsFor(insecure).join('\n'), /https in production/);
  const secure = {
    ...valid,
    NODE_ENV: 'production',
    CLIENT_ORIGIN: 'https://example.com',
  };
  assert.equal(parseConfig(secure).isProduction, true);
});

test('rejects an unknown LOG_LEVEL', () => {
  assert.match(problemsFor({ ...valid, LOG_LEVEL: 'loud' })[0], /LOG_LEVEL/);
});

test('accepts security and rate-limit configuration', () => {
  const config = parseConfig({
    ...valid,
    TRUST_PROXY_HOPS: '2',
    RATE_LIMIT_MAX: '25',
    RATE_LIMIT_WINDOW_MS: '60000',
    SESSION_IDLE_MINUTES: '45',
    SESSION_ABSOLUTE_DAYS: '14',
    COOKIE_SECURE: 'true',
    SESSION_COOKIE_NAME: '__Host-custom',
  });
  assert.equal(config.trustProxyHops, 2);
  assert.equal(config.rateLimitMax, 25);
  assert.equal(config.rateLimitWindowMs, 60_000);
  assert.equal(config.sessionIdleMinutes, 45);
  assert.equal(config.sessionAbsoluteDays, 14);
  assert.equal(config.cookieSecure, true);
  assert.equal(config.sessionCookieName, '__Host-custom');
});

test('rejects invalid security and rate-limit configuration', () => {
  const problems = problemsFor({
    ...valid,
    TRUST_PROXY_HOPS: '11',
    RATE_LIMIT_MAX: '0',
    RATE_LIMIT_WINDOW_MS: '999',
    SESSION_IDLE_MINUTES: '0',
    SESSION_ABSOLUTE_DAYS: '-1',
    COOKIE_SECURE: 'yes',
    SESSION_COOKIE_NAME: 'sid',
  });
  assert.match(problems.join('\n'), /TRUST_PROXY_HOPS/);
  assert.match(problems.join('\n'), /RATE_LIMIT_MAX/);
  assert.match(problems.join('\n'), /RATE_LIMIT_WINDOW_MS/);
  assert.match(problems.join('\n'), /SESSION_IDLE_MINUTES/);
  assert.match(problems.join('\n'), /SESSION_ABSOLUTE_DAYS/);
  assert.match(problems.join('\n'), /COOKIE_SECURE/);
  assert.match(problems.join('\n'), /SESSION_COOKIE_NAME/);
});

test('rejects disabling Secure on the __Host- session cookie', () => {
  assert.match(
    problemsFor({ ...valid, COOKIE_SECURE: 'false' }).join('\n'),
    /__Host- cookies require Secure/,
  );
});

test('loadEnvFile reads a file when it exists and ignores a missing file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'urjavya-env-'));
  const file = path.join(dir, '.env');
  fs.writeFileSync(file, 'URJAVYA_TEST_VALUE=hello\n');
  try {
    loadEnvFile(file);
    assert.equal(process.env.URJAVYA_TEST_VALUE, 'hello');
    assert.doesNotThrow(() => loadEnvFile(path.join(dir, 'missing.env')));
  } finally {
    delete process.env.URJAVYA_TEST_VALUE;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
