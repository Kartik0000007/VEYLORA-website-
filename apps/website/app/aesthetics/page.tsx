import type { Metadata } from 'next';
import Link from 'next/link';
import EmptyState from '@/components/EmptyState';
import ProductGrid from '@/components/ProductGrid';
import SectionHeading from '@/components/SectionHeading';
import { getProducts } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import { AESTHETIC_MOODS, groupBy } from '@veylora/shared';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'Aesthetic Moods',
  description:
    'Explore 18 aesthetic worlds — from quiet luxury and old money to streetwear, dark academia and Y2K high-chic. Curated on VEYLORA.',
  path: '/aesthetics',
});

export default async function AestheticsPage({
  searchParams,
}: {
  searchParams: Promise<{ aesthetic?: string }>;
}) {
  const { aesthetic } = await searchParams;

  const [allProducts, filtered] = await Promise.all([
    getProducts({ limit: 100 }),
    aesthetic ? getProducts({ aesthetic, limit: 60 }) : Promise.resolve([]),
  ]);

  const grouped = groupBy(allProducts.filter((product) => Boolean(product.aesthetic)), (product) => product.aesthetic as string);
  const liveMoods = Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b));
  const moods = Array.from(new Set([...liveMoods, ...AESTHETIC_MOODS]));

  if (aesthetic) {
    return (
      <div className="shell py-10 sm:py-14">
        <div className="mb-8">
          <Link href="/aesthetics" className="font-sans text-[10px] uppercase tracking-wider text-outline hover:text-primary">
            ← All aesthetics
          </Link>
          <h1 className="mt-3 font-serif text-4xl text-on-surface sm:text-5xl">{aesthetic}</h1>
          <p className="mt-3 font-sans text-sm text-on-surface-variant">
            {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'} in this mood.
          </p>
        </div>
        {filtered.length > 0 ? (
          <ProductGrid products={filtered} />
        ) : (
          <EmptyState
            title="This mood is still being curated"
            description="No published pieces are tagged with this aesthetic yet. Explore another mood or the full archive."
            actionLabel="Browse the archive"
            actionHref="/shop"
          />
        )}
      </div>
    );
  }

  return (
    <div className="shell py-10 sm:py-14">
      <header className="mb-12 max-w-2xl">
        <p className="eyebrow mb-2">Moods</p>
        <h1 className="font-serif text-4xl text-on-surface sm:text-5xl">18 aesthetic worlds</h1>
        <p className="mt-4 font-sans text-sm leading-6 text-on-surface-variant">
          Every piece in the archive is tagged with a mood, so you can dress to a register rather than a rule. Choose an
          aesthetic to see the edit.
        </p>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {moods.map((mood, index) => {
          const count = grouped.get(mood)?.length || 0;
          return (
            <Link
              key={mood}
              href={`/aesthetics?aesthetic=${encodeURIComponent(mood)}`}
              className="group flex min-h-[140px] flex-col justify-between rounded-sm border border-outline-variant/40 bg-surface-container-low p-4 transition hover:border-primary/50"
            >
              <span className="font-sans text-[10px] uppercase tracking-wider text-outline">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="font-serif text-xl text-on-surface transition group-hover:text-primary">{mood}</span>
              <span className="font-sans text-[10px] uppercase tracking-wider text-primary/80">
                {count > 0 ? `${count} ${count === 1 ? 'piece' : 'pieces'} ↗` : 'Explore ↗'}
              </span>
            </Link>
          );
        })}
      </div>

      {liveMoods.length === 0 && (
        <div className="mt-12">
          <SectionHeading eyebrow="Live catalogue" title="Aesthetics are tagged as pieces are published" />
          <EmptyState
            title="No aesthetic tags yet"
            description="As the curator tags published products with aesthetic moods, the live counts will appear here."
            actionLabel="Browse the archive"
            actionHref="/shop"
          />
        </div>
      )}
    </div>
  );
}
