import Link from 'next/link';

interface PaginationProps {
  page: number;
  hasNext: boolean;
  basePath: string;
  params?: Record<string, string | undefined>;
}

function hrefFor(basePath: string, params: Record<string, string | undefined>, page: number) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== '') search.set(key, value);
  });
  if (page > 1) search.set('page', String(page));
  const qs = search.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export default function Pagination({ page, hasNext, basePath, params = {} }: PaginationProps) {
  if (page <= 1 && !hasNext) return null;

  return (
    <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
      {page > 1 ? (
        <Link href={hrefFor(basePath, params, page - 1)} className="btn-outline" rel="prev">
          ← Previous
        </Link>
      ) : (
        <span className="btn-outline pointer-events-none opacity-40">← Previous</span>
      )}
      <span className="font-sans text-[11px] uppercase tracking-wider text-outline">Page {page}</span>
      {hasNext ? (
        <Link href={hrefFor(basePath, params, page + 1)} className="btn-outline" rel="next">
          Next →
        </Link>
      ) : (
        <span className="btn-outline pointer-events-none opacity-40">Next →</span>
      )}
    </nav>
  );
}
