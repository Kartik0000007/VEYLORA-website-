import type { Metadata } from 'next';
import Link from 'next/link';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';
import ProductGrid from '@/components/ProductGrid';
import SearchForm from '@/components/SearchForm';
import { PAGE_SIZE, getCategories, getProducts } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import type { ProductSortField } from '@veylora/shared';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'Search the Archive',
  description: 'Search the VEYLORA archive by name, brand, aesthetic or product type.',
  path: '/search',
  noIndex: true,
});

interface SearchPageProps {
  searchParams: Promise<{ q?: string; sort?: string; order?: string; page?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = await searchParams;
  const term = (query.q || '').trim();
  const page = Math.max(1, Number.parseInt(query.page || '1', 10) || 1);
  const sort = (query.sort as ProductSortField | undefined) || 'sort_order';
  const order = query.order === 'asc' || query.order === 'desc' ? query.order : sort === 'created_at' ? 'desc' : 'asc';

  const [categories, products] = term
    ? await Promise.all([
        getCategories(),
        getProducts({ q: term, sort, order, limit: PAGE_SIZE + 1, offset: (page - 1) * PAGE_SIZE }),
      ])
    : await Promise.all([getCategories(), Promise.resolve([])]);

  const hasNext = products.length > PAGE_SIZE;
  const results = products.slice(0, PAGE_SIZE);
  const total = results[0]?.total_count;

  return (
    <div className="shell py-10 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <p className="eyebrow mb-2">Search</p>
        <h1 className="font-serif text-4xl text-on-surface sm:text-5xl">
          {term ? `Results for “${term}”` : 'Search the archive'}
        </h1>
        <p className="mt-4 font-sans text-sm leading-6 text-on-surface-variant">
          Search by name, brand, aesthetic or product type. Results come directly from the live catalogue.
        </p>
      </header>

      <SearchForm initialQuery={term} />

      {!term && (
        <section className="mt-10">
          <h2 className="label-caps mb-4 text-primary">Browse by category</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/categories/${category.slug}`}
                className="rounded-full border border-outline-variant/50 px-4 py-2 font-sans text-[11px] uppercase tracking-wider text-on-surface-variant transition hover:border-primary hover:text-primary"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {term && (
        <div className="mt-8">
          {typeof total === 'number' && total > 0 && (
            <p className="mb-4 font-sans text-[10px] uppercase tracking-wider text-outline">
              {total} {total === 1 ? 'result' : 'results'}
            </p>
          )}
          {results.length > 0 ? (
            <ProductGrid products={results} />
          ) : (
            <EmptyState
              title="Nothing matched that search"
              description="Try a broader term, a brand name, or browse the archive by category."
              actionLabel="Browse the archive"
              actionHref="/shop"
            />
          )}
          <Pagination page={page} hasNext={hasNext} basePath="/search" params={{ q: term, sort: query.sort, order: query.order }} />
        </div>
      )}
    </div>
  );
}
