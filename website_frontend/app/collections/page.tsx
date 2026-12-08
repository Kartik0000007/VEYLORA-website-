import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import EmptyState from '@/components/EmptyState';
import { getCollections } from '@/lib/data';
import { buildMetadata } from '@/lib/metadata';
import { isOptimizableImage } from '@veylora/shared';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = buildMetadata({
  title: 'Curated Collections',
  description: 'Editorially curated VEYLORA collections — complete points of view across clothing, footwear and accessories.',
  path: '/collections',
});

export default async function CollectionsPage() {
  const collections = await getCollections();

  return (
    <div className="shell py-10 sm:py-14">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow mb-2">Collections</p>
        <h1 className="font-serif text-4xl text-on-surface sm:text-5xl">Complete points of view</h1>
        <p className="mt-4 font-sans text-sm leading-6 text-on-surface-variant">
          Curated edits assembled by the atelier. Each collection groups pieces that belong together.
        </p>
      </header>

      {collections.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <Link
              key={collection.id}
              href={`/collections/${collection.slug}`}
              className="group overflow-hidden rounded-sm border border-outline-variant/40 bg-surface-container-low transition hover:border-primary/50"
            >
              <div className="relative aspect-[16/10] bg-surface-container">
                {collection.image_url ? (
                  <Image
                    src={collection.image_url}
                    alt={collection.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    unoptimized={!isOptimizableImage(collection.image_url)}
                    className="object-cover opacity-85 transition duration-700 group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center font-serif text-2xl tracking-[0.3em] text-primary/40">
                    VEYLORA
                  </div>
                )}
              </div>
              <div className="p-5">
                <p className="font-sans text-[10px] uppercase tracking-wider text-outline">
                  {collection.products.length} {collection.products.length === 1 ? 'piece' : 'pieces'}
                </p>
                <h2 className="mt-2 font-serif text-2xl text-on-surface transition group-hover:text-primary">{collection.name}</h2>
                {collection.description && (
                  <p className="mt-2 line-clamp-2 font-sans text-sm leading-6 text-on-surface-variant">{collection.description}</p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No collections published"
          description="The atelier has not published any collections yet. The full archive is available in the meantime."
          actionLabel="Browse the archive"
          actionHref="/shop"
        />
      )}
    </div>
  );
}
