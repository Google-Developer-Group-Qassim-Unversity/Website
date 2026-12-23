import { withSentryConfig } from "@sentry/nextjs"

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // Members and departments share one page now. Next keeps the rest of the query, such as `?semester=`.
  async redirects() {
    return [
      { source: '/members', destination: '/leaderboard', permanent: false },
      { source: '/departments', destination: '/leaderboard?tab=departments', permanent: false },
    ]
  },
  webpack(config) {
    // In Docker, /app/app/page.tsx must not resolve to /app/app/app/page.tsx.
    config.resolve.preferAbsolute = true
    return config
  },
  images: {
    formats: ['image/webp'],
    minimumCacheTTL: 2678400,
    // Keep in sync with `OPTIMIZED_IMAGE_HOSTS` in lib/magazines.ts.
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '7001',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'refactor.albrrak773.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'pub-f5984f635d2f4f58ac4cef365a6e4ada.r2.dev',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'pub-02b17ea2dc194ea9ac917c5e8f1caa7e.r2.dev',
        pathname: '/**',
      }
    ]
  },
  devIndicators: {
    buildActivity: true,
    buildActivityPosition: 'bottom-left',
  }
}

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: true,
  widenClientFileUpload: true,
  webpack: {
    treeshake: { removeDebugLogging: true },
  },
})
