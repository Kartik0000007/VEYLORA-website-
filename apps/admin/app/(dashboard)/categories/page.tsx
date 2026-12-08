'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Category, Product } from '@veylora/shared';
import { slugify, validateCategoryInput } from '@veylora/shared';
import EmptyTable from '@/components/EmptyTable';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import StatusBanner from '@/components/StatusBanner';
import Icon from '@/components/Icon';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

interface CategoryForm {
  name: string;
  slug: string;
  description: string;
  image_url: string;
  is_active: boolean;
  sort_order: string;
  seo_title: string;
  seo_description: string;
}

function emptyForm(): CategoryForm {
  return {
    name: '',
    slug: '',
    description: '',
    image_url: '',
    is_active: true,
    sort_order: '0',
    seo_title: '',
    seo_description: '',
  };
}

function formFromCategory(category: Category): CategoryForm {
  return {
    name: category.name,
    slug: category.slug,
    description: category.description ?? '',
    image_url: category.image_url ?? '',
    is_active: category.is_active,
    sort_order: String(category.sort_order ?? 0),
    seo_title: category.seo_title ?? '',
    seo_description: category.seo_description ?? '',
  };
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'sort_order' | 'name'>('sort_order');
  const [editing, setEditing] = useState<Category | 'new' | null>(null);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [loadedCategories, loadedProducts] = await Promise.all([
        api.getCategories({ includeInactive: true }),
        api.getProducts({ limit: 100, active: false }),
      ]);
      setCategories(loadedCategories);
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

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    products.forEach((product) => {
      if (product.category_id) map.set(product.category_id, (map.get(product.category_id) || 0) + 1);
    });
    return map;
  }, [products]);

  const visible = useMemo(() => {
    const term = q.trim().toLowerCase();
    const filtered = term
      ? categories.filter(
          (category) =>
            category.name.toLowerCase().includes(term) ||
            category.slug.toLowerCase().includes(term) ||
            (category.description || '').toLowerCase().includes(term)
        )
      : categories;
    return [...filtered].sort((a, b) =>
      sort === 'name' ? a.name.localeCompare(b.name) : a.sort_order - b.sort_order || a.name.localeCompare(b.name)
    );
  }, [categories, q, sort]);

  useEffect(() => {
    if (!slugTouched) {
      setForm((current) => ({ ...current, slug: slugify(current.name) }));
    }
  }, [form.name, slugTouched]);

  function openNew() {
    setEditing('new');
    setForm(emptyForm());
    setSlugTouched(false);
    setFormErrors({});
  }

  function openEdit(category: Category) {
    setEditing(category);
    setForm(formFromCategory(category));
    setSlugTouched(true);
    setFormErrors({});
  }

  function close() {
    setEditing(null);
    setFormErrors({});
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateCategoryInput({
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
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
      };

      if (editing === 'new') {
        await api.createCategory(payload);
        setNotice('Category created.');
      } else if (editing) {
        await api.updateCategory(editing.id, payload);
        setNotice('Category updated.');
      }
      close();
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function remove(category: Category) {
    const count = counts.get(category.id) || 0;
    const confirmed = window.confirm(
      `Delete the “${category.name}” category?${
        count > 0 ? `\n\n${count} product(s) will become uncategorised (they will not be deleted).` : ''
      }`
    );
    if (!confirmed) return;
    setError('');
    try {
      await api.deleteCategory(category.id);
      setNotice('Category deleted.');
      await load();
    } catch (err) {
      if (isUnauthorized(err)) return goToLogin();
      setError(errorMessage(err));
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title="Categories"
        description="The navigational structure of the public archive. Deleting a category keeps its products but removes their category link."
        action={
          <button type="button" className="btn-primary" onClick={openNew}>
            <Icon name="plus" className="h-4 w-4" /> New category
          </button>
        }
      />

      {error && <StatusBanner type="error" message={error} onDismiss={() => setError('')} />}
      {notice && <StatusBanner type="success" message={notice} onDismiss={() => setNotice('')} />}

      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-[1fr_220px]">
        <div className="relative">
          <label htmlFor="category-search" className="sr-only">Search categories</label>
          <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            id="category-search"
            className="field pl-9"
            placeholder="Search categories…"
            value={q}
            onChange={(event) => setQ(event.target.value)}
          />
        </div>
        <select className="field" value={sort} onChange={(event) => setSort(event.target.value as typeof sort)} aria-label="Sort categories">
          <option value="sort_order">Sort order</option>
          <option value="name">Name A–Z</option>
        </select>
      </div>

      {loading ? (
        <LoadingRows label="Loading categories" />
      ) : visible.length === 0 ? (
        <EmptyTable
          title="No categories found"
          description={q ? 'No categories match that search.' : 'Create the first category for the archive.'}
          action={<button type="button" className="btn-primary" onClick={openNew}>New category</button>}
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Slug</th>
                <th>Products</th>
                <th>Status</th>
                <th>Order</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((category) => (
                <tr key={category.id}>
                  <td>
                    <p className="text-sm text-ivory">{category.name}</p>
                    {category.description && <p className="line-clamp-1 text-[11px] text-muted">{category.description}</p>}
                  </td>
                  <td className="font-mono text-[11px] text-muted">/{category.slug}</td>
                  <td className="text-sm text-muted">{counts.get(category.id) || 0}</td>
                  <td>
                    <span className={category.is_active ? 'badge-success' : 'badge-muted'}>
                      {category.is_active ? 'Active' : 'Hidden'}
                    </span>
                  </td>
                  <td className="text-sm text-muted">{category.sort_order}</td>
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" className="btn-ghost px-2 py-1.5" onClick={() => openEdit(category)} aria-label={`Edit ${category.name}`}>
                        <Icon name="edit" className="h-4 w-4" />
                      </button>
                      <button type="button" className="btn-ghost px-2 py-1.5 hover:text-danger" onClick={() => remove(category)} aria-label={`Delete ${category.name}`}>
                        <Icon name="trash" className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 py-10">
          <div className="w-full max-w-2xl rounded-lg border border-line bg-panel shadow-2xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-serif text-xl text-ivory">{editing === 'new' ? 'New category' : 'Edit category'}</h2>
              <button type="button" onClick={close} className="text-muted hover:text-ivory" aria-label="Close">
                <Icon name="close" />
              </button>
            </div>

            <form onSubmit={save} className="space-y-4 p-5" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="category-name" className="label">Name *</label>
                  <input
                    id="category-name"
                    className="field"
                    value={form.name}
                    onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                    aria-invalid={Boolean(formErrors.name)}
                  />
                  {formErrors.name && <p className="mt-1 text-xs text-danger">{formErrors.name}</p>}
                </div>
                <div>
                  <label htmlFor="category-slug" className="label">Slug *</label>
                  <input
                    id="category-slug"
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
                  <label htmlFor="category-description" className="label">Description</label>
                  <textarea
                    id="category-description"
                    className="field min-h-[80px]"
                    maxLength={500}
                    value={form.description}
                    onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="category-image" className="label">Image URL</label>
                  <input
                    id="category-image"
                    className="field"
                    value={form.image_url}
                    onChange={(event) => setForm((current) => ({ ...current, image_url: event.target.value }))}
                    aria-invalid={Boolean(formErrors.image_url)}
                  />
                  {formErrors.image_url && <p className="mt-1 text-xs text-danger">{formErrors.image_url}</p>}
                </div>
                <div>
                  <label htmlFor="category-order" className="label">Sort order</label>
                  <input
                    id="category-order"
                    type="number"
                    min={0}
                    className="field"
                    value={form.sort_order}
                    onChange={(event) => setForm((current) => ({ ...current, sort_order: event.target.value }))}
                  />
                </div>
                <label className="flex items-center justify-between gap-3 rounded-md border border-line px-3 py-2.5">
                  <span className="text-sm text-ivory">Active</span>
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(event) => setForm((current) => ({ ...current, is_active: event.target.checked }))}
                    className="h-5 w-5 accent-[#e2c391]"
                  />
                </label>
                <div>
                  <label htmlFor="category-seo-title" className="label">SEO title</label>
                  <input
                    id="category-seo-title"
                    className="field"
                    maxLength={200}
                    value={form.seo_title}
                    onChange={(event) => setForm((current) => ({ ...current, seo_title: event.target.value }))}
                  />
                </div>
                <div>
                  <label htmlFor="category-seo-description" className="label">SEO description</label>
                  <input
                    id="category-seo-description"
                    className="field"
                    maxLength={500}
                    value={form.seo_description}
                    onChange={(event) => setForm((current) => ({ ...current, seo_description: event.target.value }))}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-line pt-4">
                <button type="button" className="btn-secondary" onClick={close}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing === 'new' ? 'Create category' : 'Save changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
