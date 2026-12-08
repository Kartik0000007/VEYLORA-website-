import Link from 'next/link';
import type { ReactNode } from 'react';

interface InfoPageProps {
  eyebrow: string;
  title: string;
  intro?: string;
  children: ReactNode;
}

export default function InfoPage({ eyebrow, title, intro, children }: InfoPageProps) {
  return (
    <div className="shell py-12 sm:py-16">
      <div className="mb-8 max-w-3xl">
        <Link href="/" className="font-sans text-[10px] uppercase tracking-wider text-outline hover:text-primary">
          ← Back to the archive
        </Link>
        <p className="eyebrow mb-2 mt-4">{eyebrow}</p>
        <h1 className="font-serif text-4xl text-on-surface sm:text-5xl">{title}</h1>
        {intro && <p className="mt-4 font-sans text-sm leading-7 text-on-surface-variant">{intro}</p>}
      </div>
      <div className="prose-luxe max-w-3xl space-y-6 [&_a]:text-primary [&_h2]:mt-10 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-on-surface [&_h3]:mt-6 [&_h3]:font-serif [&_h3]:text-xl [&_h3]:text-on-surface [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-on-surface">
        {children}
      </div>
    </div>
  );
}
