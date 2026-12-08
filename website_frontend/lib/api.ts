import { createApiClient } from '@veylora/shared';

/**
 * Server-side API client. Uses the internal backend URL so server components
 * fetch directly (no CORS, no browser exposure). Falls back to localhost in
 * development. All pages handle API failure gracefully with empty states.
 */
export const API_BASE_URL =
  process.env.API_INTERNAL_URL ||
  process.env.API_PROXY_TARGET ||
  'http://localhost:5000';

export const serverApi = createApiClient({ baseUrl: API_BASE_URL.replace(/\/+$/, '') });

/** Run an API call, returning a fallback when the backend is unavailable. */
export async function safeFetch<T>(call: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await call();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[veylora] API request failed: ${message}`);
    return fallback;
  }
}
