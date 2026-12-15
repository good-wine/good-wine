import type { MetadataRoute } from 'next'
import { getServices } from '@/config/catalog'
import { getProjects } from '@/config/projects'
import { site } from '@/config/site'
import { getAllPosts } from '@/lib/blog'
import { locales } from '@/i18n/routing'
import { isProductionSite } from '@/lib/runtime'

const allStaticPages = [
  { path: '/', priority: 1, changeFrequency: 'weekly' as const },
  { path: '/servizi', priority: 0.9, changeFrequency: 'monthly' as const },
  { path: '/portfolio', priority: 0.8, changeFrequency: 'monthly' as const },
  { path: '/chi-sono', priority: 0.7, changeFrequency: 'monthly' as const },
  { path: '/blog', priority: 0.8, changeFrequency: 'weekly' as const },
  { path: '/contatti', priority: 0.6, changeFrequency: 'monthly' as const },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' as const },
  { path: '/cookie-policy', priority: 0.3, changeFrequency: 'yearly' as const },
  { path: '/note-legali', priority: 0.3, changeFrequency: 'yearly' as const },
]

const productionHidden = new Set(['/servizi', '/contatti'])

export default function sitemap(): MetadataRoute.Sitemap {
  const production = isProductionSite()
  const staticPages = production
    ? allStaticPages.filter((page) => !productionHidden.has(page.path))
    : allStaticPages

  const entries = [
    ...staticPages.map((page) => ({
      path: page.path,
      priority: page.priority,
      changeFrequency: page.changeFrequency,
    })),
    ...(!production
      ? getServices('it').map((service) => ({
          path: `/servizi/${service.slug}`,
          priority: 0.7,
          changeFrequency: 'monthly' as const,
        }))
      : []),
    ...getProjects('it').map((project) => ({
      path: `/portfolio/${project.slug}`,
      priority: 0.6,
      changeFrequency: 'monthly' as const,
    })),
    ...getAllPosts().map((post) => ({
      path: `/blog/${post.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    })),
  ]

  return locales.flatMap((locale) =>
    entries.map(({ path, ...entry }) => {
      const localized = (targetLocale: (typeof locales)[number]) =>
        new URL(
          path === '/' ? `/${targetLocale}` : `/${targetLocale}${path}`,
          site.domain,
        ).toString()
      return {
        url: localized(locale),
        ...entry,
        alternates: {
          languages: {
            ...Object.fromEntries(locales.map((l) => [l, localized(l)])),
            'x-default': localized('it'),
          },
        },
      }
    }),
  )
}
