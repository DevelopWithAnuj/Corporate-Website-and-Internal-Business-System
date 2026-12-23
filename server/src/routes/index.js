import { Router } from 'express';
import { sendSuccess } from '../utils/respond.js';

export function createRoutes({ db } = {}) {
  const router = Router();

  router.get('/health', (_req, res) => sendSuccess(res, { status: 'ok' }));

  router.get('/ready', async (_req, res) => {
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
      return res.status(503).json({
        success: false,
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Database is unavailable.',
        },
      });
    }
  });

  return router;
}

export default createRoutes();
