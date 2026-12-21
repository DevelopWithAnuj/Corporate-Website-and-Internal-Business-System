import { Router } from 'express';
import { ServiceUnavailableError } from '../utils/errors.js';
import { sendSuccess } from '../utils/respond.js';
import { registerRoutes } from './registry.js';

export function createRoutes({ db } = {}) {
  const router = Router();

  return registerRoutes(router, [
    {
      method: 'GET',
      path: '/health',
      public: true,
      handlers: [(req, res) => sendSuccess(res, { status: 'ok' })],
    },
    {
      method: 'GET',
      path: '/ready',
      public: true,
      handlers: [
        async (req, res, next) => {
          if (!db) {
            return sendSuccess(res, {
              status: 'ready',
              checks: { database: 'not_configured' },
            });
          }

          try {
            await db.$queryRaw`SELECT 1`;
            return sendSuccess(res, {
              status: 'ready',
              checks: { database: 'ok' },
            });
          } catch {
            return next(
              new ServiceUnavailableError('Database is unavailable.'),
            );
          }
        },
      ],
    },
  ]);
}

export default createRoutes();
