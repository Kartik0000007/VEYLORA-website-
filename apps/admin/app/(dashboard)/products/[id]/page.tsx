'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Category, Product } from '@veylora/shared';
import EmptyTable from '@/components/EmptyTable';
import LoadingRows from '@/components/LoadingRows';
import PageHeader from '@/components/PageHeader';
import ProductForm from '@/components/ProductForm';
import StatusBanner from '@/components/StatusBanner';
import { api, errorMessage, goToLogin, isUnauthorized } from '@/lib/api';

export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    if (!Number.isInteger(id) || id <= 0) {
      setError('Invalid product id.');
      setLoading(false);
      return;
    }

    Promise.all([api.getProductById(id), api.getCategories({ includeInactive: true })])
      .then(([loadedProduct, loadedCategories]) => {
        if (!active) return;
        setProduct(loadedProduct);
        setCategories(loadedCategories);
      })
      .catch((err) => {
        if (!active) return;
        if (isUnauthorized(err)) return goToLogin();
        setError(errorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div>
      <PageHeader
        eyebrow="Catalogue"
        title={product ? product.name : 'Edit product'}
        description={product ? `Editing /${product.slug} · ID ${product.id}` : 'Update this piece.'}
        action={<Link href="/products" className="btn-secondary">Back to products</Link>}
      />
      {error && <StatusBanner type="error" message={error} />}
      {loading ? (
        <LoadingRows label="Loading product" />
      ) : !product ? (
        <EmptyTable
          title="Product not found"
          description="This product may have been deleted. Return to the catalogue to continue."
          action={<Link href="/products" className="btn-primary">Back to products</Link>}
        />
      ) : (
        <ProductForm initial={product} categories={categories} />
      )}
    </div>
  );
}
