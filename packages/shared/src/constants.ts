export interface NavItem {
  label: string;
  href: string;
  /** Legacy static page this route replaces (used for redirects/documentation). */
  legacyPath?: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Home', href: '/', legacyPath: '/index.html' },
  { label: 'Men', href: '/categories/men', legacyPath: '/men.html' },
  { label: 'Women', href: '/categories/women', legacyPath: '/women.html' },
  { label: 'Clothing', href: '/categories/clothing', legacyPath: '/clothing.html' },
  { label: 'Footwear', href: '/categories/footwear', legacyPath: '/footwear.html' },
  { label: 'Accessories', href: '/categories/accessories', legacyPath: '/accessories.html' },
  { label: 'Aesthetics', href: '/aesthetics', legacyPath: '/aesthetics.html' },
  { label: 'Trending', href: '/trending', legacyPath: '/trending.html' },
  { label: 'The Style Edit', href: '/style-edit', legacyPath: '/style-edit.html' },
];

export const FOOTER_DISCOVERY: NavItem[] = PRIMARY_NAV.filter((item) =>
  ['Men', 'Women', 'Clothing', 'Footwear', 'Accessories', 'Aesthetics'].includes(item.label)
);

/** Aesthetic moods used by the static site; products are grouped by their real values. */
export const AESTHETIC_MOODS = [
  'Quiet Luxury',
  'Old Money',
  'Minimalist',
  'Dark Academia',
  'Streetwear',
  'Y2K High-Chic',
  'Soft Girl',
  'Grunge',
  'Coastal',
  'Boho',
  'Smart Casual',
  'Athleisure',
  'Vintage',
  'Preppy',
  'Avant-Garde',
  'Romantic',
  'Utility',
  'Monochrome',
] as const;

export const PRODUCT_SORT_OPTIONS = [
  { value: 'sort_order', label: 'Curated order' },
  { value: 'created_at', label: 'Newest first' },
  { value: 'price', label: 'Price' },
  { value: 'name', label: 'Name' },
] as const;

export const ADMIN_NAV = [
  { label: 'Dashboard', href: '/dashboard', icon: 'grid' },
  { label: 'Products', href: '/products', icon: 'box' },
  { label: 'Categories', href: '/categories', icon: 'folder' },
  { label: 'Collections', href: '/collections', icon: 'layers' },
  { label: 'Newsletter', href: '/newsletter', icon: 'mail' },
  { label: 'Settings', href: '/settings', icon: 'settings' },
] as const;

export const SETTINGS_KEYS = [
  'site_name',
  'site_tagline',
  'logo_url',
  'favicon_url',
  'footer_description',
  'hero_headline',
  'hero_subhead',
  'hero_image',
  'featured_section_heading',
  'trending_section_heading',
  'editorial_section_heading',
  'social_media_links',
  'contact_email',
  'contact_phone',
  'contact_address',
  'affiliate_disclosure',
  'seo_default_title',
  'seo_default_description',
  'curated_pieces_count',
  'aesthetics_count',
  'amazon_verified',
] as const;

export const SETTINGS_LABELS: Record<string, string> = {
  site_name: 'Site name',
  site_tagline: 'Site tagline',
  logo_url: 'Logo URL',
  favicon_url: 'Favicon URL',
  footer_description: 'Footer description',
  hero_headline: 'Hero headline',
  hero_subhead: 'Hero subheadline',
  hero_image: 'Hero image URL',
  featured_section_heading: 'Featured section heading',
  trending_section_heading: 'Trending section heading',
  editorial_section_heading: 'Editorial section heading',
  social_media_links: 'Social media links (JSON or comma list)',
  contact_email: 'Contact email',
  contact_phone: 'Contact phone',
  contact_address: 'Contact address',
  affiliate_disclosure: 'Affiliate disclosure',
  seo_default_title: 'Default SEO title',
  seo_default_description: 'Default SEO description',
  curated_pieces_count: 'Curated pieces count',
  aesthetics_count: 'Aesthetics count',
  amazon_verified: 'Amazon verified badge',
};
