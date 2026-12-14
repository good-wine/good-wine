'use client'

import { Fragment } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'

export interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[]
}

const breadcrumbMap: Record<string, BreadcrumbItem[]> = {
  '/': [{ label: 'Home', href: '/' }],
  '/servizi': [
    { label: 'Home', href: '/' },
    { label: 'Servizi', href: '/servizi' },
  ],
  '/chi-sono': [
    { label: 'Home', href: '/' },
    { label: 'Chi sono', href: '/chi-sono' },
  ],
  '/blog': [
    { label: 'Home', href: '/' },
    { label: 'Blog', href: '/blog' },
  ],
  '/portfolio': [
    { label: 'Home', href: '/' },
    { label: 'Portfolio', href: '/portfolio' },
  ],
  '/contatti': [
    { label: 'Home', href: '/' },
    { label: 'Contatti', href: '/contatti' },
  ],
}

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  const exact = breadcrumbMap[pathname]
  if (exact) return exact

  const detailMatch = pathname.match(/^\/(servizi|portfolio|blog)\/([^/]+)$/)
  if (detailMatch) {
    const section = detailMatch[1]!
    const sectionLabel = section.charAt(0).toUpperCase() + section.slice(1)
    const slug = detailMatch[2]!
    const labels: Record<string, string> = {
      servizi: 'Servizi',
      portfolio: 'Portfolio',
      blog: 'Blog',
    }

    return [
      { label: 'Home', href: '/' },
      { label: labels[section] ?? sectionLabel, href: `/${section}` },
      { label: slug.replace(/-/g, ' ') },
    ]
  }

  return [{ label: 'Home', href: '/' }]
}

export function Breadcrumb({ items: providedItems }: BreadcrumbProps) {
  const pathname = usePathname()
  const items = providedItems ?? getBreadcrumbs(pathname)

  if (items.length <= 1) return null

  return (
    <nav
      aria-label="Percorso di navigazione"
      className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-1 font-mono text-xs tabular-nums text-muted-foreground/60"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1
        const className = cn(
          'inline-flex min-h-10 min-w-0 items-center rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring',
          isLast ? 'font-medium text-foreground' : 'text-muted-foreground/70 hover:text-primary',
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
  )
}
