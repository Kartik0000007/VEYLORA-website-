'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Collection, Product } from '@veylora/shared';
import { slugify, validateCollectionInput } from '@veylora/shared';
import EmptyTable from '@/components/EmptyTable';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import StatusBanner from '@/components/StatusBanner';
import Icon from '@/components/Icon';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

interface CollectionForm {
  name: string;
  slug: string;
  description: string;
  image_url: string;
  is_active: boolean;
  sort_order: string;
}

function emptyForm(): CollectionForm {
  return {
    name: '',
    slug: '',
    description: '',
    image_url: '',
    is_active: true,
    sort_order: '0',
  };
}

function formFromCollection(collection: Collection): CollectionForm {
  return {
    name: collection.name,
    slug: collection.slug,
    description: collection.description ?? '',
    image_url: collection.image_url ?? '',
    is_active: collection.is_active,
    sort_order: String(collection.sort_order ?? 0),
  };
}

export default function CollectionsPage() {
  const [collections, setCollections] = useState<Collection[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<Collection | 'new' | null>(null);
  const [form, setForm] = useState<CollectionForm>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [productQuery, setProductQuery] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [loadedCollections, loadedProducts] = await Promise.all([
        api.getCollections({ includeInactive: true }),
        api.getProducts({ limit: 100, active: false, sort: 'name', order: 'asc' }),
      ]);
      setCollections(loadedCollections);
      setProducts(loadedProducts);
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!slugTouched) {
      setForm((current) => ({ ...current, slug: slugify(current.name) }));
    }
  }, [form.name, slugTouched]);

  const visibleProducts = useMemo(() => {
    const term = productQuery.trim().toLowerCase();
    if (!term) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(term) ||
        (product.brand || '').toLowerCase().includes(term) ||
        (product.category_name || '').toLowerCase().includes(term)
    );
  }, [products, productQuery]);

  function openNew() {
    setEditing('new');
    setForm(emptyForm());
    setSlugTouched(false);
    setFormErrors({});
    setSelectedIds([]);
    setProductQuery('');
  }

  function openEdit(collection: Collection) {
    setEditing(collection);
    setForm(formFromCollection(collection));
    setSlugTouched(true);
    setFormErrors({});
    setSelectedIds(collection.products.map((product) => product.id));
    setProductQuery('');
  }

  function close() {
    setEditing(null);
    setFormErrors({});
  }

  function toggleProduct(id: number) {
    setSelectedIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateCollectionInput({
      name: form.name,
      slug: form.slug,
      image_url: form.image_url || null,
    });
    if (Object.keys(validation).length > 0) {
      setFormErrors(validation);
      return;
    }

    setFormErrors({});
    setSaving(true);
    setError('');

    try {
      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim(),
        description: form.description.trim() || null,
        image_url: form.image_url.trim() || null,
        is_active: form.is_active,
        sort_order: Number(form.sort_order) || 0,
      };

      let saved: Collection;
      if (editing === 'new') {
        saved = await api.createCollection(payload);
        setNotice('Collection created.');
      } else if (editing) {
        saved = await api.updateCollection(editing.id, payload);
        setNotice('Collection updated.');
      } else {
        return;
      }

      await api.setCollectionProducts(saved.id, selectedIds);
      close();
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove(collection: Collection) {
    const confirmed = window.confirm(
      `Delete the “${collection.name}” collection?\n\nThe collection grouping is removed; its ${collection.products.length} product(s) are not deleted.`
    );
    if (!confirmed) return;
    setError('');
    try {
      await api.deleteCollection(collection.id);
      setNotice('Collection deleted.');
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Curation"
        title="Collections"
        description="Editorial groupings of pieces. A collection can hold any number of published or draft products."
        action={
          <button type="button" className="btn-primary" onClick={openNew}>
            <Icon name="plus" className="h-4 w-4" /> New collection
          </button>
        }
      />

      {error && <StatusBanner type="error" message={error} onDismiss={() => setError('')} />}
      {notice && <StatusBanner type="success" message={notice} onDismiss={() => setNotice('')} />}

      {loading ? (
        <LoadingRows label="Loading collections" />
      ) : collections.length === 0 ? (
        <EmptyTable
          title="No collections yet"
          description="Create an editorial collection to group pieces into a complete point of view."
          action={
            <button type="button" className="btn-primary" onClick={openNew}>
              New collection
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {collections.map((collection) => (
            <article key={collection.id} className="card flex flex-col overflow-hidden">
              <div className="flex items-start justify-between gap-3 border-b border-line bg-panel-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm text-ivory">{collection.name}</p>
                  <p className="truncate font-mono text-[10px] text-muted">/{collection.slug}</p>
                </div>
                <span className={collection.is_active ? 'badge-success' : 'badge-muted'}>
                  {collection.is_active ? 'Active' : 'Hidden'}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="line-clamp-2 min-h-[2.5rem] text-[12px] leading-5 text-muted">
                  {collection.description || 'No description.'}
                </p>
                <p className="text-[10px] uppercase tracking-wider text-muted">
                  {collection.products.length} {collection.products.length === 1 ? 'piece' : 'pieces'} · order{' '}
                  {collection.sort_order}
                </p>
                <div className="mt-auto flex items-center justify-end gap-2">
                  <button type="button" className="btn-secondary" onClick={() => openEdit(collection)}>
                    <Icon name="edit" className="h-4 w-4" /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn-ghost px-2 py-1.5 hover:text-danger"
                    onClick={() => remove(collection)}
                    aria-label={`Delete ${collection.name}`}
                  >
                    <Icon name="trash" className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 p-4 py-8">
          <div className="mx-auto w-full max-w-4xl rounded-lg border border-line bg-panel shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-serif text-xl text-ivory">
                {editing === 'new' ? 'New collection' : `Edit ${editing.name}`}
              </h2>
              <button type="button" onClick={close} className="text-muted hover:text-ivory" aria-label="Close">
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={save} className="space-y-6 p-5" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="collection-name" className="label">Name *</label>
                  <input
                    id="collection-name"
                    className="field"
                    value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                    aria-invalid={Boolean(formErrors.name)}
                  />
                  {formErrors.name && <p className="mt-1 text-xs text-danger">{formErrors.name}</p>}
                </div>
                <div>
                  <label htmlFor="collection-slug" className="label">Slug *</label>
                  <input
                    id="collection-slug"
                    className="field"
                    value={form.slug}
                    onChange={(event) => {
                      setSlugTouched(true);
                      setForm((current) => ({ ...current, slug: event.target.value }));
                    }}
                    aria-invalid={Boolean(formErrors.slug)}
                  />
                  {formErrors.slug && <p className="mt-1 text-xs text-danger">{formErrors.slug}</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="collection-description" className="label">Description</label>
                  <textarea
                    id="collection-description"
                    className="field min-h-[80px]"
                    maxLength={1000}
                    value={form.description}
                    onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="collection-image" className="label">Image URL</label>
                  <input
                    id="collection-image"
                    className="field"
                    value={form.image_url}
                    onChange={(event) => setForm((current) => ({ ...current, image_url: event.target.value }))}
                    aria-invalid={Boolean(formErrors.image_url)}
                  />
                  {formErrors.image_url && <p className="mt-1 text-xs text-danger">{formErrors.image_url}</p>}
                </div>
                <div>
                  <label htmlFor="collection-order" className="label">Sort order</label>
                  <input
                    id="collection-order"
                    type="number"
                    min={0}
                    className="field"
                    value={form.sort_order}
                    onChange={(event) => setForm((current) => ({ ...current, sort_order: event.target.value }))}
                  />
                </div>
                <label className="flex items-center justify-between gap-3 self-end rounded-md border border-line px-3 py-2.5">
                  <span className="text-sm text-ivory">Active</span>
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
                    className="h-5 w-5 accent-[#e2c391]"
                  />
                </label>
              </div>

              <section className="rounded-md border border-line">
                <div className="flex flex-col gap-3 border-b border-line bg-panel-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-sm text-ivory">Products in this collection</h3>
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      {selectedIds.length} selected · order follows the list below
                    </p>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <label htmlFor="collection-product-search" className="sr-only">Filter products</label>
                    <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input
                      id="collection-product-search"
                      className="field py-2 pl-9 text-xs"
                      placeholder="Filter products…"
                      value={productQuery}
                      onChange={(event) => setProductQuery(event.target.value)}
                    />
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto p-2">
                  {visibleProducts.length === 0 ? (
                    <p className="p-4 text-center text-xs text-muted">No products match.</p>
                  ) : (
                    <ul className="space-y-1">
                      {visibleProducts.map((product) => {
                        const checked = selectedIds.includes(product.id);
                        return (
                          <li key={product.id}>
                            <label className="flex cursor-pointer items-center gap-3 rounded px-2 py-1.5 hover:bg-panel-2">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleProduct(product.id)}
                                className="h-4 w-4 accent-[#e2c391]"
                              />
                              <span className="h-9 w-7 shrink-0 overflow-hidden rounded border border-line bg-panel-2">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={product.image_url} alt="" className="h-full w-full object-cover" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm text-ivory">{product.name}</span>
                                <span className="block truncate text-[10px] uppercase tracking-wider text-muted">
                                  {product.brand || product.category_name || '—'} ·{' '}
                                  {product.is_active ? 'Published' : 'Draft'}
                                </span>
                              </span>
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </section>

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <button type="button" className="btn-secondary" onClick={close}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing === 'new' ? 'Create collection' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
