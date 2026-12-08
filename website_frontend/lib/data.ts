import {
  type Category,
  type Collection,
  type Product,
  type ProductListQuery,
  type SiteSettings,
} from '@veylora/shared';
import { safeFetch, serverApi } from './api';

export const PAGE_SIZE = 24;

export async function getCategories(includeInactive = false): Promise<Category[]> {
  return safeFetch(() => serverApi.getCategories({ includeInactive }), []);
}

export async function getCategory(slug: string): Promise<Category | null> {
  return safeFetch(async () => {
    try {
      return await serverApi.getCategoryBySlug(slug);
    } catch {
      return null;
    }
  }, null);
}

export async function getProducts(query: ProductListQuery = {}): Promise<Product[]> {
  return safeFetch(() => serverApi.getProducts(query), []);
}

export async function getProduct(slug: string): Promise<Product | null> {
  return safeFetch(async () => {
    try {
      return await serverApi.getProductBySlug(slug);
    } catch {
      return null;
    }
  }, null);
}

export async function getCollections(): Promise<Collection[]> {
  const collections = await safeFetch(() => serverApi.getCollections(), []);
  return collections.map(withPublicProductsOnly);
}

export async function getCollection(slug: string): Promise<Collection | null> {
  const collection = await safeFetch(async () => {
    try {
      return await serverApi.getCollectionBySlug(slug);
    } catch {
      return null;
    }
  }, null);
  return collection ? withPublicProductsOnly(collection) : null;
}

/**
 * The collection endpoints return every nested product, including drafts, for
 * authenticated admins. The public site must never render an unpublished
 * product, so filter the nested list here.
 */
function withPublicProductsOnly(collection: Collection): Collection {
  return {
    ...collection,
    products: collection.products.filter((product) => product.is_active),
  };
}

export async function getSettings(): Promise<SiteSettings> {
  return safeFetch(() => serverApi.getSettings(), {});
}

export async function getFeaturedProducts(limit = 8): Promise<Product[]> {
  return getProducts({ featured: true, limit });
}
