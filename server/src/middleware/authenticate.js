import { UnauthorizedError } from '../utils/errors.js';
import { buildSessionCookie, parseCookies } from '../modules/auth/session.js';

export function authenticateSession({
  authService,
  sessionCookieName,
  cookieSecure,
  sessionIdleMinutes,
}) {
  return async (req, res, next) => {
    try {
      const token = parseCookies(req.get('cookie'))[sessionCookieName];
      const result = await authService.authenticate(token, {
        ip: req.ip,
        requestId: req.id,
      });
      if (!result) return next(new UnauthorizedError());

      req.auth = { profile: result.profile, token };
      if (result.token) {
        res.setHeader(
          'Set-Cookie',
          buildSessionCookie({
            name: sessionCookieName,
            token: result.token,
            secure: cookieSecure,
            maxAgeSeconds: sessionIdleMinutes * 60,
          }),
        );
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
