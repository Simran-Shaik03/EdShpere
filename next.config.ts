import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Enable React 19 strict mode
  reactStrictMode: true,

  // Allow images from external sources used in demo/mock data
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: '**.canva.com',
      },
      {
        protocol: 'https',
        hostname: '**.adobe.io',
      },
      {
        protocol: 'https',
        hostname: 'stock.adobe.io',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
      },
    ],
  },

  // Headers for Open Graph verification and CORS (for asset relay)
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,DELETE,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, Authorization' },
          { key: 'X-EdSphere-Network', value: 'open-graph-v1' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-EdSphere-Generator', value: 'EdSphere-Automation-Suite/1.0' },
        ],
      },
    ];
  },
};

export default nextConfig;
