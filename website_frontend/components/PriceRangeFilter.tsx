'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';

export default function PriceRangeFilter() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [min, setMin] = useState(searchParams.get('min_price') || '');
  const [max, setMax] = useState(searchParams.get('max_price') || '');

  function apply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (min && Number(min) >= 0) params.set('min_price', min);
    else params.delete('min_price');
    if (max && Number(max) >= 0) params.set('max_price', max);
    else params.delete('max_price');
    params.delete('page');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function clear() {
    setMin('');
    setMax('');
    const params = new URLSearchParams(searchParams.toString());
    params.delete('min_price');
    params.delete('max_price');
    params.delete('page');
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <form onSubmit={apply} className="flex flex-wrap items-end gap-2">
      <div>
        <label htmlFor="min-price" className="mb-1 block font-sans text-[10px] uppercase tracking-wider text-outline">
          Min ₹
        </label>
        <input
          id="min-price"
          type="number"
          min={0}
          value={min}
          onChange={(event) => setMin(event.target.value)}
          className="field w-24 py-2 text-xs"
        />
      </div>
      <div>
        <label htmlFor="max-price" className="mb-1 block font-sans text-[10px] uppercase tracking-wider text-outline">
          Max ₹
        </label>
        <input
          id="max-price"
          type="number"
          min={0}
          value={max}
          onChange={(event) => setMax(event.target.value)}
          className="field w-24 py-2 text-xs"
        />
      </div>
      <button type="submit" className="btn-outline px-3 py-2 text-[10px]">
        Apply
      </button>
      <button type="button" onClick={clear} className="px-2 py-2 font-sans text-[10px] uppercase tracking-wider text-outline hover:text-primary">
        Clear
      </button>
    </form>
  );
}
