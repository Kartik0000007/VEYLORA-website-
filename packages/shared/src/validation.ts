import type { ProductInput } from './types';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const AMAZON_IN_HOSTS = new Set(['amazon.in', 'www.amazon.in']);

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim());
}

export function isValidSlug(value: string): boolean {
  return SLUG_PATTERN.test(value.trim());
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

/** The backend only accepts Amazon.in affiliate links. */
export function isValidAmazonInUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return (url.protocol === 'https:' || url.protocol === 'http:') && AMAZON_IN_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

export type FieldErrors = Record<string, string>;

export function validateProductInput(input: Partial<ProductInput>): FieldErrors {
  const errors: FieldErrors = {};

  if (!input.name || input.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  } else if (input.name.trim().length > 200) {
    errors.name = 'Name must not exceed 200 characters.';
  }

  const price = Number(input.price);
  if (input.price === undefined || input.price === null || Number.isNaN(price) || price < 0) {
    errors.price = 'Price must be a positive number.';
  }

  if (input.original_price !== undefined && input.original_price !== null && input.original_price !== '') {
    const original = Number(input.original_price);
    if (Number.isNaN(original) || original < 0) errors.original_price = 'Original price must be a positive number.';
  }

  if (!input.image_url || !isValidHttpUrl(input.image_url)) {
    errors.image_url = 'A valid image URL is required.';
  }

  if (!input.affiliate_url || !isValidAmazonInUrl(input.affiliate_url)) {
    errors.affiliate_url = 'Affiliate URL must be a valid amazon.in URL.';
  }

  if (input.category_id !== undefined && input.category_id !== null && !Number.isInteger(Number(input.category_id))) {
    errors.category_id = 'Category is invalid.';
  }

  if (input.seo_title && input.seo_title.length > 200) {
    errors.seo_title = 'SEO title must not exceed 200 characters.';
  }
  if (input.seo_description && input.seo_description.length > 500) {
    errors.seo_description = 'SEO description must not exceed 500 characters.';
  }

  return errors;
}

export function validateCategoryInput(input: { name?: string; slug?: string; image_url?: string | null }): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.name || input.name.trim().length < 2 || input.name.trim().length > 100) {
    errors.name = 'Name must be 2-100 characters.';
  }
  if (!input.slug || !isValidSlug(input.slug)) {
    errors.slug = 'Slug must be lowercase letters, numbers and single hyphens.';
  }
  if (input.image_url && !isValidHttpUrl(input.image_url)) {
    errors.image_url = 'Image URL must be a valid URL.';
  }
  return errors;
}

export function validateCollectionInput(input: { name?: string; slug?: string; image_url?: string | null }): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.name || input.name.trim().length < 2 || input.name.trim().length > 120) {
    errors.name = 'Name must be 2-120 characters.';
  }
  if (!input.slug || !isValidSlug(input.slug)) {
    errors.slug = 'Slug must be lowercase letters, numbers and single hyphens.';
  }
  if (input.image_url && !isValidHttpUrl(input.image_url)) {
    errors.image_url = 'Image URL must be a valid URL.';
  }
  return errors;
}
