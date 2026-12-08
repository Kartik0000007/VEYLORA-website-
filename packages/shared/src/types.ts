/**
 * Shared domain types for VEYLORA.
 *
 * These mirror the real Express API + PostgreSQL schema. `pg` returns DECIMAL
 * and BIGINT values as strings, so numeric fields accept `number | string`.
 */

export type Currency = 'INR' | 'USD' | 'EUR';
export type AvailabilityStatus = 'available' | 'out_of_stock' | 'pre_order';
export type AffiliateNetwork = 'Amazon Associates' | 'Other';
export type AdminRole = 'admin' | 'editor' | 'viewer';

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  category_id: number | null;
  name: string;
  slug: string;
  description: string | null;
  brand: string | null;
  price: string | number;
  original_price: string | number | null;
  currency: Currency | string;
  affiliate_url: string;
  image_url: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  target_audience: string | null;
  aesthetic: string | null;
  product_type: string | null;
  tags: string[];
  product_source: string | null;
  affiliate_network: AffiliateNetwork | string;
  availability_status: AvailabilityStatus | string;
  last_price_verified: string | null;
  last_content_update: string | null;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  /** Joined from categories in product queries. */
  category_name?: string | null;
  category_slug?: string | null;
  /** Window count returned by the list endpoint (admin pagination). */
  total_count?: number;
}

export interface Collection {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  products: Product[];
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  source: string;
  is_active: boolean;
  created_at: string;
}

export interface AdminUser {
  id: number;
  username: string;
  role: AdminRole | string;
  email?: string;
}

export interface LoginResponse {
  user: AdminUser;
  csrfToken: string;
}

export interface MeResponse {
  user: AdminUser;
}

export type SiteSettings = Record<string, string>;

export interface ProductInput {
  category_id?: number | null;
  name: string;
  slug?: string;
  description?: string | null;
  brand?: string | null;
  price: number | string;
  original_price?: number | string | null;
  currency?: Currency;
  affiliate_url: string;
  image_url: string;
  is_active?: boolean;
  is_featured?: boolean;
  sort_order?: number;
  target_audience?: string | null;
  aesthetic?: string | null;
  product_type?: string | null;
  tags?: string[];
  product_source?: string | null;
  affiliate_network?: AffiliateNetwork;
  availability_status?: AvailabilityStatus;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface CategoryInput {
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  is_active?: boolean;
  sort_order?: number;
  seo_title?: string | null;
  seo_description?: string | null;
}

export interface CollectionInput {
  name: string;
  slug: string;
  description?: string | null;
  image_url?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface ProductListQuery {
  category?: string;
  aesthetic?: string;
  featured?: boolean;
  /** Admin only: include inactive products. */
  active?: boolean;
  /** Admin only: exact status filter. */
  status?: 'published' | 'draft' | 'featured';
  q?: string;
  min_price?: number;
  max_price?: number;
  sort?: ProductSortField;
  order?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export type ProductSortField =
  | 'sort_order'
  | 'created_at'
  | 'updated_at'
  | 'name'
  | 'price';

export interface ApiErrorPayload {
  error?: string;
  details?: Array<{ field?: string; message: string; value?: unknown }>;
  message?: string;
}
