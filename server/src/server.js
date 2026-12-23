import { createHmac } from 'node:crypto';
import { ConfigError, loadEnvFile, parseConfig } from './config/index.js';
import { createLogger } from './utils/logger.js';
import { createApp } from './app.js';
import { createAuthService } from './modules/auth/authService.js';
import { createAuthRoutes } from './modules/auth/routes.js';
import { createSupabaseAuth } from './modules/auth/supabaseAuth.js';
import { createLoginThrottle } from './modules/auth/loginThrottle.js';
import { createAuditService } from './services/audit.js';
import { createAuditRoutes } from './modules/audit/routes.js';
import { createUserManagementService } from './modules/users/userManagementService.js';
import { createUserRoutes } from './modules/users/routes.js';
import { createCustomerAuthService } from './modules/auth/customerAuthService.js';
import { createCustomerProjectService } from './modules/customers/customerProjectService.js';
import { createCustomerRoutes } from './modules/customers/routes.js';
import { createMailService } from './services/mail.js';
import { assertRuntimeRole } from './db/assertRuntimeRole.js';

const SHUTDOWN_TIMEOUT_MS = 10_000;

async function main() {
  loadEnvFile();

  let config;
  try {
    config = parseConfig();
  } catch (error) {
    if (error instanceof ConfigError) {
      console.error(error.message);
      process.exit(1);
    }
    throw error;
  }

  const { default: db } = await import('./db/db.js');
  const logger = createLogger({ level: config.logLevel });
  const loginThrottle = createLoginThrottle({
    db,
    key: process.env.SUPABASE_SECRET_KEY,
  });
  const auditService = createAuditService({
    db,
    hashIp: (ip) =>
      createHmac('sha256', process.env.SUPABASE_SECRET_KEY)
        .update(ip)
        .digest('hex'),
  });
  const supabaseAuth = createSupabaseAuth();
  const mailService = createMailService();
  const authService = createAuthService({
    db,
    supabaseAuth,
    loginThrottle,
    auditService,
    sessionIdleMinutes: config.sessionIdleMinutes,
    sessionAbsoluteDays: config.sessionAbsoluteDays,
  });
  const userManagementService = createUserManagementService({
    db,
    supabaseAdmin: supabaseAuth,
    auditService,
    mailService,
    clientOrigins: config.clientOrigins,
  });
  const customerAuthService = createCustomerAuthService({
    db,
    supabaseAuth,
    loginThrottle,
    auditService,
    mailService,
    clientOrigins: config.clientOrigins,
  });
  const customerProjectService = createCustomerProjectService({
    db,
    auditService,
  });
  const authRoutes = createAuthRoutes({
    authService,
    sessionCookieName: config.sessionCookieName,
    cookieSecure: config.cookieSecure,
    sessionIdleMinutes: config.sessionIdleMinutes,
    userManagementService,
    customerAuthService,
  });
  const userRoutes = createUserRoutes({
    userManagementService,
    authService,
    sessionCookieName: config.sessionCookieName,
    cookieSecure: config.cookieSecure,
    sessionIdleMinutes: config.sessionIdleMinutes,
  });
  const auditRoutes = createAuditRoutes({
    auditService,
    authService,
    sessionCookieName: config.sessionCookieName,
    cookieSecure: config.cookieSecure,
    sessionIdleMinutes: config.sessionIdleMinutes,
  });
  const customerRoutes = createCustomerRoutes({
    customerProjectService,
    authService,
    sessionCookieName: config.sessionCookieName,
    cookieSecure: config.cookieSecure,
    sessionIdleMinutes: config.sessionIdleMinutes,
  });
  const app = createApp({
    logger,
    db,
    authRoutes,
    userRoutes,
    customerRoutes,
    auditRoutes,
    clientOrigins: config.clientOrigins,
    isProduction: config.isProduction,
    trustProxyHops: config.trustProxyHops,
    rateLimitMax: config.rateLimitMax,
    rateLimitWindowMs: config.rateLimitWindowMs,
  });

  try {
    await assertRuntimeRole(db);
    await db.$queryRaw`SELECT 1`;
    logger.info('database connection verified');
  } catch (error) {
    logger.fatal({ err: error }, 'database connection check failed');
    await db.$disconnect().catch(() => {});
    process.exit(1);
  }

  const server = app.listen(config.port, config.host, () => {
    logger.info(
      { host: config.host, port: config.port, env: config.nodeEnv },
      'server listening',
    );
  });

  let shuttingDown = false;
  const shutdown = async (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info({ signal }, 'shutting down');

    const forceExitTimer = setTimeout(() => {
      logger.error('forced shutdown after timeout');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);
    forceExitTimer.unref();
    server.closeIdleConnections?.();

    await new Promise((resolve) => {
      server.close(() => resolve());
    });

    try {
      await db.$disconnect();
      logger.info('database pool closed');
      clearTimeout(forceExitTimer);
      process.exit(0);
    } catch (error) {
      logger.error({ err: error }, 'error closing database pool');
      process.exit(1);
    }
  };

  process.on('SIGTERM', () => {
    void shutdown('SIGTERM');
  });
  process.on('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.on('unhandledRejection', (reason) => {
    logger.fatal({ err: reason }, 'unhandled promise rejection');
    process.exit(1);
  });
  process.on('uncaughtException', (error) => {
    logger.fatal({ err: error }, 'uncaught exception');
    process.exit(1);
  });
}

void main();
