import { ConfigError, loadEnvFile, parseConfig } from './config/index.js';
import { createLogger } from './utils/logger.js';
import { createApp } from './app.js';
import { createAuthService } from './modules/auth/authService.js';
import { createAuthRoutes } from './modules/auth/routes.js';
import { createSupabaseAuth } from './modules/auth/supabaseAuth.js';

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
  const authService = createAuthService({
    db,
    supabaseAuth: createSupabaseAuth(),
    sessionIdleMinutes: config.sessionIdleMinutes,
    sessionAbsoluteDays: config.sessionAbsoluteDays,
  });
  const authRoutes = createAuthRoutes({
    authService,
    sessionCookieName: config.sessionCookieName,
    cookieSecure: config.cookieSecure,
    sessionIdleMinutes: config.sessionIdleMinutes,
  });
  const app = createApp({
    logger,
    db,
    authRoutes,
    clientOrigins: config.clientOrigins,
    isProduction: config.isProduction,
    trustProxyHops: config.trustProxyHops,
    rateLimitMax: config.rateLimitMax,
    rateLimitWindowMs: config.rateLimitWindowMs,
  });

  try {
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
