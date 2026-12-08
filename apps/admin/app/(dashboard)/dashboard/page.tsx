'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Collection, NewsletterSubscriber, Product } from '@veylora/shared';
import { formatPrice } from '@veylora/shared';
import EmptyTable from '@/components/EmptyTable';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import StatusBanner from '@/components/StatusBanner';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

interface Stats {
  totalProducts: number;
  published: number;
  drafts: number;
  featured: number;
  categories: number;
  collections: number;
  subscribers: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<Product[]>([]);
  const [recentCollections, setRecentCollections] = useState<Collection[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');
      try {
        const [all, published, featured, categories, collections, subscribers, recentProducts] =
          await Promise.all([
            api.getProducts({ limit: 1, active: false }),
            api.getProducts({ limit: 1 }),
            api.getProducts({ limit: 1, featured: true, active: false }),
            api.getCategories({ includeInactive: true }),
            api.getCollections({ includeInactive: true }),
            api.getNewsletterSubscribers(),
            api.getProducts({ limit: 5, active: false, sort: 'created_at', order: 'desc' }),
          ]);

        if (!active) return;

        const totalProducts = all[0]?.total_count ?? all.length;
        const publishedCount = published[0]?.total_count ?? published.length;

        setStats({
          totalProducts,
          published: publishedCount,
          drafts: Math.max(0, totalProducts - publishedCount),
          featured: featured[0]?.total_count ?? featured.length,
          categories: categories.length,
          collections: collections.length,
          subscribers: subscribers.length,
        });
        setRecent(recentProducts);
        setRecentCollections(collections.slice(0, 3));
      } catch (err) {
        if (!active) return;
        if (isUnauthorized(err)) {
          goToLogin();
          return;
        }
        setError(errorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    { key: 'total', label: 'Total products', value: stats?.totalProducts, hint: 'All records' },
    { key: 'published', label: 'Published', value: stats?.published, hint: 'Visible on the website' },
    { key: 'drafts', label: 'Drafts', value: stats?.drafts, hint: 'Hidden from the website' },
    { key: 'featured', label: 'Featured', value: stats?.featured, hint: 'In featured edits' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Console dashboard"
        description="A live snapshot of the VEYLORA catalogue and website content."
        action={
          <Link href="/products/new" className="btn-primary">
            Add product
          </Link>
        }
      />

      {error && <StatusBanner type="error" message={error} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.key} className="card p-5">
            <p className="text-[10px] font-semibold uppercase tracking-caps text-muted">{card.label}</p>
            <p className="mt-3 font-serif text-4xl text-ivory">
              {loading ? <span className="inline-block h-9 w-16 animate-pulse rounded bg-panel-3" /> : card.value ?? '—'}
            </p>
            <p className="mt-1 text-[11px] text-muted">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Link href="/categories" className="card p-5 transition hover:border-gold/40">
          <p className="text-[10px] font-semibold uppercase tracking-caps text-muted">Categories</p>
          <p className="mt-3 font-serif text-3xl text-ivory">{loading ? '—' : stats?.categories ?? 0}</p>
          <p className="mt-1 text-[11px] text-gold">Manage categories →</p>
        </Link>
        <Link href="/collections" className="card p-5 transition hover:border-gold/40">
          <p className="text-[10px] font-semibold uppercase tracking-caps text-muted">Collections</p>
          <p className="mt-3 font-serif text-3xl text-ivory">{loading ? '—' : stats?.collections ?? 0}</p>
          <p className="mt-1 text-[11px] text-gold">Manage collections →</p>
        </Link>
        <Link href="/newsletter" className="card p-5 transition hover:border-gold/40">
          <p className="text-[10px] font-semibold uppercase tracking-caps text-muted">Newsletter subscribers</p>
          <p className="mt-3 font-serif text-3xl text-ivory">{loading ? '—' : stats?.subscribers ?? 0}</p>
          <p className="mt-1 text-[11px] text-gold">View subscribers →</p>
        </Link>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section>
          <div className="mb-3 flex items-end justify-between">
            <h3 className="font-serif text-xl text-ivory">Recently added products</h3>
            <Link href="/products" className="text-[10px] uppercase tracking-caps text-gold hover:text-gold-dim">
              View all
            </Link>
          </div>
          {loading ? (
            <LoadingRows label="Loading products" />
          ) : recent.length === 0 ? (
            <EmptyTable
              title="No products yet"
              description="Create the first product to publish it to the public archive."
              action={<Link href="/products/new" className="btn-primary">Add product</Link>}
            />
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <Link href={`/products/${product.id}`} className="flex items-center gap-3">
                          <span className="h-10 w-10 overflow-hidden rounded border border-line bg-panel-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                          </span>
                          <span>
                            <span className="block text-sm text-ivory">{product.name}</span>
                            <span className="block text-[10px] uppercase tracking-wider text-muted">
                              {product.category_name || 'Uncategorised'}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="text-sm text-muted">{formatPrice(product.price, product.currency || 'INR')}</td>
                      <td>
                        <span className={product.is_active ? 'badge-success' : 'badge-muted'}>
                          {product.is_active ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="text-[11px] text-muted">
                        {new Date(product.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between">
            <h3 className="font-serif text-xl text-ivory">Collections</h3>
            <Link href="/collections" className="text-[10px] uppercase tracking-caps text-gold hover:text-gold-dim">
              Manage
            </Link>
          </div>
          {loading ? (
            <LoadingRows label="Loading collections" />
          ) : recentCollections.length === 0 ? (
            <EmptyTable title="No collections" description="Group products into an editorial collection." />
          ) : (
            <div className="space-y-2">
              {recentCollections.map((collection) => (
                <div key={collection.id} className="card flex items-center justify-between gap-3 p-4">
                  <div>
                    <p className="text-sm text-ivory">{collection.name}</p>
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      {collection.products.length} {collection.products.length === 1 ? 'piece' : 'pieces'} ·{' '}
                      {collection.is_active ? 'Active' : 'Hidden'}
                    </p>
                  </div>
                  <Link href="/collections" className="text-[10px] uppercase tracking-caps text-gold hover:text-gold-dim">
                    Edit
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
