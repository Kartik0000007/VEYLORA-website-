'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[veylora] page error', error);
  }, [error]);

  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow mb-3">Something went wrong</p>
      <h1 className="font-serif text-4xl text-on-surface">The archive could not load this page</h1>
      <p className="mt-4 max-w-md font-sans text-sm leading-6 text-on-surface-variant">
        This is usually temporary. Try again, or continue browsing the archive.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn-primary">Try again</button>
        <Link href="/shop" className="btn-outline">Browse the archive</Link>
      </div>
    </div>
  );
}
