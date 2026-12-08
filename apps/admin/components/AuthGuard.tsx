'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { AdminUser } from '@veylora/shared';
import { api, isUnauthorized } from '@/lib/api';
import AdminShell from './AdminShell';

type Status = 'loading' | 'ready' | 'error';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [status, setStatus] = useState<Status>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setStatus('loading');

    api
      .me()
      .then((response) => {
        if (!active) return;
        setUser(response.user);
        setStatus('ready');
      })
      .catch((error) => {
        if (!active) return;
        if (isUnauthorized(error)) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, [router, pathname, attempt]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-muted">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-gold" aria-hidden />
          <p className="text-[11px] uppercase tracking-caps">Verifying session</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center px-6">
        <div className="card max-w-md p-8 text-center">
          <h1 className="font-serif text-2xl text-ivory">Cannot reach the backend</h1>
          <p className="mt-2 text-sm text-muted">
            The console could not verify your session. Check that the API proxy target is running, then retry.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button type="button" className="btn-primary" onClick={() => setAttempt((value) => value + 1)}>
              Retry
            </button>
            <a className="btn-secondary" href="/login">
              Sign in
            </a>
          </div>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return <AdminShell user={user}>{children}</AdminShell>;
}
