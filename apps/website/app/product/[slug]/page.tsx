import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ProductGrid from '@/components/ProductGrid';
import { getProduct, getProducts } from '@/lib/data';
import { buildMetadata, serializeJsonLd } from '@/lib/metadata';
import {
  availabilityLabel,
  discountPercent,
  formatPrice,
  isOptimizableImage,
  isValidAmazonInUrl,
} from '@veylora/shared';

export const dynamic = 'force-dynamic';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) {
    return buildMetadata({ title: 'Piece not found', path: `/product/${slug}`, noIndex: true });
  }
  const price = formatPrice(product.price, product.currency || 'INR');
  return buildMetadata({
    title: product.seo_title || `${product.name} — ${price}`,
    description:
      product.seo_description ||
      product.description ||
      `Discover ${product.name}${product.brand ? ` by ${product.brand}` : ''} on VEYLORA, curated from Amazon.in.`,
    path: `/product/${product.slug}`,
    image: product.image_url,
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const related = product.category_slug
    ? (await getProducts({ category: product.category_slug, limit: 5 })).filter((item) => item.id !== product.id).slice(0, 4)
    : [];

  const discount = discountPercent(product);
  const price = formatPrice(product.price, product.currency || 'INR');
  const originalPrice = product.original_price
    ? formatPrice(product.original_price, product.currency || 'INR')
    : null;

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [product.image_url],
    description: product.description || product.seo_description || undefined,
    sku: String(product.id),
    brand: product.brand ? { '@type': 'Brand', name: product.brand } : undefined,
    category: product.category_name || undefined,
    offers: {
      '@type': 'Offer',
      ...(isValidAmazonInUrl(product.affiliate_url) ? { url: product.affiliate_url } : {}),
      priceCurrency: product.currency || 'INR',
      price: String(product.price),
      availability:
        product.availability_status === 'out_of_stock'
          ? 'https://schema.org/OutOfStock'
          : product.availability_status === 'pre_order'
            ? 'https://schema.org/PreOrder'
            : 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: 'Amazon.in' },
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: '/' },
      ...(product.category_slug
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: product.category_name || 'Category',
              item: `/categories/${product.category_slug}`,
            },
            { '@type': 'ListItem', position: 3, name: product.name, item: `/product/${product.slug}` },
          ]
        : [{ '@type': 'ListItem', position: 2, name: product.name, item: `/product/${product.slug}` }]),
    ],
  };

  return (
    <div className="shell py-8 sm:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 font-sans text-[10px] uppercase tracking-wider text-outline">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span aria-hidden>/</span>
        {product.category_slug ? (
          <>
            <Link href={`/categories/${product.category_slug}`} className="hover:text-primary">
              {product.category_name}
            </Link>
            <span aria-hidden>/</span>
          </>
        ) : null}
        <span className="text-on-surface-variant">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-outline-variant/30 bg-surface-container-low">
          <Image
            src={product.image_url}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            unoptimized={!isOptimizableImage(product.image_url)}
            className="object-cover"
          />
          {discount > 0 && (
            <span className="absolute left-4 top-4 rounded-sm bg-primary px-2.5 py-1 font-sans text-[10px] font-bold uppercase tracking-widest text-on-primary">
              −{discount}%
            </span>
          )}
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2 font-sans text-[10px] uppercase tracking-[0.18em] text-outline">
            {product.brand && <span>{product.brand}</span>}
            {product.aesthetic && (
              <>
                <span aria-hidden>◆</span>
                <Link href={`/aesthetics?aesthetic=${encodeURIComponent(product.aesthetic)}`} className="text-primary/80 hover:text-primary">
                  {product.aesthetic}
                </Link>
              </>
            )}
          </div>

          <h1 className="mt-3 font-serif text-4xl leading-tight text-on-surface sm:text-5xl">{product.name}</h1>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className="font-serif text-3xl text-primary">{price}</span>
            {originalPrice && discount > 0 && (
              <span className="font-sans text-sm text-outline line-through">{originalPrice}</span>
            )}
            <span className="rounded-sm border border-outline-variant/60 px-2 py-1 font-sans text-[10px] uppercase tracking-wider text-on-surface-variant">
              {availabilityLabel(product.availability_status)}
            </span>
          </div>

          <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-outline">
            Price and availability are subject to change on Amazon.in.
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {isValidAmazonInUrl(product.affiliate_url) ? (
              <a
                href={product.affiliate_url}
                target="_blank"
                rel="sponsored noopener noreferrer"
                className="btn-primary flex-1"
              >
                View on Amazon.in ↗
              </a>
            ) : (
              <span className="btn-primary pointer-events-none flex-1 opacity-50" aria-disabled="true">
                Listing unavailable
              </span>
            )}
            <Link href={product.category_slug ? `/categories/${product.category_slug}` : '/shop'} className="btn-outline flex-1">
              More {product.category_name || 'pieces'}
            </Link>
          </div>

          {product.description && (
            <div className="mt-8 border-t border-outline-variant/30 pt-6">
              <h2 className="label-caps mb-3 text-primary">The piece</h2>
              <p className="whitespace-pre-line font-sans text-sm leading-7 text-on-surface-variant">
                {product.description}
              </p>
            </div>
          )}

          <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-outline-variant/30 pt-6 font-sans text-xs">
            {product.product_type && (
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-outline">Type</dt>
                <dd className="mt-1 text-on-surface">{product.product_type}</dd>
              </div>
            )}
            {product.target_audience && (
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-outline">Audience</dt>
                <dd className="mt-1 capitalize text-on-surface">{product.target_audience}</dd>
              </div>
            )}
            {product.affiliate_network && (
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-outline">Network</dt>
                <dd className="mt-1 text-on-surface">{product.affiliate_network}</dd>
              </div>
            )}
            {product.last_price_verified && (
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-outline">Price verified</dt>
                <dd className="mt-1 text-on-surface">
                  {new Date(product.last_price_verified).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </dd>
              </div>
            )}
          </dl>

          {Array.isArray(product.tags) && product.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-outline-variant/50 px-3 py-1 font-sans text-[10px] uppercase tracking-wider text-on-surface-variant">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="mt-12 rounded-sm border border-outline-variant/30 bg-surface-container-low p-5">
        <p className="font-sans text-[10px] uppercase leading-relaxed tracking-wider text-outline">
          Affiliate disclosure: VEYLORA participates in the Amazon Associates programme. We may earn a commission from
          qualifying purchases made through these links, at no additional cost to you.
        </p>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="font-serif text-3xl text-on-surface">More from {product.category_name || 'the archive'}</h2>
            <Link href={product.category_slug ? `/categories/${product.category_slug}` : '/shop'} className="btn-outline shrink-0">
              View all
            </Link>
          </div>
          <ProductGrid products={related} />
        </section>
      )}

      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: serializeJsonLd([productJsonLd, breadcrumbJsonLd]) }}
      />
    </div>
  );
}
