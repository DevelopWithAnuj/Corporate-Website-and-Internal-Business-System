import { randomUUID } from 'node:crypto';

// Only accept a caller-supplied ID if it is short and plain, so it cannot be
// used to inject odd characters into logs.
const SAFE_ID = /^[A-Za-z0-9-]{8,64}$/;

export function requestId(req, res, next) {
  const incoming = req.get('x-request-id');
  req.id = incoming && SAFE_ID.test(incoming) ? incoming : randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
}
