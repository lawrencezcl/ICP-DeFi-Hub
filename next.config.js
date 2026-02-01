/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  env: {
    NEXT_PUBLIC_ICP_NETWORK: process.env.NEXT_PUBLIC_ICP_NETWORK || 'local',
    NEXT_PUBLIC_CANISTER_ID: process.env.NEXT_PUBLIC_CANISTER_ID || '',
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
