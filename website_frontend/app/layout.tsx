import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import SiteFooter from '@/components/SiteFooter';
import SiteHeader from '@/components/SiteHeader';
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl, serializeJsonLd } from '@/lib/metadata';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} — Haute Curation Archive`,
    template: `%s · ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'Veylora',
    'luxury fashion India',
    'Amazon.in fashion affiliate',
    'curated fashion archive',
    'men fashion',
    'women fashion',
    'footwear',
    'accessories',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  icons: {
    icon: [{ url: '/images/favicon.png', type: 'image/png' }],
    apple: [{ url: '/images/favicon.png' }],
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_IN',
    url: SITE_URL,
    title: `${SITE_NAME} — Haute Curation Archive`,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: absoluteUrl('/images/veylora-monogram.png') }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Haute Curation Archive`,
    description: DEFAULT_DESCRIPTION,
    images: [absoluteUrl('/images/veylora-monogram.png')],
  },
  robots: { index: true, follow: true },
};

const organisationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: SITE_NAME,
  url: SITE_URL,
  logo: absoluteUrl('/images/veylora-monogram.png'),
  description: DEFAULT_DESCRIPTION,
  sameAs: ['https://www.instagram.com/veylora/', 'https://www.pinterest.com/veylora/'],
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_URL,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${SITE_URL}/search?q={search_term_string}`,
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${playfair.variable} ${jakarta.variable}`}>
      <body className="min-h-screen bg-surface font-sans text-on-surface">
        <SiteHeader />
        <main id="main-content" className="min-h-[60vh] pb-16 pt-16 lg:pb-0 lg:pt-[108px]">
          {children}
        </main>
        <SiteFooter />
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: serializeJsonLd([organisationJsonLd, websiteJsonLd]) }}
        />
      </body>
    </html>
  );
}
