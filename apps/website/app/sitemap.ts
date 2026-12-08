import type { MetadataRoute } from 'next';
import type { Product } from '@veylora/shared';
import { serverApi } from '@/lib/api';
import { SITE_URL } from '@/lib/metadata';

export const revalidate = 3600;

const PAGE_SIZE = 100;
const MAX_PRODUCTS = 5000;

async function getAllProducts() {
  const all: Product[] = [];
  for (let offset = 0; offset < MAX_PRODUCTS; offset += PAGE_SIZE) {
    const batch = await serverApi.getProducts({ limit: PAGE_SIZE, offset });
    all.push(...batch);
    if (batch.length < PAGE_SIZE) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITE_URL;
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/shop`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/aesthetics`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${base}/trending`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/style-edit`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/collections`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${base}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${base}/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${base}/affiliate-disclosure`, lastModified: now, changeFrequency: 'yearly', priority: 0.2 },
  ];

  try {
    const [categories, products, collections] = await Promise.all([
      serverApi.getCategories(),
      getAllProducts(),
      serverApi.getCollections(),
    ]);

    return [
      ...staticRoutes,
      ...categories.map((category) => ({
        url: `${base}/categories/${category.slug}`,
        lastModified: category.updated_at ? new Date(category.updated_at) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      })),
      ...products.map((product) => ({
        url: `${base}/product/${product.slug}`,
        lastModified: product.updated_at ? new Date(product.updated_at) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      })),
      ...collections.map((collection) => ({
        url: `${base}/collections/${collection.slug}`,
        lastModified: collection.updated_at ? new Date(collection.updated_at) : now,
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      })),
    ];
  } catch (error) {
    console.error('[veylora] sitemap: API unavailable, emitting static routes only', error);
    return staticRoutes;
  }
}
