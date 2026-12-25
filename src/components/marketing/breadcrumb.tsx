'use client'

import { Fragment } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { isLocale, localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'
import { JsonLd } from '@/components/site/json-ld'
import { useNonce } from '@/components/site/nonce-provider'
import { site } from '@/config/site'

export interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[]
}

type BreadcrumbLabelKey = 'home' | 'servizi' | 'chi-sono' | 'blog' | 'portfolio' | 'contatti'

const rootLabelKeys: Record<string, BreadcrumbLabelKey> = {
  servizi: 'servizi',
  'chi-sono': 'chi-sono',
  blog: 'blog',
  portfolio: 'portfolio',
  contatti: 'contatti',
}

export function Breadcrumb({ items: providedItems }: BreadcrumbProps) {
  const pathname = usePathname()
  const { locale, t } = useT()
  const nonce = useNonce()

  const segments = pathname.split('/').filter(Boolean)
  const withoutLocale = isLocale(segments[0]) ? segments.slice(1) : segments
  const cleanPath = `/${withoutLocale.join('/')}`

  let items = providedItems

  if (!items) {
    if (cleanPath === '/') {
      items = [{ label: t('breadcrumb', 'home'), href: localizedPath(locale, '/') }]
    } else {
      const [section, ...rest] = withoutLocale
      const sectionKey = section ? rootLabelKeys[section] : undefined
      if (sectionKey) {
        const sectionHref = localizedPath(locale, `/${section}`)
        const base: BreadcrumbItem[] = [
          { label: t('breadcrumb', 'home'), href: localizedPath(locale, '/') },
          rest.length > 0
            ? { label: t('breadcrumb', sectionKey), href: sectionHref }
            : { label: t('breadcrumb', sectionKey) },
        ]
        const detail = rest.join('/')
        if (detail) {
          base.push({ label: detail.replace(/-/g, ' ') })
        }
        items = base
      } else {
        items = [{ label: t('breadcrumb', 'home'), href: localizedPath(locale, '/') }]
      }
    }
  }

  if (items.length <= 1) return null

  return (
    <>
      <JsonLd
        nonce={nonce}
        id={`breadcrumb-${cleanPath.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'home'}`}
        data={{
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: items.map((item, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            name: item.label,
            ...(item.href
              ? { item: `${site.domain}${item.href.startsWith('/') ? item.href : `/${item.href}`}` }
              : {}),
          })),
        }}
      />
      <nav
        aria-label={t('breadcrumb', 'aria-label')}
        className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1 font-mono text-xs tabular-nums text-muted-foreground/60"
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          const className = cn(
            'inline-flex min-h-10 min-w-0 items-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
            isLast ? 'font-medium text-foreground' : 'text-muted-foreground hover:text-primary',
          )

          return (
            <Fragment key={`${item.label}-${index}`}>
              {index > 0 && <ChevronRight className="size-3.5 shrink-0 opacity-50" aria-hidden />}
              {isLast || !item.href ? (
                <span className={className} aria-current={isLast ? 'page' : undefined}>
                  <span className="inline-block max-w-[36ch] truncate align-bottom">
                    {item.label}
                  </span>
                </span>
              ) : (
                <Link href={item.href} className={className}>
                  {item.label}
                </Link>
              )}
            </Fragment>
          )
        })}
      </nav>
    </>
  )
}
