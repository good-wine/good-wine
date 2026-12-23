import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { locales } from '@/i18n/routing'

const privatePaths = [
  'accedi',
  'password-dimenticata',
  'reimposta-password',
  'verifica-email',
  'registrati',
  'dashboard',
  'admin',
  'servizi',
  'contatti',
  'pagamento',
]

export default function robots(): MetadataRoute.Robots {
  const disallowPrivate = locales.flatMap((locale) =>
    privatePaths.map((path) => `/${locale}/${path}`),
  )
  const aiCrawlers = [
    'GPTBot',
    'CCBot',
    'Anthropic-AI',
    'Google-Extended',
    'Google-Extended-Image',
    'AppleBot',
    'Bytespider',
    'PerplexityBot',
    'ClaudeBot',
  ]

  return {
    rules: [
      {
        userAgent: ['Googlebot', 'Bingbot'],
        allow: '/',
        disallow: ['/api/', '/_next/', '/_vercel/', ...disallowPrivate],
      },
      {
        userAgent: aiCrawlers,
        disallow: '/',
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/_next/', '/_vercel/', ...disallowPrivate],
      },
    ],
    sitemap: `${site.domain}/sitemap.xml`,
  }
}
