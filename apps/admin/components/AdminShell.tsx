'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ADMIN_NAV, type AdminUser } from '@veylora/shared';
import Icon from '@/components/Icon';
import { api, isUnauthorized } from '@/lib/api';
import { roleLabel } from '@/lib/auth';

const WEBSITE_URL = process.env.NEXT_PUBLIC_WEBSITE_URL || 'http://localhost:3000';

export default function AdminShell({ user, children }: { user: AdminUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const logout = useCallback(async () => {
    setLoggingOut(true);
    try {
      await api.logout();
    } catch {
      // Cookies may already be cleared; continue to login either way.
    } finally {
      router.replace('/login');
    }
  }, [router]);

  const title =
    ADMIN_NAV.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))?.label || 'Console';

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-line bg-panel transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Console navigation"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-5">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="relative h-9 w-9 overflow-hidden rounded-full ring-1 ring-gold/30">
              <Image src="/images/veylora-monogram.png" alt="" fill sizes="36px" className="object-contain p-0.5" />
            </span>
            <span className="flex flex-col">
              <span className="font-serif text-sm uppercase tracking-[0.2em] text-gold">VEYLORA</span>
              <span className="text-[9px] uppercase tracking-[0.2em] text-muted">Curator console</span>
            </span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} className="text-muted hover:text-ivory lg:hidden" aria-label="Close navigation">
            <Icon name="close" className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {ADMIN_NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition ${
                  active ? 'bg-panel-3 text-gold' : 'text-muted hover:bg-panel-2 hover:text-ivory'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon name={item.icon} className="h-[18px] w-[18px]" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-line p-3">
          <a
            href={WEBSITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted transition hover:bg-panel-2 hover:text-ivory"
          >
            <Icon name="external" className="h-[18px] w-[18px]" />
            View website
          </a>
          <div className="mt-2 rounded-md bg-panel-2 p-3">
            <p className="truncate text-sm text-ivory">{user.username}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted">{roleLabel(user)}</p>
            <button
              type="button"
              onClick={logout}
              disabled={loggingOut}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-md border border-line px-3 py-2 text-[11px] font-semibold uppercase tracking-caps text-muted transition hover:border-danger/50 hover:text-danger"
            >
              <Icon name="logout" className="h-4 w-4" />
              {loggingOut ? 'Signing out…' : 'Sign out'}
            </button>
          </div>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-line bg-ink/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-md p-2 text-muted hover:bg-panel-2 hover:text-ivory lg:hidden"
              aria-label="Open navigation"
            >
              <Icon name="menu" />
            </button>
            <div>
              <p className="text-[10px] uppercase tracking-caps text-muted">Console</p>
              <h1 className="font-serif text-xl text-ivory">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-success/30 bg-success-bg px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-success sm:inline-flex">
              Authenticated
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold text-sm font-semibold text-[#2a1d04]">
              {user.username.slice(0, 1).toUpperCase()}
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
