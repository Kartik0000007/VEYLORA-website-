import type { Metadata } from 'next';
import EmptyState from '@/components/EmptyState';
import CatalogControls from '@/components/CatalogControls';
import Pagination from '@/components/Pagination';
import ProductGrid from '@/components/ProductGrid';
import { PAGE_SIZE, getCategories, getProducts } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import type { ProductSortField } from '@veylora/shared';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'The Full Archive',
  description:
    'Browse every curated piece in the VEYLORA archive — clothing, footwear and accessories for men and women, sourced from Amazon.in.',
  path: '/shop',
});

interface ShopSearchParams {
  q?: string;
  category?: string;
  featured?: string;
  aesthetic?: string;
  sort?: string;
  order?: string;
  min_price?: string;
  max_price?: string;
  page?: string;
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopSearchParams> }) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(params.page || '1', 10) || 1);
  const sort = (params.sort as ProductSortField | undefined) || 'sort_order';
  const order = params.order === 'asc' || params.order === 'desc' ? params.order : sort === 'created_at' ? 'desc' : 'asc';
  const minPrice = params.min_price ? Number(params.min_price) : undefined;
  const maxPrice = params.max_price ? Number(params.max_price) : undefined;

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      q: params.q,
      category: params.category,
      featured: params.featured === 'true',
      aesthetic: params.aesthetic,
      sort,
      order,
      min_price: Number.isFinite(minPrice) ? minPrice : undefined,
      max_price: Number.isFinite(maxPrice) ? maxPrice : undefined,
      limit: PAGE_SIZE + 1,
      offset: (page - 1) * PAGE_SIZE,
    }),
  ]);

  const hasNext = products.length > PAGE_SIZE;
  const pageProducts = products.slice(0, PAGE_SIZE);
  const total = pageProducts[0]?.total_count;

  const activeCategory = categories.find((category) => category.slug === params.category);

  return (
    <div className="shell py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow mb-2">The archive</p>
        <h1 className="font-serif text-4xl text-on-surface sm:text-5xl">
          {activeCategory ? activeCategory.name : 'Every curated piece'}
        </h1>
        <p className="mt-4 font-sans text-sm leading-6 text-on-surface-variant">
          {activeCategory?.description ||
            'A living catalogue of fashion discoveries — clothing, footwear and accessories, verified against the live Amazon.in listing.'}
        </p>
        {typeof total === 'number' && total > 0 && (
          <p className="mt-3 font-sans text-[10px] uppercase tracking-wider text-outline">
            {total} {total === 1 ? 'piece' : 'pieces'} in this view
          </p>
        )}
      </header>

      <CatalogControls categories={categories} />

      <div className="mt-8">
        {pageProducts.length > 0 ? (
          <ProductGrid products={pageProducts} />
        ) : (
          <EmptyState
            title="No pieces match this view"
            description="The archive has no products for these filters yet. Clear the filters or explore the full catalogue."
            actionLabel="View the full archive"
            actionHref="/shop"
          />
        )}
      </div>

      <Pagination
        page={page}
        hasNext={hasNext}
        basePath="/shop"
        params={{
          q: params.q,
          category: params.category,
          featured: params.featured,
          aesthetic: params.aesthetic,
          sort: params.sort,
          order: params.order,
          min_price: params.min_price,
          max_price: params.max_price,
        }}
      />
    </div>
  );
}
