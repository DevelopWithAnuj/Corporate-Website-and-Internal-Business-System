import fs from 'node:fs';
import path from 'node:path';
import 'dotenv/config';

const NODE_ENVS = ['development', 'test', 'production'];
const LOG_LEVELS = [
  'fatal',
  'error',
  'warn',
  'info',
  'debug',
  'trace',
  'silent',
];

export class ConfigError extends Error {
  constructor(problems) {
    super(`Invalid configuration:\n- ${problems.join('\n- ')}`);
    this.name = 'ConfigError';
    this.problems = problems;
  }
}

/**
 * Loads server/.env into process.env when the file exists. Real deployments
 * set variables in the platform instead and have no file.
 */
export function loadEnvFile(file = path.resolve(process.cwd(), '.env')) {
  if (fs.existsSync(file)) process.loadEnvFile(file);
}

function parsePort(raw, problems) {
  if (!raw || !/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 65535) {
    problems.push(
      'PORT is required and must be a whole number from 1 to 65535',
    );
    return undefined;
  }

  return Number(raw);
}

function parseNonNegativeInteger(raw, name, defaultValue, problems) {
  if (raw === undefined || raw === '') return defaultValue;
  if (!/^\d+$/.test(raw)) {
    problems.push(`${name} must be a whole number`);
    return defaultValue;
  }

  function parsePositiveInteger(raw, name, defaultValue, problems) {
    const value = parseNonNegativeInteger(raw, name, defaultValue, problems);
    if (value < 1) problems.push(`${name} must be at least 1`);
    return value;
  }
  return Number(raw);
}

function parsePositiveInteger(raw, name, defaultValue, problems) {
  const value = parseNonNegativeInteger(raw, name, defaultValue, problems);
  if (value < 1) problems.push(`${name} must be at least 1`);
  return value;
}

function parseOrigins(raw, isProduction, problems) {
  if (!raw || !raw.trim()) {
    problems.push('CLIENT_ORIGIN is required (comma-separated origins)');
    return [];
  }
  const origins = [];
  for (const item of raw.split(',').map((value) => value.trim())) {
    if (!item) continue;
    if (item.includes('*')) {
      problems.push('CLIENT_ORIGIN must not contain a wildcard');
      continue;
    }
    let url;
    try {
      url = new URL(item);
    } catch {
      problems.push(`CLIENT_ORIGIN has an invalid origin: ${item}`);
      continue;
    }
    if (!['http:', 'https:'].includes(url.protocol) || url.origin !== item) {
      problems.push(
        `CLIENT_ORIGIN must be an origin such as https://example.com (no path or trailing slash): ${item}`,
      );
      continue;
    }
    if (isProduction && url.protocol !== 'https:') {
      problems.push(`CLIENT_ORIGIN must use https in production: ${item}`);
      continue;
    }
    origins.push(item);
  }
  return origins;
}

/**
 * Validates environment variables and returns an immutable config object.
 * Throws ConfigError listing every problem so the process can fail fast.
 */
