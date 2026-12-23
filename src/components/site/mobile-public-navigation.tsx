'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, LayoutGrid, Newspaper, UserRound } from 'lucide-react'
import { cn } from '@/lib/cn'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

export function MobilePublicNavigation() {
  const pathname = usePathname()
  const { locale, t } = useT()

  const items = [
    { href: '/', label: t('common', 'home'), icon: Home },
    { href: '/portfolio', label: t('nav', 'portfolio'), icon: LayoutGrid },
    { href: '/chi-sono', label: t('nav', 'chi-sono'), icon: UserRound },
    { href: '/blog', label: t('nav', 'blog'), icon: Newspaper },
  ]

  return (
    <nav
      aria-label={t('nav', 'navigazione-mobile')}
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 lg:hidden"
    >
      <div className="grid grid-cols-4 rounded-2xl border border-border/70 bg-background/95 p-1.5 shadow-2xl backdrop-blur-xl">
        {items.map(({ href, label, icon: Icon }) => {
          const localized = localizedPath(locale, href)
          const active =
            href === '/'
              ? pathname === localized
              : pathname === localized || pathname.startsWith(`${localized}/`)

          return (
            <Link
              key={href}
              href={localized}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold transition-colors',
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
              )}
            >
              <Icon className="size-4.5" aria-hidden />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
