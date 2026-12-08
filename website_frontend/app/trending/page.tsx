import type { Metadata } from 'next';
import Link from 'next/link';
import EmptyState from '@/components/EmptyState';
import ProductGrid from '@/components/ProductGrid';
import SectionHeading from '@/components/SectionHeading';
import { getFeaturedProducts, getProducts } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'Trending Curations',
  description: 'The most curated pieces in the VEYLORA archive right now — featured fashion finds from Amazon.in.',
  path: '/trending',
});

export default async function TrendingPage() {
  const [featured, newest] = await Promise.all([getFeaturedProducts(12), getProducts({ limit: 8 })]);

  return (
    <div className="shell py-10 sm:py-14">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow mb-2">Trending</p>
        <h1 className="font-serif text-4xl text-on-surface sm:text-5xl">The pieces in focus</h1>
        <p className="mt-4 font-sans text-sm leading-6 text-on-surface-variant">
          Featured curations selected by the atelier — the pieces defining the current archive.
        </p>
      </header>

      {featured.length > 0 ? (
        <ProductGrid products={featured} />
      ) : (
        <EmptyState
          title="No featured pieces yet"
          description="The curator has not marked any pieces as featured. New arrivals are still available in the archive."
          actionLabel="Browse the archive"
          actionHref="/shop"
        />
      )}

      {newest.length > 0 && (
        <section className="mt-16">
          <SectionHeading
            eyebrow="Fresh"
            title="Recently added"
            action={
              <Link href="/shop" className="btn-outline">
                Full archive
              </Link>
            }
          />
          <ProductGrid products={newest} />
        </section>
      )}
    </div>
  );
}
