import type { Product } from './types';

/** Format a price using the product currency (defaults to INR / en-IN). */
export function formatPrice(
  value: string | number | null | undefined,
  currency = 'INR',
  locale = 'en-IN'
): string {
  const amount = typeof value === 'string' ? Number.parseFloat(value) : value;
  if (amount === null || amount === undefined || Number.isNaN(amount)) return '—';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: currency || 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount.toFixed(0)}`;
  }
}

export function numericPrice(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === '') return null;
  const parsed = typeof value === 'string' ? Number.parseFloat(value) : value;
  return Number.isFinite(parsed) ? parsed : null;
}

export function discountPercent(product: Pick<Product, 'price' | 'original_price'>): number {
  const price = numericPrice(product.price);
  const original = numericPrice(product.original_price);
  if (!price || !original || original <= price) return 0;
  return Math.round(((original - price) / original) * 100);
}

export function slugify(input: string): string {
  return String(input)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '');
}

/** Join class names, ignoring falsy values. */
export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ');
}

export function truncate(text: string | null | undefined, max = 140): string {
  if (!text) return '';
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function availabilityLabel(status: string | null | undefined): string {
  switch (status) {
    case 'out_of_stock':
      return 'Out of stock';
    case 'pre_order':
      return 'Pre-order';
    case 'available':
    default:
      return 'Available';
  }
}

/**
 * Hosts configured in next.config remotePatterns. Product images from other
 * hosts are still rendered with next/image but marked `unoptimized` so Next
 * never throws for an admin-supplied URL.
 */
const OPTIMIZABLE_IMAGE_HOSTS = [
  'm.media-amazon.com',
  'images-na.ssl-images-amazon.com',
  'images-eu.ssl-images-amazon.com',
  'amazon.in',
  'amazon.com',
];

export function isOptimizableImage(src: string | null | undefined): boolean {
  if (!src) return false;
  if (src.startsWith('/')) return true;
  try {
    const { hostname, protocol } = new URL(src);
    if (protocol !== 'https:') return false;
    return OPTIMIZABLE_IMAGE_HOSTS.some(
      (host) => hostname === host || hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

export function groupBy<T, K extends string | number>(items: T[], key: (item: T) => K): Map<K, T[]> {
  const map = new Map<K, T[]>();
  for (const item of items) {
    const k = key(item);
    const bucket = map.get(k);
    if (bucket) bucket.push(item);
    else map.set(k, [item]);
  }
  return map;
}
