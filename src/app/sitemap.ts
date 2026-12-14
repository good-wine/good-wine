import type { MetadataRoute } from 'next'
import { getServices } from '@/config/catalog'
import { projects } from '@/config/projects'
import { site } from '@/config/site'
import { getAllPosts } from '@/lib/blog'
import { locales } from '@/i18n/routing'

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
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

  const servicePages = locales.flatMap((locale) =>
    getServices(locale).map((service) => ({
      path: `/${locale}/servizi/${service.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    }))
  )

  const projectPages = locales.flatMap((locale) =>
    projects.map((project) => ({
      path: `/${locale}/portfolio/${project.slug}`,
      priority: 0.6,
      changeFrequency: 'monthly' as const,
    }))
  )

  const blogPages = locales.flatMap((locale) =>
    getAllPosts().map((post) => ({
      path: `/${locale}/blog/${post.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    }))
  )

  const pages = [
    ...locales.flatMap((locale) => staticPages.map((p) => ({ ...p, path: `/${locale}${p.path}` }))),
    ...servicePages,
    ...projectPages,
    ...blogPages,
  ]

  return pages.map(({ path, ...page }) => ({
    url: new URL(path, site.domain).toString(),
    ...page,
    alternates: {
      languages: locales.reduce((acc, locale) => {
        const localizedPath = path.replace(/^\/[a-z]{2}/, `/${locale}`)
        acc[locale] = new URL(localizedPath, site.domain).toString()
        return acc
      }, {} as Record<string, string>),
    },
  }))
}