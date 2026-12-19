import { Router } from 'express';
import { z } from 'zod';
import { validate } from '../../middleware/validate.js';
import { UnauthorizedError } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/respond.js';
import {
  buildSessionCookie,
  clearSessionCookie,
  parseCookies,
} from './session.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export function createAuthRoutes({
  authService,
  sessionCookieName,
  cookieSecure,
  sessionIdleMinutes,
}) {
  const router = Router();

  router.post(
    '/login',
    validate({ body: loginSchema }),
    async (req, res, next) => {
      try {
        const result = await authService.login(
          req.body.email,
          req.body.password,
        );
        if (!result.ok) throw new UnauthorizedError();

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
  );

  router.get('/me', async (req, res, next) => {
    try {
      const token = parseCookies(req.get('cookie'))[sessionCookieName];
      const profile = await authService.authenticate(token);
      if (!profile) throw new UnauthorizedError();
      return sendSuccess(res, { profile });
    } catch (error) {
      return next(error);
    }
  });

  router.post('/logout', async (req, res, next) => {
    try {
      const token = parseCookies(req.get('cookie'))[sessionCookieName];
      await authService.logout(token);
      res.setHeader(
        'Set-Cookie',
        clearSessionCookie({ name: sessionCookieName, secure: cookieSecure }),
      );
      return sendSuccess(res, { loggedOut: true });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
