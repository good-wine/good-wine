'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Building2,
  CalendarDays,
  CalendarPlus,
  LayoutDashboard,
  MessageCircle,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/cn'
import { useT } from '@/i18n/TProvider'
import { localizedPath } from '@/i18n/routing'

type PortalLink = {
  href: string
  labelKey: string
  icon: LucideIcon
}

const links: Record<'customer' | 'admin', PortalLink[]> = {
  customer: [
    { href: '/dashboard', labelKey: 'nav-panoramica', icon: LayoutDashboard },
    { href: '/dashboard/prenotazioni', labelKey: 'nav-prenotazioni', icon: CalendarDays },
    {
      href: '/dashboard/nuova-prenotazione',
      labelKey: 'nav-nuova-prenotazione',
      icon: CalendarPlus,
    },
    { href: '/dashboard/chat', labelKey: 'nav-messaggi', icon: MessageCircle },
  ],
  admin: [
    { href: '/admin', labelKey: 'nav-panoramica', icon: LayoutDashboard },
    { href: '/admin/prenotazioni', labelKey: 'nav-prenotazioni', icon: CalendarDays },
    { href: '/admin/aziende', labelKey: 'nav-aziende', icon: Building2 },
    { href: '/admin/utenti', labelKey: 'nav-utenti', icon: Users },
    { href: '/admin/chat', labelKey: 'nav-messaggi', icon: MessageCircle },
  ],
}

export function PortalNavigation({ variant }: { variant: keyof typeof links }) {
  const pathname = usePathname()
  const { locale, t } = useT()
  const items = links[variant]
  const root = localizedPath(locale, variant === 'admin' ? '/admin' : '/dashboard')

  return (
    <nav
      aria-label={t('portal', variant === 'admin' ? 'nav-amministrazione' : 'nav-area-personale')}
      className="glass-panel-adaptive -mx-1 flex w-full items-center gap-1 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:pb-0"
    >
      {items.map(({ href, labelKey, icon: Icon }) => {
        const localizedHref = localizedPath(locale, href)
        const active =
          localizedHref === root
            ? pathname === localizedHref || pathname === `${localizedHref}/`
            : pathname === localizedHref || pathname.startsWith(`${localizedHref}/`)

        return (
          <Link
            key={href}
            href={localizedHref}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none hover-lift',
              active
                ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                : 'text-muted-foreground hover:bg-muted/40 hover:text-primary',
            )}
          >
            <Icon
              className={cn(
                'size-4 transition-all duration-300',
                active ? 'text-primary-foreground' : 'opacity-60',
              )}
              aria-hidden
            />
            {t('portal', labelKey)}
          </Link>
        )
      })}
    </nav>
  )
}
