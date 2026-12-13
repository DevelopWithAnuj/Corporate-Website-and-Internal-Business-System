import express from 'express';
import routes from './routes/index.js';
import { requestId } from './middleware/requestId.js';
import { requestLogger } from './middleware/requestLogger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Builds the Express app without starting a server, so tests can use it.
 * Security middleware (helmet, CORS, CSRF, rate limits) arrives in URJ-022.
 */
export function createApp({ logger }) {
  const app = express();
  app.disable('x-powered-by');

  app.use(requestId);
  app.use(requestLogger(logger));
  app.use(express.json({ limit: '100kb' }));

  app.use('/api/v1', routes);

  app.use(notFound);
  app.use(errorHandler(logger));
  return app;
}
