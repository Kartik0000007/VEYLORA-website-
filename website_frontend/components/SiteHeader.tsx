'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { PRIMARY_NAV } from '@veylora/shared';

const MOBILE_PRIMARY = PRIMARY_NAV.filter((item) =>
  ['Home', 'Women', 'Men', 'Trending', 'Aesthetics'].includes(item.label)
);

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-on-primary"
      >
        Skip to main content
      </a>

      <header className="fixed inset-x-0 top-0 z-50 border-b border-outline-variant/30 bg-surface/90 backdrop-blur-xl">
        <div className="shell flex flex-col gap-1 py-2">
          <div className="flex items-center justify-between">
            <Link href="/" className="group flex items-center gap-3" aria-label="Veylora — Home">
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full ring-1 ring-primary/20 sm:h-11 sm:w-11">
                <Image
                  src="/images/veylora-monogram.png"
                  alt="Veylora Luxury Monogram"
                  fill
                  sizes="44px"
                  className="object-contain p-0.5"
                  priority
                />
              </span>
              <span className="flex flex-col">
                <span className="font-serif text-lg uppercase leading-none tracking-widest text-primary">
                  VEYLORA
                </span>
                <span className="mt-1 hidden font-sans text-[9px] uppercase tracking-[0.24em] text-outline sm:block">
                  Haute Curation
                </span>
              </span>
            </Link>

            <div className="flex items-center gap-2 sm:gap-4">
              <span className="hidden items-center gap-1.5 rounded bg-surface-container-high px-2.5 py-1 xl:flex">
                <span className="text-[11px] text-primary" aria-hidden>
                  ✦
                </span>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-on-surface">
                  Amazon.in Verified Deals
                </span>
              </span>

              <Link
                href="/search"
                aria-label="Search the archive"
                className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-container hover:text-primary"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-3.5-3.5" strokeLinecap="round" />
                </svg>
              </Link>

              <Link
                href="/shop"
                className="hidden rounded-sm border border-outline-variant px-4 py-2 font-sans text-[10px] font-semibold uppercase tracking-[0.16em] text-on-surface transition hover:border-primary hover:text-primary sm:inline-flex"
              >
                The Archive
              </Link>

              <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-label={open ? 'Close navigation' : 'Open navigation'}
                aria-expanded={open}
                aria-controls="mobile-menu"
                className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition hover:bg-surface-container hover:text-primary lg:hidden"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  {open ? <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" /> : <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />}
                </svg>
              </button>
            </div>
          </div>

          <nav className="hidden items-center justify-center gap-5 overflow-x-auto py-1 no-scrollbar lg:flex" aria-label="Primary navigation">
            {PRIMARY_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 font-sans text-[11px] uppercase tracking-[0.18em] transition-colors ${
                  isActive(item.href) ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-[60] lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          id="mobile-menu"
        >
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-[400px] flex-col border-l border-outline-variant/40 bg-surface-container-low">
            <div className="flex items-center justify-between border-b border-outline-variant/30 px-6 pb-4 pt-6">
              <Link href="/" className="flex items-center gap-3" aria-label="Veylora — Home">
                <span className="relative h-10 w-10 overflow-hidden rounded-full">
                  <Image src="/images/veylora-monogram.png" alt="" fill sizes="40px" className="object-contain" />
                </span>
                <span className="font-serif text-base uppercase tracking-widest text-primary">VEYLORA</span>
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close navigation"
                className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant hover:text-primary"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-6 py-6" aria-label="Mobile navigation">
              <ul className="flex flex-col gap-1">
                {PRIMARY_NAV.map((item, index) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-4 border-b border-outline-variant/20 py-3.5 transition hover:text-primary"
                    >
                      <span className="font-sans text-[10px] tracking-widest text-outline">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className={`flex-1 font-serif text-lg ${isActive(item.href) ? 'text-primary' : 'text-on-surface'}`}>
                        {item.label}
                      </span>
                      <span className="text-primary" aria-hidden>
                        ↗
                      </span>
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/collections" className="flex items-center gap-4 border-b border-outline-variant/20 py-3.5 hover:text-primary">
                    <span className="font-sans text-[10px] tracking-widest text-outline">
                      {String(PRIMARY_NAV.length + 1).padStart(2, '0')}
                    </span>
                    <span className={`flex-1 font-serif text-lg ${isActive('/collections') ? 'text-primary' : 'text-on-surface'}`}>
                      Collections
                    </span>
                    <span className="text-primary" aria-hidden>
                      ↗
                    </span>
                  </Link>
                </li>
              </ul>
            </nav>

            <div className="border-t border-outline-variant/30 px-6 py-5">
              <Link
                href="/search"
                className="btn-primary w-full"
                onClick={() => setOpen(false)}
              >
                Search the Archive
              </Link>
              <div className="mt-4 flex items-center justify-between">
                <span className="font-sans text-[10px] uppercase tracking-wider text-outline">Edition India · MMXXVI</span>
                <span className="font-sans text-[10px] uppercase tracking-wider text-primary">Amazon.in</span>
              </div>
            </div>
          </aside>
        </div>
      )}

      <nav
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-outline-variant/30 bg-surface-container-lowest/95 backdrop-blur lg:hidden"
        aria-label="Quick navigation"
      >
        {MOBILE_PRIMARY.slice(0, 4).map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 py-2.5 text-[9px] uppercase tracking-wider ${
              isActive(item.href) ? 'text-primary' : 'text-on-surface-variant'
            }`}
          >
            <span className="h-1 w-1 rounded-full bg-current" aria-hidden />
            {item.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
