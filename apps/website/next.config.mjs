/** @type {import('next').NextConfig} */
const API_PROXY_TARGET =
  process.env.API_PROXY_TARGET ||
  process.env.API_INTERNAL_URL ||
  'http://localhost:5000';

const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@veylora/shared'],
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'm.media-amazon.com' },
      { protocol: 'https', hostname: 'images-na.ssl-images-amazon.com' },
      { protocol: 'https', hostname: 'images-eu.ssl-images-amazon.com' },
      { protocol: 'https', hostname: '**.amazon.com' },
      { protocol: 'https', hostname: '**.amazon.in' },
      { protocol: 'https', hostname: '**.ssl-images-amazon.com' },
    ],
  },
  async rewrites() {
    // Same-origin /api proxy so browser requests (newsletter, search) do not
    // depend on CORS and never expose backend credentials to the client.
    return [{ source: '/api/:path*', destination: `${API_PROXY_TARGET}/api/:path*` }];
  },
  async redirects() {
    const legacy = [
      ['/index.html', '/'],
      ['/men.html', '/categories/men'],
      ['/women.html', '/categories/women'],
      ['/clothing.html', '/categories/clothing'],
      ['/footwear.html', '/categories/footwear'],
      ['/accessories.html', '/categories/accessories'],
      ['/accessories-compendium.html', '/categories/accessories'],
      ['/aesthetics.html', '/aesthetics'],
      ['/trending.html', '/trending'],
      ['/style-edit.html', '/style-edit'],
      ['/search.html', '/search'],
      ['/search-empty.html', '/search'],
      ['/product-detail.html', '/shop'],
    ];
    return legacy.map(([source, destination]) => ({
      source,
      destination,
      statusCode: 301,
    }));
  },
};

export default nextConfig;
