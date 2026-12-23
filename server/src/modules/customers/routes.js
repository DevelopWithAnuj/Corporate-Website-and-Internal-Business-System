import { Router } from 'express';
import { z } from 'zod';
import { authenticateSession } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { registerRoutes } from '../../routes/registry.js';
import { sendSuccess } from '../../utils/respond.js';
import { PERMISSIONS } from '../auth/permissions.js';
import { CUSTOMER_PROJECT_STATUSES } from './customerProjectService.js';

const projectIdParams = z.object({ projectId: z.string().uuid() });

const createProjectBody = z
  .object({
    customerEmail: z.string().trim().email().max(254),
    title: z.string().trim().min(1).max(160),
  })
  .strict();

const updateStatusBody = z
  .object({
    status: z.enum(CUSTOMER_PROJECT_STATUSES),
    message: z.string().trim().max(1000).optional(),
  })
  .strict();

export function createCustomerRoutes({
  customerProjectService,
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
  });

  return registerRoutes(
    router,
    [
      {
        method: 'GET',
        path: '/me/projects',
        permission: PERMISSIONS.CUSTOMER_PROJECTS_READ_SELF,
        handlers: [
          async (req, res, next) => {
            try {
              const projects = await customerProjectService.listForCustomer(
                req.auth.profile.id,
              );
              return sendSuccess(res, { projects });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'GET',
        path: '/projects',
        permission: PERMISSIONS.CUSTOMER_PROJECTS_READ_ALL,
        handlers: [
          async (req, res, next) => {
            try {
              const projects = await customerProjectService.listForStaff(
                req.auth.profile,
              );
              return sendSuccess(res, { projects });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/projects',
        permission: PERMISSIONS.CUSTOMER_PROJECTS_MANAGE,
        handlers: [
          validate({ body: createProjectBody }),
          async (req, res, next) => {
            try {
              const project = await customerProjectService.create(
                req.auth.profile,
                req.body,
                context(req),
              );
              return sendSuccess(res, { project }, { status: 201 });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'PATCH',
        path: '/projects/:projectId/status',
        permission: PERMISSIONS.CUSTOMER_PROJECTS_MANAGE,
        handlers: [
          validate({ params: projectIdParams, body: updateStatusBody }),
          async (req, res, next) => {
            try {
              const project = await customerProjectService.updateStatus(
                req.auth.profile,
                req.validatedParams.projectId,
                req.body,
                context(req),
              );
              return sendSuccess(res, { project });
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
