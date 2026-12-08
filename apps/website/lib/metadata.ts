import type { Metadata } from 'next';

export const SITE_NAME = 'VEYLORA';
export const SITE_TAGLINE = 'Haute Curation Archive';
export const DEFAULT_DESCRIPTION =
  'VEYLORA is a curated luxury fashion archive for men and women — clothing, footwear and accessories discovered on Amazon.in.';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/+$/, '');

export function absoluteUrl(path = '/'): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Serialise structured data for an inline <script> tag. Escaping `<` prevents
 * a product field such as `</script>` from terminating the tag early.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

interface PageMetadataInput {
  title: string;
  description?: string;
  path: string;
  image?: string | null;
  noIndex?: boolean;
}

export function buildMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const ogImage = image || absoluteUrl('/images/veylora-monogram.png');
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: noIndex ? { index: false, follow: false } : undefined,
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: 'website',
      images: [{ url: ogImage, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
  };
}
