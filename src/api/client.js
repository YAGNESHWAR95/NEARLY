export class ApiError extends Error {
  constructor(message, status, code = 'API_ERROR', traceId) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.traceId = traceId;
  }
}

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

export function resolveApiUrl(pathOrUrl) {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl;
  }
  if (pathOrUrl.startsWith('/api/v1') && API_BASE_URL !== '/api/v1') {
    const base = API_BASE_URL.endsWith('/') ? API_BASE_URL.slice(0, -1) : API_BASE_URL;
    return `${base}${pathOrUrl.slice('/api/v1'.length)}`;
  }
  return pathOrUrl;
}

const SESSION_STORAGE_KEY = 'nearly_auth_session';

export function getStoredSessionRaw() {
  try {
    return window.localStorage.getItem(SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredSessionRaw(value) {
  try {
    if (value === null) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, value);
    }
  } catch {
    // Ignore storage unavailability (e.g. private mode restrictions)
  }
}

let inMemoryAccessToken = null;
let onUnauthorizedCallback = null;

export function setAccessToken(token) {
  inMemoryAccessToken = token;
}

export function getAccessToken() {
  return inMemoryAccessToken;
}

export function setUnauthorizedHandler(handler) {
  onUnauthorizedCallback = handler;
}

let refreshPromise = null;

async function attemptTokenRefresh() {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const raw = getStoredSessionRaw();
      const parsed = raw ? JSON.parse(raw) : null;
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ refreshToken: parsed?.refreshToken }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      inMemoryAccessToken = data.accessToken;
      if (raw) {
        const next = { ...JSON.parse(raw), ...data };
        setStoredSessionRaw(JSON.stringify(next));
      }
      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiRequest(path, options = {}) {
  const { body, skipAuth = false, retryOnAuthFailure = true, headers, ...rest } = options;

  const mergedHeaders = new Headers(headers);
  if (body !== undefined && !(body instanceof FormData)) {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  if (!skipAuth && inMemoryAccessToken) {
    mergedHeaders.set('Authorization', `Bearer ${inMemoryAccessToken}`);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers: mergedHeaders,
      credentials: 'include',
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
            ? body
            : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(
      'Unable to reach the NEARLY server. Check your connection and try again.',
      0,
      'NETWORK_OFFLINE',
    );
  }

  if (response.status === 401 && !skipAuth && retryOnAuthFailure) {
    const newToken = await attemptTokenRefresh();
    if (newToken) {
      return apiRequest(path, { ...options, retryOnAuthFailure: false });
    }
    onUnauthorizedCallback?.();
  }

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    let code = 'HTTP_ERROR';
    let traceId;
    try {
      const payload = await response.json();
      message = payload.message || payload.error || message;
      code = payload.code || code;
      traceId = payload.traceId;
    } catch {
      // Non-JSON error body
    }
    throw new ApiError(message, response.status, code, traceId);
  }

  if (response.status === 204) {
    return undefined;
  }

  return response.json();
}
