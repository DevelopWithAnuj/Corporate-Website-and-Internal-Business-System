export class ApiError extends Error {
  constructor({
    code = 'REQUEST_FAILED',
    message = 'Request failed.',
    requestId,
  } = {}) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.requestId = requestId;
  }
}

let unauthorizedHandler;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

export async function apiRequest(path, options = {}) {
  const { body, headers, signal, ...requestOptions } = options;
  const isMutation = body !== undefined;
  let response;
  try {
    response = await fetch(`/api/v1${path}`, {
      ...requestOptions,
      credentials: 'include',
      signal,
      headers: {
        Accept: 'application/json',
        ...(isMutation
          ? {
              'Content-Type': 'application/json',
              'X-Requested-With': 'XMLHttpRequest',
            }
          : {}),
        ...headers,
      },
      body: isMutation ? JSON.stringify(body) : undefined,
    });
  } catch (caught) {
    if (caught?.name === 'AbortError') throw caught;
    throw new ApiError({
      code: 'NETWORK_ERROR',
      message: 'Unable to reach the server.',
    });
  }

  let payload;
  try {
    payload = await response.json();
  } catch {
    payload = undefined;
  }

  if (response.ok) {
    return payload?.data;
  }

  if (response.status === 401) {
    unauthorizedHandler?.();
  }

  const error = payload?.error;
  throw new ApiError({
    code: error?.code,
    message: error?.message || 'Request failed.',
    requestId: error?.requestId,
  });
}

export const apiClient = Object.freeze({
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) =>
    apiRequest(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) =>
    apiRequest(path, { ...options, method: 'PATCH', body }),
  delete: (path, body, options) =>
    apiRequest(path, { ...options, method: 'DELETE', body }),
});
