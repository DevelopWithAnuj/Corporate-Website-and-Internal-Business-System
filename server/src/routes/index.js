import { Router } from 'express';
import { sendSuccess } from '../utils/respond.js';

const router = Router();

router.get('/health', (req, res) => sendSuccess(res, { status: 'ok' }));

// Readiness will check the database once it exists (URJ-021). Until then the
// database check is reported as not configured instead of pretending to pass.
router.get('/ready', (req, res) =>
  sendSuccess(res, { status: 'ready', checks: { database: 'not_configured' } }),
);

export default router;
