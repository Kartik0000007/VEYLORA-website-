'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import {
  AESTHETIC_MOODS,
  type Category,
  type Product,
  type ProductInput,
  slugify,
  validateProductInput,
} from '@veylora/shared';
import StatusBanner from '@/components/StatusBanner';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

interface FormState {
  name: string;
  slug: string;
  category_id: string;
  price: string;
  original_price: string;
  currency: string;
  image_url: string;
  affiliate_url: string;
  description: string;
  brand: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: string;
  target_audience: string;
  aesthetic: string;
  product_type: string;
  tags: string;
  availability_status: string;
  seo_title: string;
  seo_description: string;
}

function toFormState(product?: Product): FormState {
  return {
    name: product?.name ?? '',
    slug: product?.slug ?? '',
    category_id: product?.category_id ? String(product.category_id) : '',
    price: product ? String(product.price) : '',
    original_price: product?.original_price ? String(product.original_price) : '',
    currency: product?.currency ? String(product.currency) : 'INR',
    image_url: product?.image_url ?? '',
    affiliate_url: product?.affiliate_url ?? '',
    description: product?.description ?? '',
    brand: product?.brand ?? '',
    is_active: product?.is_active ?? true,
    is_featured: product?.is_featured ?? false,
    sort_order: product ? String(product.sort_order ?? 0) : '0',
    target_audience: product?.target_audience ?? '',
    aesthetic: product?.aesthetic ?? '',
    product_type: product?.product_type ?? '',
    tags: Array.isArray(product?.tags) ? product.tags.join(', ') : '',
    availability_status: product?.availability_status ? String(product.availability_status) : 'available',
    seo_title: product?.seo_title ?? '',
    seo_description: product?.seo_description ?? '',
  };
}

