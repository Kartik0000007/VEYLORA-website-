import Image from 'next/image';
import Link from 'next/link';
import { FOOTER_DISCOVERY } from '@veylora/shared';
import NewsletterForm from './NewsletterForm';

const ADMIN_URL = process.env.NEXT_PUBLIC_ADMIN_URL || 'http://localhost:3001';

export default function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-outline-variant/30 bg-surface-container-lowest pb-24 lg:pb-0">
      <div className="shell py-14">
        <div className="flex flex-col justify-between gap-8 border-b border-outline-variant/30 pb-10 md:flex-row md:items-end">
          <div className="max-w-xl">
            <Link href="/" className="flex w-fit items-center gap-3">
              <span className="relative h-12 w-12 overflow-hidden rounded-full ring-1 ring-primary/20">
                <Image src="/images/veylora-monogram.png" alt="Veylora Monogram" fill sizes="48px" className="object-contain p-0.5" />
              </span>
              <span className="font-serif text-2xl uppercase tracking-tight text-primary">VEYLORA</span>
            </Link>
            <p className="mt-3 font-serif text-lg italic text-on-surface">
              The art of everyday style — curated fashion discoveries.
            </p>
            <p className="mt-1 font-sans text-[10px] uppercase tracking-[0.2em] text-outline">
              Every style. One destination.
            </p>
            <div className="mt-4 flex items-center gap-5">
              <a className="label-caps text-on-surface-variant transition hover:text-primary" href="https://www.instagram.com/veylora/" target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              <span className="text-primary" aria-hidden>
                ◆
              </span>
              <a className="label-caps text-on-surface-variant transition hover:text-primary" href="https://www.pinterest.com/veylora/" target="_blank" rel="noopener noreferrer">
                Pinterest
              </a>
            </div>
          </div>

          <div className="w-full max-w-sm">
            <NewsletterForm />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-10 md:grid-cols-4">
          <div className="flex flex-col gap-2.5">
            <span className="label-caps text-primary">Discovery</span>
            {FOOTER_DISCOVERY.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-on-surface-variant transition hover:text-primary">
                {item.label}
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="label-caps text-primary">Editorial</span>
            <Link href="/style-edit" className="text-sm text-on-surface-variant transition hover:text-primary">The Style Edit</Link>
            <Link href="/trending" className="text-sm text-on-surface-variant transition hover:text-primary">Trending Curations</Link>
            <Link href="/collections" className="text-sm text-on-surface-variant transition hover:text-primary">Curated Collections</Link>
            <Link href="/shop" className="text-sm text-on-surface-variant transition hover:text-primary">The Full Archive</Link>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="label-caps text-primary">Client Care</span>
            <Link href="/about" className="text-sm text-on-surface-variant transition hover:text-primary">About Veylora</Link>
            <Link href="/contact" className="text-sm text-on-surface-variant transition hover:text-primary">Contact</Link>
            <Link href="/faq" className="text-sm text-on-surface-variant transition hover:text-primary">FAQ &amp; Assistance</Link>
            <a href={`${ADMIN_URL}/login`} className="text-sm text-on-surface-variant transition hover:text-primary" rel="nofollow">
              Curator Login
            </a>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="label-caps text-primary">Legal &amp; Assurance</span>
            <Link href="/privacy" className="text-sm text-on-surface-variant transition hover:text-primary">Privacy Policy</Link>
            <Link href="/terms" className="text-sm text-on-surface-variant transition hover:text-primary">Terms &amp; Conditions</Link>
            <Link href="/affiliate-disclosure" className="text-sm text-on-surface-variant transition hover:text-primary">Affiliate Transparency</Link>
            <span className="mt-1 flex items-center gap-1.5 font-sans text-[10px] uppercase tracking-wider text-outline">
              <span aria-hidden>🔒</span> SSL Secured Gateway
            </span>
          </div>
        </div>

        <div className="rounded-sm bg-surface-container-low p-4">
          <p className="font-sans text-[10px] uppercase leading-relaxed tracking-wider text-outline">
            Affiliate disclosure: As an Amazon Associate, Veylora earns from qualifying purchases. Product prices and
            availability are accurate as of the date/time indicated and are subject to change. Any price and
            availability information displayed on Amazon.in at the time of purchase will apply.
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-outline-variant/30 pt-6 sm:flex-row">
          <span className="text-center font-sans text-[10px] uppercase tracking-widest text-outline sm:text-left">
            © {new Date().getFullYear()} VEYLORA. All rights reserved. Architectural commerce archive.
          </span>
          <span className="font-sans text-[10px] uppercase tracking-wider text-primary">Nouvelle Édition</span>
        </div>
      </div>
    </footer>
  );
}
