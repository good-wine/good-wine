import type { NextConfig } from 'next'
import createBundleAnalyzer from '@next/bundle-analyzer'

const withBundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})

const isDevelopment = process.env.NODE_ENV === 'development'

const adSenseDomain = 'https://pagead2.googlesyndication.com'
const adSenseFrameDomains = [
  'https://googleads.g.doubleclick.net',
  'https://partner.googleadservices.com',
  'https://www.googletagservices.com',
]
const ahrefsDomain = 'https://analytics.ahrefs.com'
const vercelAnalyticsDomain = 'https://va.vercel-scripts.com'

const scriptSrc = isDevelopment
  ? `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${adSenseDomain} ${ahrefsDomain} ${vercelAnalyticsDomain}`
  : `script-src 'self' ${adSenseDomain} ${ahrefsDomain} ${vercelAnalyticsDomain}`
const styleSrc = isDevelopment ? "style-src 'self' 'unsafe-inline'" : "style-src 'self'"
const connectSrc = `connect-src 'self' ${adSenseDomain} ${ahrefsDomain} ${vercelAnalyticsDomain}`
const frameSrc = `frame-src 'self' ${adSenseFrameDomains.join(' ')}`

const cspDirectives = [
  "default-src 'self'",
  scriptSrc,
  styleSrc,
  connectSrc,
  frameSrc,
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ')

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'no-referrer' },
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'X-Permitted-Cross-Domain-Policies', value: 'none' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'Cross-Origin-Resource-Policy', value: 'same-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(self), browsing-topics=()',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
  {
    key: 'Content-Security-Policy',
    value: cspDirectives,
  },
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@buonvino/react'],
  serverExternalPackages: [],
  allowedDevOrigins: ['192.168.188.47'],
  turbopack: {
    // Il pacchetto pubblicato espone la condizione `development` su `./src/index.ts`,
    // che non fa parte del tarball npm: in dev aliasiamo direttamente il bundle ESM.
    resolveAlias: {
      '@buonvino/react': './node_modules/@buonvino/react/dist/index.js',
    },
  },
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=0, must-revalidate' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ]
  },
}

export default withBundleAnalyzer(nextConfig)
