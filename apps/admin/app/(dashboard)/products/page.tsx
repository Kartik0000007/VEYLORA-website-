'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Category, Product, ProductSortField } from '@veylora/shared';
import { formatPrice } from '@veylora/shared';
import EmptyTable from '@/components/EmptyTable';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import StatusBanner from '@/components/StatusBanner';
import Icon from '@/components/Icon';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

const PAGE_SIZE = 20;

const SORT_OPTIONS: Array<{ value: string; label: string; sort: ProductSortField; order: 'asc' | 'desc' }> = [
  { value: 'updated:desc', label: 'Recently updated', sort: 'updated_at', order: 'desc' },
  { value: 'created:desc', label: 'Newest first', sort: 'created_at', order: 'desc' },
  { value: 'name:asc', label: 'Name A–Z', sort: 'name', order: 'asc' },
  { value: 'price:asc', label: 'Price low → high', sort: 'price', order: 'asc' },
  { value: 'price:desc', label: 'Price high → low', sort: 'price', order: 'desc' },
  { value: 'sort_order:asc', label: 'Curated order', sort: 'sort_order', order: 'asc' },
];

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<'all' | 'published' | 'draft' | 'featured'>('all');
  const [sortValue, setSortValue] = useState('updated:desc');
  const [page, setPage] = useState(1);

  const sortConfig = useMemo(
    () => SORT_OPTIONS.find((option) => option.value === sortValue) || SORT_OPTIONS[0],
    [sortValue]
  );

  useEffect(() => {
    api
      .getCategories({ includeInactive: true })
      .then(setCategories)
      .catch((err) => {
        if (isUnauthorized(err)) goToLogin();
      });
  }, []);

  useEffect(() => {
    setPage(1);
  }, [q, category, status, sortValue]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await api.getProducts({
        q: q.trim() || undefined,
        category: category || undefined,
        status: status === 'all' ? undefined : status,
        active: false,
        sort: sortConfig.sort,
        order: sortConfig.order,
        limit: PAGE_SIZE,
        offset: (page - 1) * PAGE_SIZE,
      });
      setProducts(result);
      setTotal(result[0]?.total_count ?? 0);
    } catch (err) {
      if (isUnauthorized(err)) {
        goToLogin();
        return;
      }
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [q, category, status, sortConfig, page]);

  useEffect(() => {
    const timer = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(timer);
  }, [load, q]);

  async function togglePublish(product: Product) {
    setBusyId(product.id);
    setError('');
    try {
      await api.updateProduct(product.id, { is_active: !product.is_active });
      setNotice(product.is_active ? 'Product unpublished.' : 'Product published.');
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFeatured(product: Product) {
    setBusyId(product.id);
    setError('');
    try {
      await api.updateProduct(product.id, { is_featured: !product.is_featured });
      setNotice(product.is_featured ? 'Removed from featured.' : 'Added to featured.');
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  async function remove(product: Product) {
    const confirmed = window.confirm(
      `Delete “${product.name}”?\n\nThis removes the product from PostgreSQL and from any collections. This cannot be undone.`
    );
    if (!confirmed) return;
    setBusyId(product.id);
    setError('');
    try {
      await api.deleteProduct(product.id);
      setNotice('Product deleted.');
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  const pageCount = total ? Math.max(1, Math.ceil(total / PAGE_SIZE)) : 1;

  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Create, edit, publish and remove the pieces in the public archive."
        action={
          <Link href="/products/new" className="btn-primary">
            <Icon name="plus" className="h-4 w-4" /> Add product
          </Link>
        }
      />

      {error && <StatusBanner type="error" message={error} onDismiss={() => setError('')} />}
      {notice && <StatusBanner type="success" message={notice} onDismiss={() => setNotice('')} />}

      <div className="card mb-4 grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="relative">
          <label htmlFor="product-search" className="sr-only">Search products</label>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="product-search"
            className="field pl-9"
            placeholder="Search name, brand, aesthetic…"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        </div>

        <div>
          <label htmlFor="filter-category" className="sr-only">Filter by category</label>
          <select id="filter-category" className="field" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className="sr-only">Filter by status</label>
          <select
            id="filter-status"
            className="field"
            value={status}
            onChange={(event) => setStatus(event.target.value as typeof status)}
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Drafts</option>
            <option value="featured">Featured</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-sort" className="sr-only">Sort products</label>
          <select id="filter-sort" className="field" value={sortValue} onChange={(event) => setSortValue(event.target.value)}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingRows label="Loading products" />
      ) : products.length === 0 ? (
        <EmptyTable
          title={q || category || status !== 'all' ? 'No products match' : 'No products yet'}
          description={
            q || category || status !== 'all'
              ? 'Clear the filters or try a different search term.'
              : 'Create the first product to publish it to the public archive.'
          }
          action={
            q || category || status !== 'all' ? (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setQ('');
                  setCategory('');
                  setStatus('all');
                }}
              >
                Clear filters
              </button>
            ) : (
              <Link href="/products/new" className="btn-primary">Add product</Link>
            )
          }
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th>Featured</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const busy = busyId === product.id;
                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <span className="h-12 w-10 shrink-0 overflow-hidden rounded border border-line bg-panel-2">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                          </span>
                          <span className="min-w-0">
                            <Link href={`/products/${product.id}`} className="block truncate text-sm text-ivory hover:text-gold">
                              {product.name}
                            </Link>
                            <span className="block truncate font-mono text-[10px] text-muted">/{product.slug}</span>
                          </span>
                        </div>
                      </td>
                      <td className="text-xs text-muted">{product.category_name || '—'}</td>
                      <td className="whitespace-nowrap text-sm text-muted">{formatPrice(product.price, product.currency || 'INR')}</td>
                      <td>
                        <button
                          type="button"
                          onClick={() => togglePublish(product)}
                          disabled={busy}
                          className={product.is_active ? 'badge-success' : 'badge-muted'}
                          title={product.is_active ? 'Unpublish' : 'Publish'}
                        >
                          {product.is_active ? 'Published' : 'Draft'}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => toggleFeatured(product)}
                          disabled={busy}
                          className={product.is_featured ? 'badge-gold' : 'badge-muted'}
                          title={product.is_featured ? 'Remove from featured' : 'Mark as featured'}
                        >
                          {product.is_featured ? 'Featured' : 'Standard'}
                        </button>
                      </td>
                      <td>
                        <div className="flex items-center justify-end gap-2">
                          <Link href={`/products/${product.id}`} className="btn-ghost px-2 py-1.5" aria-label={`Edit ${product.name}`}>
                            <Icon name="edit" className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => remove(product)}
                            disabled={busy}
                            className="btn-ghost px-2 py-1.5 text-muted hover:text-danger"
                            aria-label={`Delete ${product.name}`}
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-[11px] uppercase tracking-wider text-muted">
              {total !== null ? `${total} products` : `${products.length} products`} · page {page} of {pageCount}
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn-secondary" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page <= 1}>
                Previous
              </button>
              <button type="button" className="btn-secondary" onClick={() => setPage((value) => value + 1)} disabled={page >= pageCount}>
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
