import { Router } from 'express';
import { z } from 'zod';
import { authenticateSession } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { PERMISSIONS, STAFF_ROLES } from '../auth/permissions.js';
import { registerRoutes } from '../../routes/registry.js';
import { sendSuccess } from '../../utils/respond.js';

const userIdParams = z.object({ userId: z.string().uuid() });

const listQuery = z
  .object({
    page: z.coerce.number().int().min(1).max(10_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(100).default(50),
    role: z.enum(STAFF_ROLES).optional(),
    isActive: z
      .enum(['true', 'false'])
      .transform((value) => value === 'true')
      .optional(),
  })
  .strict();

const inviteBody = z
  .object({
    email: z.string().trim().email().max(254),
    fullName: z.string().trim().min(1).max(160),
    phone: z.string().trim().max(40).optional(),
    role: z.enum(STAFF_ROLES),
    managerId: z.string().uuid().optional(),
  })
  .strict();

const updateBody = z
  .object({
    fullName: z.string().trim().min(1).max(160).optional(),
    phone: z.string().trim().max(40).nullable().optional(),
    managerId: z.string().uuid().nullable().optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'At least one profile field is required.',
  });

const roleBody = z.object({ role: z.enum(STAFF_ROLES) }).strict();

export function createUserRoutes({
  userManagementService,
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
  const context = (req) => ({
    ip: req.ip,
    requestId: req.id,
    origin: req.get('origin'),
  });

  return registerRoutes(
    router,
    [
      {
        method: 'GET',
        path: '/',
        permission: PERMISSIONS.USERS_MANAGE,
        handlers: [
          validate({ query: listQuery }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.list({
                actor: req.auth.profile,
                ...req.validatedQuery,
              });
              return sendSuccess(res, result);
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/',
        permission: PERMISSIONS.USERS_MANAGE,
        handlers: [
          validate({ body: inviteBody }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.invite(
                req.auth.profile,
                req.body,
                context(req),
              );
              res.setHeader('Cache-Control', 'no-store');
              return sendSuccess(res, result, { status: 201 });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/:userId/invite',
        permission: PERMISSIONS.USERS_MANAGE,
        handlers: [
          validate({ params: userIdParams }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.reinvite(
                req.auth.profile,
                req.validatedParams.userId,
                context(req),
              );
              res.setHeader('Cache-Control', 'no-store');
              return sendSuccess(res, result);
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'PATCH',
        path: '/:userId',
        permission: PERMISSIONS.USERS_MANAGE,
        handlers: [
          validate({ params: userIdParams, body: updateBody }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.updateProfile(
                req.auth.profile,
                req.validatedParams.userId,
                req.body,
                context(req),
              );
              return sendSuccess(res, { user: result });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'PATCH',
        path: '/:userId/role',
        permission: PERMISSIONS.USERS_MANAGE,
        handlers: [
          validate({ params: userIdParams, body: roleBody }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.changeRole(
                req.auth.profile,
                req.validatedParams.userId,
                req.body.role,
                context(req),
              );
              return sendSuccess(res, { user: result });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/:userId/reset-password',
        permission: PERMISSIONS.USERS_MANAGE,
        handlers: [
          validate({ params: userIdParams }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.generateRecoveryLink(
                req.auth.profile,
                req.validatedParams.userId,
                context(req),
              );
              res.setHeader('Cache-Control', 'no-store');
              return sendSuccess(res, result);
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/:userId/disable',
        permission: PERMISSIONS.USERS_MANAGE,
        handlers: [
          validate({ params: userIdParams }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.disable(
                req.auth.profile,
                req.validatedParams.userId,
                context(req),
              );
              return sendSuccess(res, { user: result });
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
