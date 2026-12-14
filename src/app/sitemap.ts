import type { MetadataRoute } from 'next'
import { services } from '@/config/catalog'
import { projects } from '@/config/projects'
import { site } from '@/config/site'
import { getAllPosts } from '@/lib/blog'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: '/', priority: 1, changeFrequency: 'weekly' as const },
    { path: '/servizi', priority: 0.9, changeFrequency: 'monthly' as const },
    { path: '/portfolio', priority: 0.8, changeFrequency: 'monthly' as const },
    { path: '/chi-sono', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/blog', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/contatti', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/cookie-policy', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/note-legali', priority: 0.3, changeFrequency: 'yearly' as const },
    ...services.map((service) => ({
      path: `/servizi/${service.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    })),
    ...projects.map((project) => ({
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

  return pages.map(({ path, ...page }) => ({
    url: new URL(path, site.domain).toString(),
    ...page,
  }))
}
