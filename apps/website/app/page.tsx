import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import EmptyState from '@/components/EmptyState';
import ProductGrid from '@/components/ProductGrid';
import SectionHeading from '@/components/SectionHeading';
import { getCategories, getCollections, getFeaturedProducts, getProducts, getSettings } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import {
  AESTHETIC_MOODS,
  formatPrice,
  isOptimizableImage,
  numericPrice,
} from '@veylora/shared';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'VEYLORA — Haute Curation Archive',
  description:
    'Every style. One destination. VEYLORA curates luxury clothing, footwear and accessories for men and women, discovered on Amazon.in.',
  path: '/',
});

export default async function HomePage() {
  const [settings, featured, categories, collections, newest] = await Promise.all([
    getSettings(),
    getFeaturedProducts(8),
    getCategories(),
    getCollections(),
    getProducts({ limit: 8 }),
  ]);

  const heroProduct = featured.find((product) => numericPrice(product.price) !== null) || newest[0];
  const heroImage = heroProduct?.image_url;
  const heroHeadline = settings.hero_headline || 'Every style. One destination.';
  const heroSubhead =
    settings.hero_subhead ||
    'A curated fashion discovery sanctuary bridging architectural editorial luxury with accessible pieces available on Amazon.in.';

  const manageCollections = collections.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-outline-variant/30">
        <div className="absolute inset-0">
          {heroImage ? (
            <Image
              src={heroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              unoptimized={!isOptimizableImage(heroImage)}
              className="object-cover opacity-25"
            />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(circle_at_70%_20%,rgba(226,195,145,0.14),transparent_60%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/80 to-surface/40" />
        </div>

        <div className="shell relative grid gap-10 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:py-28">
          <div className="animate-fade-up">
            <p className="eyebrow mb-5">Edition India · Curated on Amazon.in</p>
            <h1 className="max-w-3xl font-serif text-4xl leading-[1.05] text-balance text-on-surface sm:text-5xl lg:text-6xl">
              {heroHeadline}
            </h1>
            <p className="mt-6 max-w-xl font-sans text-sm leading-7 text-on-surface-variant sm:text-base">
              {heroSubhead}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-primary">
                Explore the archive
              </Link>
              <Link href="/aesthetics" className="btn-outline">
                Browse aesthetics
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-outline-variant/30 pt-6">
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-wider text-outline">Curated pieces</dt>
                <dd className="mt-1 font-serif text-2xl text-primary">{settings.curated_pieces_count || '12,000+'}</dd>
              </div>
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-wider text-outline">Aesthetic moods</dt>
                <dd className="mt-1 font-serif text-2xl text-primary">{settings.aesthetics_count || '18'}</dd>
              </div>
              <div>
                <dt className="font-sans text-[10px] uppercase tracking-wider text-outline">Verified deals</dt>
                <dd className="mt-1 font-serif text-2xl text-primary">Amazon.in</dd>
              </div>
            </dl>
          </div>

          <div className="hidden lg:block">
            {heroProduct ? (
              <Link
                href={`/product/${heroProduct.slug}`}
                className="group relative block overflow-hidden rounded-sm border border-primary/20 bg-surface-container-low"
              >
                <div className="relative aspect-[4/5]">
                  <Image
                    src={heroProduct.image_url}
                    alt={heroProduct.name}
                    fill
                    sizes="(max-width: 1024px) 0px, 480px"
                    unoptimized={!isOptimizableImage(heroProduct.image_url)}
                    className="object-cover transition duration-700 group-hover:scale-[1.02]"
                  />
                  <div className="absolute inset-x-0 bottom-0 gradient-fade-top p-5">
                    <p className="eyebrow">The cover piece</p>
                    <p className="mt-1 font-serif text-xl text-on-surface">{heroProduct.name}</p>
                    <p className="mt-1 font-sans text-sm text-primary">
                      {formatPrice(heroProduct.price, heroProduct.currency || 'INR')}
                    </p>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="flex aspect-[4/5] items-center justify-center rounded-sm border border-outline-variant/40 bg-surface-container-low">
                <span className="font-serif text-2xl tracking-[0.3em] text-primary/60">VEYLORA</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="shell py-14 sm:py-20">
        <SectionHeading
          eyebrow={settings.featured_section_heading ? 'Featured' : 'The curated selection'}
          title={settings.featured_section_heading || 'Pieces worth keeping'}
          description="Hand-picked fashion finds, verified against the live Amazon.in catalogue. Prices update with the source listing."
          action={
            <Link href="/shop?featured=true" className="btn-outline">
              View all featured
            </Link>
          }
        />
        {featured.length > 0 ? (
          <ProductGrid products={featured} />
        ) : (
          <EmptyState
            title="The archive is being prepared"
            description="Curated pieces will appear here as soon as the catalogue is published. The full archive is one click away."
            actionLabel="Browse the full archive"
            actionHref="/shop"
          />
        )}
      </section>

      {/* Categories */}
      <section className="border-y border-outline-variant/30 bg-surface-container-lowest">
        <div className="shell py-14 sm:py-20">
          <SectionHeading
            eyebrow="Discovery"
            title="Shop by category"
            description="From architectural tailoring to hand-finished footwear — the archive is organised for the way you shop."
          />
          {categories.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/categories/${category.slug}`}
                  className="group flex min-h-[120px] flex-col justify-between rounded-sm border border-outline-variant/40 bg-surface-container-low p-4 transition hover:border-primary/50"
                >
                  <span className="font-sans text-[10px] uppercase tracking-wider text-outline">
                    {String(category.sort_order).padStart(2, '0')}
                  </span>
                  <span className="font-serif text-xl text-on-surface transition group-hover:text-primary">
                    {category.name}
                  </span>
                  <span className="font-sans text-[10px] uppercase tracking-wider text-primary/80">Explore ↗</span>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState title="Categories are loading" description="The catalogue categories could not be retrieved right now." />
          )}
        </div>
      </section>

      {/* Aesthetics */}
      <section className="shell py-14 sm:py-20">
        <SectionHeading
          eyebrow="Moods"
          title="18 aesthetic worlds"
          description="Find your register — from quiet luxury and old money to streetwear and Y2K high-chic."
          action={
            <Link href="/aesthetics" className="btn-outline">
              All aesthetics
            </Link>
          }
        />
        <div className="flex flex-wrap gap-2">
          {AESTHETIC_MOODS.map((mood) => (
            <Link
              key={mood}
              href={`/aesthetics?aesthetic=${encodeURIComponent(mood)}`}
              className="rounded-full border border-outline-variant/50 px-4 py-2 font-sans text-[11px] uppercase tracking-wider text-on-surface-variant transition hover:border-primary hover:text-primary"
            >
              {mood}
            </Link>
          ))}
        </div>
      </section>

      {/* Collections */}
      {manageCollections.length > 0 && (
        <section className="border-y border-outline-variant/30 bg-surface-container-lowest">
          <div className="shell py-14 sm:py-20">
            <SectionHeading
              eyebrow="Curated edits"
              title="Collections from the atelier"
              action={
                <Link href="/collections" className="btn-outline">
                  All collections
                </Link>
              }
            />
            <div className="grid gap-4 md:grid-cols-3">
              {manageCollections.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/collections/${collection.slug}`}
                  className="group relative overflow-hidden rounded-sm border border-outline-variant/40 bg-surface-container-low"
                >
                  <div className="relative aspect-[16/10] bg-surface-container">
                    {collection.image_url ? (
                      <Image
                        src={collection.image_url}
                        alt={collection.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        unoptimized={!isOptimizableImage(collection.image_url)}
                        className="object-cover opacity-80 transition duration-700 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-serif text-2xl tracking-[0.3em] text-primary/40">
                        VEYLORA
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-x-0 bottom-0 gradient-fade-top p-5">
                    <h3 className="font-serif text-xl text-on-surface">{collection.name}</h3>
                    <p className="mt-1 font-sans text-[10px] uppercase tracking-wider text-primary">
                      {collection.products.length} pieces ↗
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* New arrivals */}
      <section className="shell py-14 sm:py-20">
        <SectionHeading
          eyebrow="Just added"
          title="New to the archive"
          description="The latest additions to the curated catalogue."
          action={
            <Link href="/shop" className="btn-outline">
              Full archive
            </Link>
          }
        />
        {newest.length > 0 ? (
          <ProductGrid products={newest} />
        ) : (
          <EmptyState
            title="No pieces published yet"
            description="The curator has not published any products. Once the catalogue is live, the newest pieces will appear here."
            actionLabel="Visit the archive"
            actionHref="/shop"
          />
        )}
      </section>
    </>
  );
}
