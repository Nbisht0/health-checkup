const DEFAULT_TIMEOUT_MS = 8000;

let inMemoryToken = '';
let unauthorizedHandler = null;

export function setAuthToken(token) {
  inMemoryToken = typeof token === 'string' ? token : '';
}

export function getAuthToken() {
  return inMemoryToken;
}

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
}

export function notifyUnauthorizedIfNeeded(path, status) {
  if (
    status === 401 &&
    unauthorizedHandler &&
    !path.startsWith('/api/auth/login') &&
    !path.startsWith('/api/auth/register')
  ) {
    setAuthToken('');
    unauthorizedHandler();
  }
}

export class ApiRequestError extends Error {
  constructor(message, status = 500, code = 'API_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function apiRequest(path, options = {}) {
  const { timeoutMs = DEFAULT_TIMEOUT_MS, signal: externalSignal, ...fetchOptions } = options;

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort(new Error('Request timed out'));
  }, timeoutMs);

  const handleExternalAbort = () => {
    controller.abort(externalSignal?.reason || new Error('Request cancelled'));
  };

  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new ApiRequestError('Request was cancelled.', 0, 'REQUEST_ABORTED');
    }
    externalSignal.addEventListener('abort', handleExternalAbort, { once: true });
  }

  const isFormData = typeof FormData !== 'undefined' && fetchOptions.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    'X-Requested-With': 'XMLHttpRequest',
    ...(fetchOptions.headers || {}),
  };

  if (inMemoryToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  try {
    const response = await fetch(path, {
      credentials: 'include',
      ...fetchOptions,
      headers,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? await response.json()
      : null;

    if (!response.ok) {
      notifyUnauthorizedIfNeeded(path, response.status);
      const errorMessage =
        payload?.error?.message || `Request failed with status ${response.status}`;
      const errorCode = payload?.error?.code || 'HTTP_ERROR';
      throw new ApiRequestError(errorMessage, response.status, errorCode);
    }

    return payload;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }
    if (externalSignal?.aborted && !timedOut) {
      throw new ApiRequestError('Request was cancelled.', 0, 'REQUEST_ABORTED');
    }
    if (error.name === 'AbortError' || timedOut) {
      throw new ApiRequestError(
        'The request timed out while waiting for a response. Please try again.',
        504,
        'REQUEST_TIMEOUT'
      );
    }
    throw new ApiRequestError(
      error.message || 'Unable to reach the backend server.',
      0,
      'NETWORK_ERROR'
    );
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', handleExternalAbort);
    }
  }
}

export async function fetchAuthenticatedBlobUrl(path, signal) {
  const headers = {
    'X-Requested-With': 'XMLHttpRequest',
  };
  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const response = await fetch(path, {
    method: 'GET',
    credentials: 'include',
    headers,
    signal,
  });

  if (!response.ok) {
    notifyUnauthorizedIfNeeded(path, response.status);
    throw new ApiRequestError(`Unable to load photograph (${response.status}).`, response.status, 'PHOTO_LOAD_ERROR');
  }

  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

export function fetchBackendHealth() {
  return apiRequest('/api/health', { method: 'GET' });
}
