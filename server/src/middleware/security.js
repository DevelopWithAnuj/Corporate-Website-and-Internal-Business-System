import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { CorsError, CsrfError } from '../utils/errors.js';

const DEFAULT_CLIENT_ORIGINS = Object.freeze(['http://localhost:5173']);

function originMatches(origin, allowedOrigins) {
  return allowedOrigins.includes(origin);
}

function readRequestOrigin(req) {
  const origin = req.get('origin');
  if (origin) return origin;

  const referer = req.get('referer');
  if (!referer) return undefined;

  try {
    return new URL(referer).origin;
  } catch {
    return undefined;
  }
}

export function createSecurityMiddleware({
  clientOrigins = DEFAULT_CLIENT_ORIGINS,
  isProduction = false,
  rateLimitMax = 100,
  rateLimitWindowMs = 15 * 60 * 1000,
  csrfHeaderName = 'x-requested-with',
  csrfHeaderValue = 'XMLHttpRequest',
} = {}) {
  const allowedOrigins = Object.freeze([...clientOrigins]);
  const allowedOriginSet = new Set(allowedOrigins);

  const headers = helmet({
    contentSecurityPolicy: {
      reportOnly: true,
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  });

  const corsMiddleware = cors({
    origin(origin, callback) {
      if (!origin || originMatches(origin, allowedOrigins)) {
        callback(null, true);
        return;
      }
      callback(new CorsError());
    },
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'X-Request-Id', 'X-Requested-With'],
    credentials: true,
    maxAge: 600,
  });

  const requestLimiter = rateLimit({
    windowMs: rateLimitWindowMs,
    limit: rateLimitMax,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
    handler(req, res) {
      res.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many requests. Please try again later.',
          requestId: req.id,
        },
      });
    },
  });

  const csrfProtection = (req, res, next) => {
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      next();
      return;
    }

    const requestOrigin = readRequestOrigin(req);
    if (!requestOrigin || !allowedOriginSet.has(requestOrigin)) {
      next(new CsrfError());
      return;
    }

    if (req.get(csrfHeaderName) !== csrfHeaderValue) {
      next(new CsrfError());
      return;
    }

    next();
  };

  const permissionsPolicy = (req, res, next) => {
    res.setHeader(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()',
    );
    next();
  };

  return Object.freeze({
    headers,
    cors: corsMiddleware,
    requestLimiter,
    csrfProtection,
    permissionsPolicy,
    allowedOriginSet,
    isProduction,
  });
}
