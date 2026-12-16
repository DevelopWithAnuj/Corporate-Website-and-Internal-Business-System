import express from 'express';
import defaultRoutes from './routes/index.js';
import { requestId } from './middleware/requestId.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Builds the Express app without starting a server, so tests can use it.
 * Security middleware (helmet, CORS, CSRF, rate limits) arrives in URJ-022.
 */
export function createApp({ logger, routes = defaultRoutes } = {}) {
  if (!logger) {
    throw new Error('ceateApp requires a logger instance');
  }
  const app = express();
  app.disable('x-powered-by');

  app.set('trust proxy', 1);

  app.use(requestId);
  app.use(requestLogger(logger));
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/v1', routes);

  app.use(notFound);
  app.use(errorHandler(logger));
  return app;
}
