import {
  hasPermission,
  isKnownPermission,
} from '../modules/auth/permissions.js';
import { ForbiddenError, UnauthorizedError } from '../utils/errors.js';

export function authorize(permission) {
  if (!isKnownPermission(permission)) {
    throw new Error(`Unknown permission declaration: ${permission}`);
  }

  return (req, res, next) => {
    if (!req.auth?.profile) return next(new UnauthorizedError());
    if (!hasPermission(req.auth.profile.role, permission)) {
      return next(new ForbiddenError());
    }
    return next();
  };
}