export function parseConfig(env = process.env) {
  const problems = [];

  const nodeEnv = env.NODE_ENV;
  if (!NODE_ENVS.includes(nodeEnv)) {
    problems.push(
      `NODE_ENV is required and must be one of: ${NODE_ENVS.join(', ')}`,
    );
  }
  const isProduction = nodeEnv === 'production';

  const port = parsePort(env.PORT, problems);
  const clientOrigins = parseOrigins(env.CLIENT_ORIGIN, isProduction, problems);

  const host =
    env.HOST === undefined || env.HOST === '' ? '127.0.0.1' : env.HOST;

  const logLevel =
    env.LOG_LEVEL === undefined || env.LOG_LEVEL === ''
      ? 'info'
      : env.LOG_LEVEL;
  if (!LOG_LEVELS.includes(logLevel)) {
    problems.push(`LOG_LEVEL must be one of: ${LOG_LEVELS.join(', ')}`);
  }

  const trustProxyHops = parseNonNegativeInteger(
    env.TRUST_PROXY_HOPS,
    'TRUST_PROXY_HOPS',
    1,
    problems,
  );
  if (trustProxyHops > 10) {
    problems.push('TRUST_PROXY_HOPS must be from 0 to 10');
  }

  const rateLimitMax = parseNonNegativeInteger(
    env.RATE_LIMIT_MAX,
    'RATE_LIMIT_MAX',
    100,
    problems,
  );
  if (rateLimitMax < 1) {
    problems.push('RATE_LIMIT_MAX must be at least 1');
  }

  const rateLimitWindowMs = parseNonNegativeInteger(
    env.RATE_LIMIT_WINDOW_MS,
    'RATE_LIMIT_WINDOW_MS',
    15 * 60 * 1000,
    problems,
  );
  if (rateLimitWindowMs < 1000) {
    problems.push('RATE_LIMIT_WINDOW_MS must be at least 1000');
  }

  const sessionIdleMinutes = parsePositiveInteger(
    env.SESSION_IDLE_MINUTES,
    'SESSION_IDLE_MINUTES',
    30,
    problems,
  );
  const sessionAbsoluteDays = parsePositiveInteger(
    env.SESSION_ABSOLUTE_DAYS,
    'SESSION_ABSOLUTE_DAYS',
    30,
    problems,
  );
  const cookieSecure =
    env.COOKIE_SECURE === undefined || env.COOKIE_SECURE === ''
      ? isProduction
      : env.COOKIE_SECURE.toLowerCase() === 'true';
  if (
    env.COOKIE_SECURE !== undefined &&
    env.COOKIE_SECURE !== '' &&
    !['true', 'false'].includes(env.COOKIE_SECURE.toLowerCase())
  ) {
    problems.push('COOKIE_SECURE must be true or false');
  }

  const sessionCookieName =
    env.SESSION_COOKIE_NAME === undefined || env.SESSION_COOKIE_NAME === ''
      ? '__Host-sid'
      : env.SESSION_COOKIE_NAME;
  if (!/^__Host-[A-Za-z0-9_-]+$/.test(sessionCookieName)) {
    problems.push(
      'SESSION_COOKIE_NAME must use the __Host- prefix and contain only letters, numbers, hyphens and underscores',
    );
  }

  if (problems.length > 0) throw new ConfigError(problems);

  return Object.freeze({
    nodeEnv,
    isProduction,
    port,
    host,
    clientOrigins: Object.freeze(clientOrigins),
    logLevel,
    trustProxyHops,
    rateLimitMax,
    rateLimitWindowMs,
    sessionIdleMinutes,
    sessionAbsoluteDays,
    cookieSecure,
    sessionCookieName,
  });
}

function getDatabaseConfig() {
  const { DATABASE_URL, DB_SSL } = process.env;

  if (!DATABASE_URL || DATABASE_URL.trim() === '') {
    throw new Error(
      'Config Error: DATABASE_URL environment varibale missing or Empty',
    );
  }

  try {
    new URL(DATABASE_URL);
  } catch {
    throw new Error('Config Error: DATABASE_URL is not a valid URL format');
  }

  let isSSLEnabled = false;
  if (DB_SSL !== undefined && DB_SSL.trim() !== '') {
    const normalizedSsl = DB_SSL.trim().toLowerCase();

    if (normalizedSsl === 'true' || normalizedSsl === '1') {
      isSSLEnabled = true;
    } else if (normalizedSsl === 'false' || normalizedSsl === '0') {
      isSSLEnabled = false;
    } else {
      throw new Error(
        `Config Error: DB_SSL is value invalid ("${DB_SSL}"). Only "true" or "false" allowed.`,
      );
    }
  }

  return {
    db: {
      url: DATABASE_URL.trim(),
      ssl: isSSLEnabled,
    },
  };
}

const config = getDatabaseConfig();
export default config;
