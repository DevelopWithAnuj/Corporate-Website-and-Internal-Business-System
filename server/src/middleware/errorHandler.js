import { AppError } from '../utils/errors.js';

const GENERIC_MESSAGE = 'Something went wrong. Please try again later.';

/**
 * Maps any thrown value to a safe HTTP error. Unknown errors become a generic
 * 500: their message and stack go to the logs only, never to the client.
 */
function toHttpError(err) {
  if (err instanceof AppError) {
    return {
      statusCode: err.statusCode,
      code: err.code,
      message: err.message,
      details: err.details,
    };
  }
  if (err?.type === 'entity.too.large') {
    return {
      statusCode: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request body is too large.',
    };
  }
  if (err?.type === 'entity.parse.failed') {
    return {
      statusCode: 400,
      code: 'INVALID_JSON',
      message: 'Request body is not valid JSON.',
    };
  }
  const status = err?.statusCode ?? err?.status;
  if (Number.isInteger(status) && status >= 400 && status < 500) {
    return {
      statusCode: status,
      code: 'BAD_REQUEST',
      message: 'The request could not be processed.',
    };
  }
  return { statusCode: 500, code: 'INTERNAL_ERROR', message: GENERIC_MESSAGE };
}

export function errorHandler(logger) {
  return (err, req, res, next) => {
    if (res.headersSent) return next(err);

    const { statusCode, code, message, details } = toHttpError(err);
    const fields = {
      requestId: req.id,
      method: req.method,
      path: req.originalUrl?.split('?')[0],
      statusCode,
      code,
    };
    if (statusCode >= 500) logger.error({ ...fields, err }, 'request failed');
    else logger.warn(fields, 'request rejected');

    const error = { code, message, requestId: req.id };
    if (details && details.length > 0) error.details = details;
    return res.status(statusCode).json({ success: false, error });
  };
}
