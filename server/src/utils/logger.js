import pino from 'pino';

/**
 * Structured JSON logger. Request logging code must never pass request bodies,
 * passwords, tokens or cookies to it; the redact list is only a safety net.
 */
export function createLogger({ level }) {
  return pino({
    level,
    base: { service: 'urjavya-power-server' },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'headers.authorization',
        'headers.cookie',
      ],
      censor: '[redacted]',
    },
  });
}
