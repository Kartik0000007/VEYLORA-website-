'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { errorMessage, isUnauthorized } from '@/lib/api';
import { api } from '@/lib/api';

function safeNext(value: string | null): string {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/dashboard';
  return value;
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let active = true;
    const next = safeNext(new URLSearchParams(window.location.search).get('next'));

    api
      .me()
      .then(() => {
        if (active) router.replace(next);
      })
      .catch(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, [router]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setLoading(true);
    try {
      await api.login(username.trim(), password);
      const next = safeNext(new URLSearchParams(window.location.search).get('next'));
      router.replace(next);
    } catch (err) {
      if (isUnauthorized(err)) {
        setError('Invalid username or password.');
      } else {
        setError(errorMessage(err));
      }
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-gold" aria-hidden />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden border-r border-line bg-panel lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(circle at 30% 20%, rgba(226,195,145,0.18), transparent 55%), radial-gradient(circle at 80% 80%, rgba(226,195,145,0.08), transparent 50%)',
          }}
        />
        <div className="relative flex items-center gap-3">
          <span className="relative h-11 w-11 overflow-hidden rounded-full ring-1 ring-gold/30">
            <Image src="/images/veylora-monogram.png" alt="" fill sizes="44px" className="object-contain p-0.5" />
          </span>
          <div>
            <p className="font-serif text-base uppercase tracking-[0.25em] text-gold">VEYLORA</p>
            <p className="text-[9px] uppercase tracking-[0.25em] text-muted">Curator console</p>
          </div>
        </div>

        <div className="relative max-w-md">
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-caps text-gold">Private access</p>
          <h1 className="font-serif text-4xl leading-tight text-ivory">The archive, curated with intention.</h1>
          <p className="mt-4 text-sm leading-6 text-muted">
            Manage products, categories, collections and the website settings that power the public VEYLORA archive.
            Every action is written to the live PostgreSQL catalogue.
          </p>
        </div>

        <p className="relative text-[10px] uppercase tracking-caps text-muted">Edition India · MMXXVI</p>
      </section>

      <section className="flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="relative h-10 w-10 overflow-hidden rounded-full ring-1 ring-gold/30">
              <Image src="/images/veylora-monogram.png" alt="" fill sizes="40px" className="object-contain p-0.5" />
            </span>
            <p className="font-serif text-sm uppercase tracking-[0.25em] text-gold">VEYLORA</p>
          </div>

          <h2 className="font-serif text-3xl text-ivory">Sign in</h2>
          <p className="mt-2 text-sm text-muted">Curator access only. Sessions are secured with an HttpOnly cookie.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="username" className="label">Username</label>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="field"
                required
                autoFocus
              />
            </div>

            <div>
              <label htmlFor="password" className="label">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="field pr-16"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-[10px] uppercase tracking-wider text-muted hover:text-gold"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="rounded-md border border-danger/30 bg-danger-bg px-4 py-3 text-sm text-danger">
                {error}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Enter the console'}
            </button>
          </form>

          <p className="mt-6 text-[10px] uppercase leading-relaxed tracking-wider text-muted">
            Protected by rate limiting, account lockout and CSRF double-submit validation.
          </p>
        </div>
      </section>
    </div>
  );
}
