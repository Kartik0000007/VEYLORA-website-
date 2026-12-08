import type {
  ApiErrorPayload,
  Category,
  CategoryInput,
  Collection,
  CollectionInput,
  LoginResponse,
  MeResponse,
  NewsletterSubscriber,
  Product,
  ProductInput,
  ProductListQuery,
  SiteSettings,
} from './types';

export interface ApiClientOptions {
  /**
   * Base URL for the API. Use an absolute URL for direct cross-origin calls,
   * or an empty string / "/" to use same-origin requests (recommended for the
   * admin app, which proxies /api to the Express backend via Next.js rewrites
   * so the HttpOnly session cookie and XSRF-TOKEN cookie stay on one origin).
   */
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  /** Cookie name for the double-submit CSRF token. */
  csrfCookieName?: string;
  /** Header name expected by the backend. */
  csrfHeaderName?: string;
}

export class ApiError extends Error {
  status: number;
  data: ApiErrorPayload | null;

  constructor(message: string, status: number, data: ApiErrorPayload | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()!.split(';').shift() ?? null;
  return null;
}

async function parseBody(res: Response): Promise<unknown> {
  const contentType = res.headers.get('content-type') || '';
  if (res.status === 204) return null;
  if (contentType.includes('application/json')) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  try {
    const text = await res.text();
    return text || null;
  } catch {
    return null;
  }
}

export interface ApiClient {
  baseUrl: string;
  request<T>(path: string, options?: RequestOptions): Promise<T>;
  get<T>(path: string, options?: RequestOptions): Promise<T>;
  post<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  put<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  patch<T>(path: string, body?: unknown, options?: RequestOptions): Promise<T>;
  del<T>(path: string, options?: RequestOptions): Promise<T>;

