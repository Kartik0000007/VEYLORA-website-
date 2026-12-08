import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="shell flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="eyebrow mb-3">404</p>
      <h1 className="font-serif text-5xl text-on-surface">This page has left the archive</h1>
      <p className="mt-4 max-w-md font-sans text-sm leading-6 text-on-surface-variant">
        The page you were looking for is no longer here. Return to the archive to continue discovering.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">Return home</Link>
        <Link href="/shop" className="btn-outline">Browse the archive</Link>
      </div>
    </div>
  );
}
