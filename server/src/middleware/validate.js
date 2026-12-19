import { ValidationError } from '../utils/errors.js';

function validatePart(schema, value) {
  if (!schema) return undefined;
  const result = schema.safeParse(value);
  if (result.success) return result.data;

  return result.error.issues.map((issue) => ({
    field: issue.path.join('.') || undefined,
    message: issue.message,
  }));
}

export function validate({ body, query, params } = {}) {
  return (req, res, next) => {
    const details = [
      validatePart(body, req.body),
      validatePart(query, req.query),
      validatePart(params, req.params),
    ].flatMap((value) => value ?? []);

    if (details.length > 0) {
      next(new ValidationError('Request validation failed.', details));
      return;
    }

    next();
  };
}
