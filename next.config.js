/** @type {import('next').NextConfig} */
const { i18n } = require('./next-i18next.config');

const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  i18n,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Content-Security-Policy',
            // AdSense supports only the directives in https://support.google.com/adsense/answer/16283098
            value: [
              "object-src 'none'",
              "base-uri 'none'",
            ].join('; '),
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig; 