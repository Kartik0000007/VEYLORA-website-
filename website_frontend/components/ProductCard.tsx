import Image from 'next/image';
import Link from 'next/link';
import {
  availabilityLabel,
  discountPercent,
  formatPrice,
  isOptimizableImage,
  isValidAmazonInUrl,
  type Product,
} from '@veylora/shared';

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const discount = discountPercent(product);
  const optimizable = isOptimizableImage(product.image_url);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-outline-variant/30 bg-surface-container-low transition duration-300 hover:border-primary/40">
      <div className="relative aspect-[3/4] overflow-hidden bg-surface-container">
        <Link href={`/product/${product.slug}`} aria-label={product.name} className="block h-full w-full">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            priority={priority}
            unoptimized={!optimizable}
            className="object-cover transition duration-700 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <div className="flex flex-col gap-1">
            {product.is_featured && (
              <span className="rounded-sm bg-primary px-2 py-1 font-sans text-[9px] font-bold uppercase tracking-widest text-on-primary">
                Curated
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-sm bg-surface-container-lowest/90 px-2 py-1 font-sans text-[9px] font-bold uppercase tracking-widest text-primary">
                −{discount}%
              </span>
            )}
          </div>
          {product.availability_status === 'out_of_stock' && (
            <span className="rounded-sm bg-error-container px-2 py-1 font-sans text-[9px] font-bold uppercase tracking-widest text-on-error">
              Sold out
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {product.category_name && (
            <span className="font-sans text-[9px] uppercase tracking-[0.18em] text-outline">{product.category_name}</span>
          )}
          {product.aesthetic && (
            <span className="font-sans text-[9px] uppercase tracking-[0.18em] text-primary/80">· {product.aesthetic}</span>
          )}
        </div>

        <h3 className="line-clamp-2 font-serif text-base leading-snug text-on-surface">
          <Link href={`/product/${product.slug}`} className="transition hover:text-primary">
            {product.name}
          </Link>
        </h3>

        {product.brand && (
          <p className="font-sans text-[11px] uppercase tracking-wider text-on-surface-variant">{product.brand}</p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            <p className="font-sans text-sm font-semibold text-primary">
              {formatPrice(product.price, product.currency || 'INR')}
            </p>
            {product.original_price && discountPercent(product) > 0 && (
              <p className="font-sans text-[11px] text-outline line-through">
                {formatPrice(product.original_price, product.currency || 'INR')}
              </p>
            )}
            <p className="mt-0.5 font-sans text-[9px] uppercase tracking-wider text-outline">
              {availabilityLabel(product.availability_status)}
            </p>
          </div>

          {isValidAmazonInUrl(product.affiliate_url) ? (
            <a
              href={product.affiliate_url}
              target="_blank"
              rel="sponsored noopener noreferrer"
              aria-label={`View ${product.name} on Amazon.in`}
              className="inline-flex items-center gap-1 rounded-sm border border-outline-variant px-2.5 py-1.5 font-sans text-[9px] font-semibold uppercase tracking-wider text-on-surface transition hover:border-primary hover:text-primary"
            >
              Amazon.in
              <span aria-hidden>↗</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-sm border border-outline-variant px-2.5 py-1.5 font-sans text-[9px] font-semibold uppercase tracking-wider text-outline opacity-60">
              Unavailable
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