export default function ProductForm({
  initial,
  categories,
}: {
  initial?: Product;
  categories: Category[];
}) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [saving, setSaving] = useState(false);

  const isEdit = Boolean(initial);

  useEffect(() => {
    if (!slugTouched) {
      setForm((current) => ({ ...current, slug: slugify(current.name) }));
    }
  }, [form.name, slugTouched]);

  const aestheticOptions = useMemo(() => {
    const set = new Set<string>(AESTHETIC_MOODS);
    if (form.aesthetic) set.add(form.aesthetic);
    return Array.from(set);
  }, [form.aesthetic]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const candidate: Partial<ProductInput> = {
      name: form.name.trim(),
      price: form.price,
      image_url: form.image_url.trim(),
      affiliate_url: form.affiliate_url.trim(),
      category_id: form.category_id ? Number(form.category_id) : null,
      original_price: form.original_price ? Number(form.original_price) : null,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
    };

    const validation = validateProductInput(candidate);
    if (form.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug)) {
      validation.slug = 'Slug must be lowercase letters, numbers and single hyphens.';
    }
    if (form.original_price && Number(form.original_price) < Number(form.price)) {
      validation.original_price = 'Original price should be greater than or equal to the current price.';
    }

    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      setStatus({ type: 'error', message: 'Please fix the highlighted fields.' });
      return;
    }
    setErrors({});

    const payload: ProductInput = {
      name: form.name.trim(),
      slug: form.slug.trim() || undefined,
      category_id: form.category_id ? Number(form.category_id) : null,
      price: Number(form.price),
      original_price: form.original_price ? Number(form.original_price) : null,
      currency: form.currency as ProductInput['currency'],
      image_url: form.image_url.trim(),
      affiliate_url: form.affiliate_url.trim(),
      description: form.description.trim() || null,
      brand: form.brand.trim() || null,
      is_active: form.is_active,
      is_featured: form.is_featured,
      sort_order: Number(form.sort_order) || 0,
      target_audience: form.target_audience.trim() || null,
      aesthetic: form.aesthetic.trim() || null,
      product_type: form.product_type.trim() || null,
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      availability_status: form.availability_status as ProductInput['availability_status'],
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
    };

    setSaving(true);
    try {
      if (isEdit && initial) {
        await api.updateProduct(initial.id, payload);
      } else {
        await api.createProduct(payload);
      }
      setStatus({ type: 'success', message: isEdit ? 'Product updated.' : 'Product created.' });
      router.push('/products');
      router.refresh();
    } catch (error) {
      if (isUnauthorized(error)) {
        goToLogin();
        return;
      }
      setStatus({ type: 'error', message: errorMessage(error) });
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {status && <StatusBanner type={status.type} message={status.message} onDismiss={() => setStatus(null)} />}

      <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <section className="card p-5">
            <h3 className="mb-4 font-serif text-lg text-ivory">Core details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="label">Product name *</label>
                <input
                  id="name"
                  className="field"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <p className="mt-1 text-xs text-danger">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="slug" className="label">Slug</label>
                <input
                  id="slug"
                  className="field"
                  value={form.slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    update('slug', event.target.value);
                  }}
                  placeholder="auto-generated from name"
                  aria-invalid={Boolean(errors.slug)}
                />
                {errors.slug && <p className="mt-1 text-xs text-danger">{errors.slug}</p>}
              </div>

              <div>
                <label htmlFor="category_id" className="label">Category</label>
                <select
                  id="category_id"
                  className="field"
                  value={form.category_id}
                  onChange={(event) => update('category_id', event.target.value)}
                >
                  <option value="">Uncategorised</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="brand" className="label">Brand</label>
                <input id="brand" className="field" value={form.brand} onChange={(event) => update('brand', event.target.value)} />
              </div>

              <div>
                <label htmlFor="product_type" className="label">Product type</label>
                <input
                  id="product_type"
                  className="field"
                  value={form.product_type}
                  onChange={(event) => update('product_type', event.target.value)}
                  placeholder="e.g. Trench coat"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="label">Description</label>
                <textarea
                  id="description"
                  className="field min-h-[120px]"
                  value={form.description}
                  onChange={(event) => update('description', event.target.value)}
                  maxLength={2000}
                />
                <p className="mt-1 text-[10px] uppercase tracking-wider text-muted">{form.description.length}/2000</p>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h3 className="mb-4 font-serif text-lg text-ivory">Pricing &amp; affiliate link</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="price" className="label">Price *</label>
                <input
                  id="price"
                  type="number"
                  min={0}
                  step="0.01"
                  className="field"
                  value={form.price}
                  onChange={(event) => update('price', event.target.value)}
                  aria-invalid={Boolean(errors.price)}
                />
                {errors.price && <p className="mt-1 text-xs text-danger">{errors.price}</p>}
              </div>
              <div>
                <label htmlFor="original_price" className="label">Original price</label>
                <input
                  id="original_price"
                  type="number"
                  min={0}
                  step="0.01"
                  className="field"
                  value={form.original_price}
                  onChange={(event) => update('original_price', event.target.value)}
                  aria-invalid={Boolean(errors.original_price)}
                />
                {errors.original_price && <p className="mt-1 text-xs text-danger">{errors.original_price}</p>}
              </div>
              <div>
                <label htmlFor="currency" className="label">Currency</label>
                <select id="currency" className="field" value={form.currency} onChange={(event) => update('currency', event.target.value)}>
                  <option value="INR">INR</option>
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label htmlFor="affiliate_url" className="label">Amazon.in affiliate URL *</label>
                <input
                  id="affiliate_url"
                  className="field"
                  value={form.affiliate_url}
                  onChange={(event) => update('affiliate_url', event.target.value)}
                  placeholder="https://www.amazon.in/dp/..."
                  aria-invalid={Boolean(errors.affiliate_url)}
                />
                {errors.affiliate_url && <p className="mt-1 text-xs text-danger">{errors.affiliate_url}</p>}
                <p className="mt-1 text-[10px] uppercase tracking-wider text-muted">
                  Only amazon.in or www.amazon.in links are accepted by the API.
                </p>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h3 className="mb-4 font-serif text-lg text-ivory">Media</h3>
            <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
              <div>
                <label htmlFor="image_url" className="label">Image URL *</label>
                <input
                  id="image_url"
                  className="field"
                  value={form.image_url}
                  onChange={(event) => update('image_url', event.target.value)}
                  placeholder="https://m.media-amazon.com/images/I/..."
                  aria-invalid={Boolean(errors.image_url)}
                />
                {errors.image_url && <p className="mt-1 text-xs text-danger">{errors.image_url}</p>}
              </div>
              <div className="flex items-center justify-center rounded-md border border-line bg-panel-2 p-2">
                {form.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={form.image_url} alt="Preview" className="max-h-32 w-full object-contain" />
                ) : (
                  <span className="text-[10px] uppercase tracking-wider text-muted">Preview</span>
                )}
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h3 className="mb-4 font-serif text-lg text-ivory">Editorial metadata</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="aesthetic" className="label">Aesthetic</label>
                <input
                  id="aesthetic"
                  className="field"
                  list="aesthetic-options"
                  value={form.aesthetic}
                  onChange={(event) => update('aesthetic', event.target.value)}
                />
                <datalist id="aesthetic-options">
                  {aestheticOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="target_audience" className="label">Target audience</label>
                <select
                  id="target_audience"
                  className="field"
                  value={form.target_audience}
                  onChange={(event) => update('target_audience', event.target.value)}
                >
                  <option value="">Not specified</option>
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="unisex">Unisex</option>
                </select>
              </div>
              <div>
                <label htmlFor="tags" className="label">Tags (comma separated)</label>
                <input
                  id="tags"
                  className="field"
                  value={form.tags}
                  onChange={(event) => update('tags', event.target.value)}
                  placeholder="wool, tailoring, neutral"
                />
              </div>
              <div>
                <label htmlFor="availability_status" className="label">Availability</label>
                <select
                  id="availability_status"
                  className="field"
                  value={form.availability_status}
                  onChange={(event) => update('availability_status', event.target.value)}
                >
                  <option value="available">Available</option>
                  <option value="out_of_stock">Out of stock</option>
                  <option value="pre_order">Pre-order</option>
                </select>
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h3 className="mb-4 font-serif text-lg text-ivory">SEO</h3>
            <div className="space-y-4">
              <div>
                <label htmlFor="seo_title" className="label">SEO title</label>
                <input
                  id="seo_title"
                  className="field"
                  value={form.seo_title}
                  onChange={(event) => update('seo_title', event.target.value)}
                  maxLength={200}
                />
              </div>
              <div>
                <label htmlFor="seo_description" className="label">SEO description</label>
                <textarea
                  id="seo_description"
                  className="field min-h-[80px]"
                  value={form.seo_description}
                  onChange={(event) => update('seo_description', event.target.value)}
                  maxLength={500}
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-5">
            <h3 className="mb-4 font-serif text-lg text-ivory">Visibility</h3>
            <label className="flex items-center justify-between gap-4 py-2">
              <span>
                <span className="block text-sm text-ivory">Published</span>
                <span className="block text-[10px] uppercase tracking-wider text-muted">Visible on the website</span>
              </span>
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(event) => update('is_active', event.target.checked)}
                className="h-5 w-5 accent-[#e2c391]"
              />
            </label>
            <label className="mt-2 flex items-center justify-between gap-4 border-t border-line py-2">
              <span>
                <span className="block text-sm text-ivory">Featured</span>
                <span className="block text-[10px] uppercase tracking-wider text-muted">Included in featured edits</span>
              </span>
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(event) => update('is_featured', event.target.checked)}
                className="h-5 w-5 accent-[#e2c391]"
              />
            </label>
            <div className="mt-4">
              <label htmlFor="sort_order" className="label">Sort order</label>
              <input
                id="sort_order"
                type="number"
                min={0}
                className="field"
                value={form.sort_order}
                onChange={(event) => update('sort_order', event.target.value)}
              />
            </div>
          </section>

          <section className="card p-5">
            <h3 className="mb-2 font-serif text-lg text-ivory">Actions</h3>
            <p className="mb-4 text-[11px] leading-5 text-muted">
              Changes are written to PostgreSQL through the Express API. Nothing is saved until you submit.
            </p>
            <button type="submit" className="btn-primary w-full" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create product'}
            </button>
            <Link href="/products" className="btn-secondary mt-2 w-full">
              Cancel
            </Link>
          </section>
        </aside>
      </div>
    </form>
  );
}
