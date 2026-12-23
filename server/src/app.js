import express from 'express';
import { createRoutes } from './routes/index.js';
import { requestId } from './middleware/requestId.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { createSecurityMiddleware } from './middleware/security.js';

/**
 * Builds the Express app without starting a server, so tests can use it.
 * Security middleware (helmet, CORS, CSRF, rate limits) arrives in URJ-022.
 */
export function createApp({
  logger,
  db,
  routes,
  authRoutes,
  auditRoutes,
  userRoutes,
  customerRoutes,
  clientOrigins,
  isProduction,
  trustProxyHops = 1,
  rateLimitMax,
  rateLimitWindowMs,
} = {}) {
  if (!logger) {
    throw new Error('createApp requires a logger instance');
  }
  const app = express();
  app.disable('x-powered-by');

  app.set('trust proxy', trustProxyHops);

  const security = createSecurityMiddleware({
    clientOrigins,
    isProduction,
    rateLimitMax,
    rateLimitWindowMs,
  });

  app.use(requestId);
  app.use(requestLogger(logger));
  app.use(security.headers);
  app.use(security.permissionsPolicy);
  app.use(security.cors);
  app.use(express.json({ limit: '100kb' }));
  app.use(security.csrfProtection);
  app.use(security.requestLimiter);

  app.use('/api/v1', routes ?? createRoutes({ db }));
  if (authRoutes) app.use('/api/v1/auth', authRoutes);
  if (userRoutes) app.use('/api/v1/users', userRoutes);
  if (customerRoutes) app.use('/api/v1/customer-projects', customerRoutes);
  if (auditRoutes) app.use('/api/v1/audit-logs', auditRoutes);

  app.use(notFound);
  app.use(errorHandler(logger));
  return app;
}
