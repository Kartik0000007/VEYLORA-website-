import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import EmptyState from '@/components/EmptyState';
import CatalogControls from '@/components/CatalogControls';
import Pagination from '@/components/Pagination';
import ProductGrid from '@/components/ProductGrid';
import { PAGE_SIZE, getCategories, getCategory, getProducts } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import type { ProductSortField } from '@veylora/shared';

export const dynamic = 'force-dynamic';

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ sort?: string; order?: string; page?: string; min_price?: string; max_price?: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) {
    return buildMetadata({ title: 'Category', path: `/categories/${slug}`, noIndex: true });
  }
  return buildMetadata({
    title: category.seo_title || `${category.name} — Curated Archive`,
    description: category.seo_description || category.description || `Shop the ${category.name} edit on VEYLORA.`,
    path: `/categories/${category.slug}`,
    image: category.image_url,
  });
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params;
  const query = await searchParams;
  const page = Math.max(1, Number.parseInt(query.page || '1', 10) || 1);
  const sort = (query.sort as ProductSortField | undefined) || 'sort_order';
  const order = query.order === 'asc' || query.order === 'desc' ? query.order : sort === 'created_at' ? 'desc' : 'asc';

  const category = await getCategory(slug);
  if (!category) notFound();

  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts({
      category: slug,
      sort,
      order,
      min_price: query.min_price ? Number(query.min_price) : undefined,
      max_price: query.max_price ? Number(query.max_price) : undefined,
      limit: PAGE_SIZE + 1,
      offset: (page - 1) * PAGE_SIZE,
    }),
  ]);

  const hasNext = products.length > PAGE_SIZE;
  const pageProducts = products.slice(0, PAGE_SIZE);
  const total = pageProducts[0]?.total_count;

  return (
    <div className="shell py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow mb-2">Category</p>
        <h1 className="font-serif text-4xl text-on-surface sm:text-5xl">{category.name}</h1>
        <p className="mt-4 font-sans text-sm leading-6 text-on-surface-variant">
          {category.description || `Curated ${category.name.toLowerCase()} pieces, available on Amazon.in.`}
        </p>
        {typeof total === 'number' && total > 0 && (
          <p className="mt-3 font-sans text-[10px] uppercase tracking-wider text-outline">
            {total} {total === 1 ? 'piece' : 'pieces'}
          </p>
        )}
      </header>

      <CatalogControls categories={categories} showCategory={false} />

      <div className="mt-8">
        {pageProducts.length > 0 ? (
          <ProductGrid products={pageProducts} />
        ) : (
          <EmptyState
            title={`The ${category.name} edit is being prepared`}
            description="There are no published pieces in this category yet. Explore the rest of the archive while the curator adds new finds."
            actionLabel="Browse the full archive"
            actionHref="/shop"
          />
        )}
      </div>

      <Pagination
        page={page}
        hasNext={hasNext}
        basePath={`/categories/${slug}`}
        params={{
          sort: query.sort,
          order: query.order,
          min_price: query.min_price,
          max_price: query.max_price,
        }}
      />
    </div>
  );
}