  // Typed convenience endpoints (all hit the real backend).
  getProducts(query?: ProductListQuery): Promise<Product[]>;
  getProductBySlug(slug: string): Promise<Product>;
  getProductById(id: number): Promise<Product>;
  getCategories(options?: { includeInactive?: boolean }): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category>;
  getCollections(options?: { includeInactive?: boolean }): Promise<Collection[]>;
  getCollectionBySlug(slug: string): Promise<Collection>;
  getSettings(): Promise<SiteSettings>;
  subscribeNewsletter(email: string): Promise<{ message: string }>;
  login(username: string, password: string): Promise<LoginResponse>;
  me(): Promise<MeResponse>;
  logout(): Promise<{ message: string }>;
  createProduct(input: ProductInput): Promise<Product>;
  updateProduct(id: number, input: Partial<ProductInput>): Promise<Product>;
  deleteProduct(id: number): Promise<{ message: string }>;
  createCategory(input: CategoryInput): Promise<Category>;
  updateCategory(id: number, input: Partial<CategoryInput>): Promise<Category>;
  deleteCategory(id: number): Promise<{ message: string }>;
  createCollection(input: CollectionInput): Promise<Collection>;
  updateCollection(id: number, input: Partial<CollectionInput>): Promise<Collection>;
  setCollectionProducts(id: number, productIds: number[]): Promise<{ message: string; products: Product[] }>;
  deleteCollection(id: number): Promise<{ message: string }>;
  updateSetting(key: string, value: string): Promise<{ setting_key: string; setting_value: string }>;
  getNewsletterSubscribers(): Promise<NewsletterSubscriber[]>;
  deleteNewsletterSubscriber(id: number): Promise<{ message: string }>;
}

function buildQuery(query: ProductListQuery): string {
  const params = new URLSearchParams();
  if (query.category) params.set('category', query.category);
  if (query.aesthetic) params.set('aesthetic', query.aesthetic);
  if (query.featured) params.set('featured', 'true');
  if (query.active === false) params.set('active', 'false');
  if (query.status) params.set('status', query.status);
  if (query.q) params.set('q', query.q);
  if (query.min_price !== undefined) params.set('min_price', String(query.min_price));
  if (query.max_price !== undefined) params.set('max_price', String(query.max_price));
  if (query.sort) params.set('sort', query.sort);
  if (query.order) params.set('order', query.order);
  if (query.limit !== undefined) params.set('limit', String(query.limit));
  if (query.offset !== undefined) params.set('offset', String(query.offset));
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export function createApiClient(options: ApiClientOptions = {}): ApiClient {
  const baseUrl = (options.baseUrl ?? '').replace(/\/+$/, '');
  const doFetch = options.fetchImpl ?? fetch;
  const csrfCookieName = options.csrfCookieName ?? 'XSRF-TOKEN';
  const csrfHeaderName = options.csrfHeaderName ?? 'X-XSRF-TOKEN';

  async function request<T>(path: string, requestOptions: RequestOptions = {}): Promise<T> {
    const method = (requestOptions.method || 'GET').toUpperCase();
    const headers = new Headers(requestOptions.headers);

    if (requestOptions.body !== undefined && !(requestOptions.body instanceof FormData)) {
      headers.set('Content-Type', 'application/json');
    }

    if (MUTATING_METHODS.has(method)) {
      const csrf = readCookie(csrfCookieName);
      if (csrf) headers.set(csrfHeaderName, csrf);
    }

    const res = await doFetch(`${baseUrl}${path}`, {
      ...requestOptions,
      method,
      headers,
      credentials: 'include',
      body:
        requestOptions.body === undefined || requestOptions.body instanceof FormData
          ? (requestOptions.body as BodyInit | undefined)
          : JSON.stringify(requestOptions.body),
    });

    const data = await parseBody(res);

    if (!res.ok) {
      const payload = (data && typeof data === 'object' ? data : null) as ApiErrorPayload | null;
      const message =
        payload?.error ||
        payload?.message ||
        (typeof data === 'string' && data) ||
        `Request failed with status ${res.status}`;
      throw new ApiError(message, res.status, payload);
    }

    return data as T;
  }

  const client: ApiClient = {
    baseUrl,
    request,
    get: (path, opts) => request(path, { ...opts, method: 'GET' }),
    post: (path, body, opts) => request(path, { ...opts, method: 'POST', body }),
    put: (path, body, opts) => request(path, { ...opts, method: 'PUT', body }),
    patch: (path, body, opts) => request(path, { ...opts, method: 'PATCH', body }),
    del: (path, opts) => request(path, { ...opts, method: 'DELETE' }),

    getProducts: (query = {}) => request<Product[]>(`/api/products${buildQuery(query)}`),
    getProductBySlug: (slug) => request<Product>(`/api/products/${encodeURIComponent(slug)}`),
    getProductById: (id) => request<Product>(`/api/products/admin/${id}`),
    getCategories: (opts = {}) =>
      request<Category[]>(`/api/categories${opts.includeInactive ? '?active=false' : ''}`),
    getCategoryBySlug: (slug) => request<Category>(`/api/categories/${encodeURIComponent(slug)}`),
    getCollections: (opts = {}) =>
      request<Collection[]>(`/api/collections${opts.includeInactive ? '?active=false' : ''}`),
    getCollectionBySlug: (slug) => request<Collection>(`/api/collections/${encodeURIComponent(slug)}`),
    getSettings: () => request<SiteSettings>('/api/settings'),
    subscribeNewsletter: (email) =>
      request<{ message: string }>('/api/newsletter', { method: 'POST', body: { email, source: 'website' } }),
    login: (username, password) =>
      request<LoginResponse>('/api/auth/login', { method: 'POST', body: { username, password } }),
    me: () => request<MeResponse>('/api/auth/me'),
    logout: () => request<{ message: string }>('/api/auth/logout', { method: 'POST' }),
    createProduct: (input) => request<Product>('/api/products', { method: 'POST', body: input }),
    updateProduct: (id, input) => request<Product>(`/api/products/${id}`, { method: 'PUT', body: input }),
    deleteProduct: (id) => request<{ message: string }>(`/api/products/${id}`, { method: 'DELETE' }),
    createCategory: (input) => request<Category>('/api/categories', { method: 'POST', body: input }),
    updateCategory: (id, input) => request<Category>(`/api/categories/${id}`, { method: 'PUT', body: input }),
    deleteCategory: (id) => request<{ message: string }>(`/api/categories/${id}`, { method: 'DELETE' }),
    createCollection: (input) => request<Collection>('/api/collections', { method: 'POST', body: input }),
    updateCollection: (id, input) =>
      request<Collection>(`/api/collections/${id}`, { method: 'PUT', body: input }),
    setCollectionProducts: (id, productIds) =>
      request<{ message: string; products: Product[] }>(`/api/collections/${id}/products`, {
        method: 'PUT',
        body: { product_ids: productIds },
      }),
    deleteCollection: (id) => request<{ message: string }>(`/api/collections/${id}`, { method: 'DELETE' }),
    updateSetting: (key, value) =>
      request<{ setting_key: string; setting_value: string }>(`/api/settings/${encodeURIComponent(key)}`, {
        method: 'PUT',
        body: { setting_value: value },
      }),
    getNewsletterSubscribers: () => request<NewsletterSubscriber[]>('/api/newsletter'),
    deleteNewsletterSubscriber: (id) =>
      request<{ message: string }>(`/api/newsletter/${id}`, { method: 'DELETE' }),
  };

  return client;
}
