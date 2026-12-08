import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import EmptyState from '@/components/EmptyState';
import ProductGrid from '@/components/ProductGrid';
import { getCollection } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import { isOptimizableImage } from '@veylora/shared';

export const dynamic = 'force-dynamic';

interface CollectionPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) {
    return buildMetadata({ title: 'Collection', path: `/collections/${slug}`, noIndex: true });
  }
  return buildMetadata({
    title: collection.name,
    description: collection.description || `The ${collection.name} collection on VEYLORA.`,
    path: `/collections/${collection.slug}`,
    image: collection.image_url,
  });
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { slug } = await params;
  const collection = await getCollection(slug);
  if (!collection) notFound();

  return (
    <div>
      <section className="relative overflow-hidden border-b border-outline-variant/30 bg-surface-container-lowest">
        {collection.image_url && (
          <div className="absolute inset-0">
            <Image
              src={collection.image_url}
              alt=""
              fill
              sizes="100vw"
              unoptimized={!isOptimizableImage(collection.image_url)}
              className="object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/80 to-surface/50" />
          </div>
        )}
        <div className="shell relative py-14 sm:py-20">
          <Link href="/collections" className="font-sans text-[10px] uppercase tracking-wider text-outline hover:text-primary">
            ← All collections
          </Link>
          <h1 className="mt-3 font-serif text-4xl text-on-surface sm:text-5xl">{collection.name}</h1>
          {collection.description && (
            <p className="mt-4 max-w-2xl font-sans text-sm leading-6 text-on-surface-variant">{collection.description}</p>
          )}
          <p className="mt-3 font-sans text-[10px] uppercase tracking-wider text-outline">
            {collection.products.length} {collection.products.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
      </section>

      <div className="shell py-12">
        {collection.products.length > 0 ? (
          <ProductGrid products={collection.products} />
        ) : (
          <EmptyState
            title="This collection is being assembled"
            description="No pieces have been added to this collection yet. Explore the full archive in the meantime."
            actionLabel="Browse the archive"
            actionHref="/shop"
          />
        )}
      </div>
    </div>
  );
}
