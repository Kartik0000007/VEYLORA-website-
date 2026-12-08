import { ApiError, createApiClient } from '@veylora/shared';

/**
 * Admin API client. All requests are same-origin (`/api/...`) and proxied by
 * Next.js rewrites to the Express backend. This keeps the HttpOnly session
 * cookie and the readable XSRF-TOKEN cookie on the admin origin, so the
 * double-submit CSRF flow works without changing backend auth.
 */
export const api = createApiClient({ baseUrl: '' });

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 401 || error.status === 403);
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401) return 'Your session has expired. Please sign in again.';
    if (error.status === 403) return error.message || 'You do not have permission to do that.';
    if (error.status === 404) return error.message || 'Not found.';
    if (error.status === 409) return error.message || 'That value already exists.';
    if (error.status === 422) return error.message || 'The submitted data is invalid.';
    if (error.status === 429) return 'Too many requests. Please wait and try again.';
    if (error.status >= 500) return 'The server could not complete the request.';
    return error.message;
  }
  if (error instanceof Error) {
    if (error.message === 'Failed to fetch') return 'Cannot reach the backend API.';
    return error.message;
  }
  return 'Something went wrong.';
}

export function goToLogin(): void {
  if (typeof window !== 'undefined') {
    window.location.assign('/login');
  }
}
