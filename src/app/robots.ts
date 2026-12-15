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
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/api/',
        ...locales.flatMap((locale) => privatePaths.map((path) => `/${locale}/${path}`)),
      ],
    },
    sitemap: `${site.domain}/sitemap.xml`,
    host: site.domain,
  }
}
