import { authorize } from '../middleware/authorize.js';
import { isKnownPermission } from '../modules/auth/permissions.js';

const HTTP_METHODS = new Set([
  'GET',
  'POST',
  'PUT',
  'PATCH',
  'DELETE',
  'HEAD',
  'OPTIONS',
]);

export function assertRouteDeclarations(routes) {
  const seen = new Set();
  for (const route of routes) {
    const method = route.method?.toUpperCase();
    if (!HTTP_METHODS.has(method)) {
      throw new Error(`Invalid route method: ${route.method}`);
    }
    if (typeof route.path !== 'string' || !route.path.startsWith('/')) {
      throw new Error(`Invalid route path for ${method}`);
    }
    if (!Array.isArray(route.handlers) || route.handlers.length === 0) {
      throw new Error(`Route ${method} ${route.path} requires a handler`);
    }
    if (!route.handlers.every((handler) => typeof handler === 'function')) {
      throw new Error(`Route ${method} ${route.path} has an invalid handler`);
    }

    const key = `${method} ${route.path}`;
    if (seen.has(key)) throw new Error(`Duplicate route declaration: ${key}`);
    seen.add(key);

    if (route.public === true) {
      if (route.permission !== undefined) {
        throw new Error(`Public route ${key} cannot declare a permission`);
      }
      continue;
    }
    if (!isKnownPermission(route.permission)) {
      throw new Error(`Protected route ${key} requires a known permission`);
    }
  }
  return true;
}

export function registerRoutes(router, routes, { authenticate } = {}) {
  assertRouteDeclarations(routes);

  for (const route of routes) {
    const method = route.method.toLowerCase();
    const middleware = [];
    if (route.public !== true) {
      if (typeof authenticate !== 'function') {
        throw new Error(
          `Protected route ${route.method} ${route.path} requires authentication middleware`,
        );
      }
      middleware.push(authenticate, authorize(route.permission));
    }
    router[method](route.path, ...middleware, ...route.handlers);
  }

  return router;
}
