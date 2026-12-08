'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Category } from '@veylora/shared';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import ProductForm from '@/components/ProductForm';
import StatusBanner from '@/components/StatusBanner';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

export default function NewProductPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .getCategories({ includeInactive: true })
      .then(setCategories)
      .catch((err) => {
        if (isUnauthorized(err)) return goToLogin();
        setError(errorMessage(err));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title="Add product"
        description="Create a new piece in the archive. Required fields are marked with an asterisk."
        action={<Link href="/products" className="btn-secondary">Back to products</Link>}
      />
      {error && <StatusBanner type="error" message={error} />}
      {loading ? <LoadingRows label="Loading categories" /> : <ProductForm categories={categories} />}
    </div>
  );
}
