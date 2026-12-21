import { Router } from 'express';
import { z } from 'zod';
import { authenticateSession } from '../../middleware/authenticate.js';
import { validate } from '../../middleware/validate.js';
import { sendSuccess } from '../../utils/respond.js';
import { buildSessionCookie, clearSessionCookie } from './session.js';
import { registerRoutes } from '../../routes/registry.js';
import { PERMISSIONS } from './permissions.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export function createAuthRoutes({
  authService,
  sessionCookieName,
  cookieSecure,
  sessionIdleMinutes,
  userManagementService,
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
        method: 'POST',
        path: '/forgot-password',
        public: true,
        handlers: [
          validate({
            body: z
              .object({ email: z.string().trim().email().max(254) })
              .strict(),
          }),
          async (req, res, next) => {
            try {
              const origin = req.get('origin');
              const redirectTo = `${origin || process.env.CLIENT_ORIGIN}/reset-password`;
              await authService.forgotPassword(req.body.email, {
                ip: req.ip,
                requestId: req.id,
                redirectTo,
              });
              return sendSuccess(res, {
                message:
                  'If an account matches that email, a password reset link has been sent.',
              });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/reset-password',
        public: true,
        handlers: [
          validate({
            body: z
              .object({
                accessToken: z.string().min(20).max(4096),
                password: z.string().min(12).max(128),
              })
              .strict(),
          }),
          async (req, res, next) => {
            try {
              await authService.resetPassword(
                req.body.accessToken,
                req.body.password,
                { ip: req.ip, requestId: req.id },
              );
              res.setHeader(
                'Set-Cookie',
                clearSessionCookie({
                  name: sessionCookieName,
                  secure: cookieSecure,
                }),
              );
              res.setHeader('Cache-Control', 'no-store');
              return sendSuccess(res, { reset: true });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/login',
        public: true,
        handlers: [
          validate({ body: loginSchema }),
          async (req, res, next) => {
            try {
              const result = await authService.login(
                req.body.email,
                req.body.password,
                { ip: req.ip, requestId: req.id },
              );
              if (!result.ok) {
                return res.status(401).json({
                  success: false,
                  error: {
                    code: 'UNAUTHORIZED',
                    message: 'Invalid email or password.',
                    requestId: req.id,
                  },
                });
              }

              res.setHeader(
                'Set-Cookie',
                buildSessionCookie({
                  name: sessionCookieName,
                  token: result.token,
                  secure: cookieSecure,
                  maxAgeSeconds: sessionIdleMinutes * 60,
                }),
              );
              return sendSuccess(res, { profile: result.profile });
            } catch (error) {
              return next(error);
            }
          },
        ],
      },
      {
        method: 'POST',
        path: '/accept-invite',
        public: true,
        handlers: [
          validate({
            body: z
              .object({
                token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
                password: z.string().min(12).max(128),
              })
              .strict(),
          }),
          async (req, res, next) => {
            try {
              const result = await userManagementService.acceptInvite(
                req.body,
                { ip: req.ip, requestId: req.id },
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
        method: 'GET',
        path: '/me',
        permission: PERMISSIONS.AUTH_SESSION_SELF,
        handlers: [
          (req, res) => sendSuccess(res, { profile: req.auth.profile }),
        ],
      },
      {
        method: 'POST',
        path: '/logout',
        permission: PERMISSIONS.AUTH_SESSION_SELF,
        handlers: [
          async (req, res, next) => {
            try {
              await authService.logout(req.auth.token);
              res.setHeader(
                'Set-Cookie',
                clearSessionCookie({
                  name: sessionCookieName,
                  secure: cookieSecure,
                }),
              );
              return sendSuccess(res, { loggedOut: true });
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
