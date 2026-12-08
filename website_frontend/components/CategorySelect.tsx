'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type { Category } from '@veylora/shared';

export default function CategorySelect({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get('category') || '';

  function update(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set('category', value);
    else params.delete('category');
    params.delete('page');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="catalog-category" className="font-sans text-[10px] uppercase tracking-wider text-outline">
        Category
      </label>
      <select
        id="catalog-category"
        value={current}
        onChange={(event) => update(event.target.value)}
        className="field w-auto py-2 text-xs"
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.slug}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  );
}
