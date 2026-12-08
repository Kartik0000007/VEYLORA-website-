import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="mb-2 text-[10px] font-semibold uppercase tracking-caps text-gold">404</p>
      <h1 className="font-serif text-4xl text-ivory">This console page does not exist</h1>
      <p className="mt-3 max-w-md text-sm text-muted">
        The page you requested is not part of the curator console. Return to the dashboard to continue.
      </p>
      <Link href="/dashboard" className="btn-primary mt-8">
        Back to dashboard
      </Link>
    </div>
  );
}
