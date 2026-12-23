import { ValidationError } from '../utils/errors.js';

function validatePart(schema, value) {
  if (!schema) return { data: value };
  const result = schema.safeParse(value);
  if (result.success) return { data: result.data };

  return {
    errors: result.error.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    })),
  };
}

export function validate({ body, query, params } = {}) {
  return (req, res, next) => {
    const bodyResult = validatePart(body, req.body);
    const queryResult = validatePart(query, req.query);
    const paramsResult = validatePart(params, req.params);
    const details = [
      bodyResult.errors,
      queryResult.errors,
      paramsResult.errors,
    ].flatMap((value) => value ?? []);

    if (details.length > 0) {
      next(new ValidationError('Request validation failed.', details));
      return;
    }

    if (body) req.body = bodyResult.data;
    if (query) req.validatedQuery = queryResult.data;
    if (params) req.validatedParams = paramsResult.data;
    next();
  };
}
