'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { PRODUCT_SORT_OPTIONS } from '@veylora/shared';

export default function SortSelect() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const defaultOrder = (sort: string) => (sort === 'created_at' ? 'desc' : 'asc');
  const currentSort = searchParams.get('sort') || 'sort_order';
  const currentOrder = searchParams.get('order') || defaultOrder(currentSort);

  function update(nextSort: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', nextSort);
    params.set('order', defaultOrder(nextSort));
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="catalog-sort" className="font-sans text-[10px] uppercase tracking-wider text-outline">
        Sort
      </label>
      <select
        id="catalog-sort"
        value={`${currentSort}:${currentOrder}`}
        onChange={(event) => {
          const [sort] = event.target.value.split(':');
          update(sort);
        }}
        className="field w-auto py-2 text-xs"
      >
        {PRODUCT_SORT_OPTIONS.map((option) => {
          const order = defaultOrder(option.value);
          return (
            <option key={option.value} value={`${option.value}:${order}`}>
              {option.label}
            </option>
          );
        })}
      </select>
    </div>
  );
}
