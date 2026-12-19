import { Router } from 'express';
import { ServiceUnavailableError } from '../utils/errors.js';
import { sendSuccess } from '../utils/respond.js';

export function createRoutes({ db } = {}) {
  const router = Router();

  router.get('/health', (req, res) => sendSuccess(res, { status: 'ok' }));

  router.get('/ready', async (req, res, next) => {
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
      return next(new ServiceUnavailableError('Database is unavailable.'));
    }
  });

  return router;
}

export default createRoutes();
