// next.config.js
/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // Built-in articles are published from these Markdown files at run time.
    outputFileTracingIncludes: { '/**': ['./docs/hub-v3/blog/*.md', './docs/v4/blog/*.md'] },
  },
  async redirects() {
    return [
      { source: '/events/pkm-bootcamp', destination: '/events/pkm-bootcamp-2027', permanent: true },
      { source: '/events/sandbox', destination: '/events/sandbox-sesi-1', permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'wyeseglfmfzbmichzuhq.supabase.co',
      },
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
      },
    ],
  },
};

module.exports = nextConfig;