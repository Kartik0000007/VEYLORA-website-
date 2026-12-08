import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import ProductGrid from '@/components/ProductGrid';
import SectionHeading from '@/components/SectionHeading';
import { getCollections, getFeaturedProducts, getProducts } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import { isOptimizableImage } from '@veylora/shared';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'The Style Edit',
  description:
    'The VEYLORA Style Edit — editorial notes on dressing with intention, plus the pieces shaping the current archive.',
  path: '/style-edit',
});

export default async function StyleEditPage() {
  const [featured, newest, collections] = await Promise.all([
    getFeaturedProducts(6),
    getProducts({ limit: 4 }),
    getCollections(),
  ]);

  return (
    <div>
      <section className="border-b border-outline-variant/30">
        <div className="shell grid gap-10 py-14 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="eyebrow mb-3">The Style Edit</p>
            <h1 className="font-serif text-4xl leading-tight text-on-surface sm:text-5xl lg:text-6xl">
              Dressing with intention, not instruction.
            </h1>
            <p className="mt-5 max-w-xl font-sans text-sm leading-7 text-on-surface-variant">
              VEYLORA is built on a simple belief: the best wardrobe is edited, not accumulated. This is our running
              note on proportion, texture and restraint — paired with the pieces that earn their place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary">Shop the edit</Link>
              <Link href="/aesthetics" className="btn-outline">Browse by mood</Link>
            </div>
          </div>
          {newest[0] && (
            <Link href={`/product/${newest[0].slug}`} className="group relative block overflow-hidden rounded-sm border border-outline-variant/40">
              <div className="relative aspect-[4/5]">
                <Image
                  src={newest[0].image_url}
                  alt={newest[0].name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  unoptimized={!isOptimizableImage(newest[0].image_url)}
                  className="object-cover transition duration-700 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-x-0 bottom-0 gradient-fade-top p-6">
                  <p className="eyebrow">Cover story</p>
                  <p className="mt-1 font-serif text-2xl text-on-surface">{newest[0].name}</p>
                </div>
              </div>
            </Link>
          )}
        </div>
      </section>

      <section className="shell py-14 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow mb-3">Editorial notes</p>
            <h2 className="font-serif text-3xl text-on-surface">The three-piece rule</h2>
          </div>
          <div className="prose-luxe max-w-none">
            <p>
              Start with structure: a tailored shoulder, a clean line, a hem that falls exactly where it should. Then add
              texture — wool over silk, leather against cotton. Finally, one deliberate accent in champagne gold or
              burnished silver. Stop there.
            </p>
            <p>
              The archive is organised so this logic is easy to follow: browse by category for silhouette, by aesthetic
              for mood, and by collection for a complete point of view. Every piece links directly to its live Amazon.in
              listing, so the price you see is the price you pay.
            </p>
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="border-y border-outline-variant/30 bg-surface-container-lowest">
          <div className="shell py-14 sm:py-20">
            <SectionHeading eyebrow="The edit" title="Pieces earning their place" action={<Link href="/shop" className="btn-outline">Full archive</Link>} />
            <ProductGrid products={featured} />
          </div>
        </section>
      )}

      {collections.length > 0 && (
        <section className="shell py-14 sm:py-20">
          <SectionHeading eyebrow="Collections" title="Complete points of view" action={<Link href="/collections" className="btn-outline">All collections</Link>} />
          <div className="grid gap-4 md:grid-cols-3">
            {collections.slice(0, 3).map((collection) => (
              <Link key={collection.id} href={`/collections/${collection.slug}`} className="group rounded-sm border border-outline-variant/40 bg-surface-container-low p-6 transition hover:border-primary/50">
                <p className="font-sans text-[10px] uppercase tracking-wider text-outline">{collection.products.length} pieces</p>
                <h3 className="mt-3 font-serif text-2xl text-on-surface transition group-hover:text-primary">{collection.name}</h3>
                {collection.description && <p className="mt-2 line-clamp-3 font-sans text-sm leading-6 text-on-surface-variant">{collection.description}</p>}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
