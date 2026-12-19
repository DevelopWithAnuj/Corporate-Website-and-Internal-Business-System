/**
 * Application errors. Services throw these and the central error handler turns
 * them into the standard error envelope (docs/TECHNICAL_ARCHITECTURE.md section 7).
 */
export class AppError extends Error {
  /**
   * @param {object} options
   * @param {number} options.statusCode HTTP status code.
   * @param {string} options.code Stable machine-readable code.
   * @param {string} options.message Safe text that may be shown to clients.
   * @param {Array<{field?: string, message: string}>} [options.details]
   */
  constructor({ statusCode, code, message, details }) {
    super(message);
    this.name = new.target.name;
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super({ statusCode: 404, code: 'NOT_FOUND', message });
  }
}

export class ValidationError extends AppError {
  constructor(message = 'Validation failed', details = []) {
    super({ statusCode: 400, code: 'VALIDATION_ERROR', message, details });
  }
}
export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service is unavailable') {
    super({ statusCode: 503, code: 'SERVICE_UNAVAILABLE', message });
  }
}

export class CorsError extends AppError {
  constructor(message = 'Origin is not allowed.') {
    super({ statusCode: 403, code: 'ORIGIN_NOT_ALLOWED', message });
  }
}

export class CsrfError extends AppError {
  constructor(message = 'Request could not be verified.') {
    super({ statusCode: 403, code: 'CSRF_FAILED', message });
  }
}
