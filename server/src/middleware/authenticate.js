import { UnauthorizedError } from '../utils/errors.js';
import {
  buildSessionCookie,
  hashSessionToken,
  parseCookies,
} from '../modules/auth/session.js';
import { runWithDatabaseScope, setDatabaseScope } from '../db/requestScope.js';

export function authenticateSession({
  authService,
  sessionCookieName,
  cookieSecure,
  sessionIdleMinutes,
}) {
  return async (req, res, next) => {
    const token = parseCookies(req.get('cookie'))[sessionCookieName];
    return runWithDatabaseScope(
      {
        accessMode: 'session',
        sessionTokenHash: token ? hashSessionToken(token) : undefined,
      },
      async () => {
        try {
          const result = await authService.authenticate(token, {
            ip: req.ip,
            requestId: req.id,
          });
          if (!result) return next(new UnauthorizedError());

          setDatabaseScope({
            accessMode: 'user',
            userId: result.profile.id,
            userRole: result.profile.role,
          });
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
      },
    );
  };
}
