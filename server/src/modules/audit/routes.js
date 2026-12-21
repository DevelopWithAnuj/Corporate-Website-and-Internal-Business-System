import { z } from 'zod';
import { Router } from 'express';
import { authenticateSession } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { registerRoutes } from '../../routes/registry.js';
import { sendSuccess } from '../../utils/respond.js';

const querySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(50),
    action: z.string().trim().min(1).max(100).optional(),
    entityType: z.string().trim().min(1).max(60).optional(),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
  })
  .superRefine((query, context) => {
    if (query.from && query.to && query.from > query.to) {
      context.addIssue({
        code: 'custom',
        path: ['from'],
        message: 'from must be earlier than or equal to to.',
      });
    }
  });

export function createAuditRoutes({
  auditService,
  authService,
  sessionCookieName,
  cookieSecure,
  sessionIdleMinutes,
}) {
  const router = Router();
  const authenticate = authenticateSession({
    authService,
    sessionCookieName,
    cookieSecure,
    sessionIdleMinutes,
  });

  return registerRoutes(
    router,
    [
      {
        method: 'GET',
        path: '/',
        permission: 'audit:read',
        handlers: [
          validate({ query: querySchema }),
          async (req, res, next) => {
            try {
              const result = await auditService.list(req.validatedQuery);
              return sendSuccess(res, result);
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
    ],
    { authenticate },
  );
}
