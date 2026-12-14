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

type PortalLink = {
  href: string
  label: string
  icon: LucideIcon
}

const links: Record<'customer' | 'admin', PortalLink[]> = {
  customer: [
    { href: '/dashboard', label: 'Panoramica', icon: LayoutDashboard },
    { href: '/dashboard/prenotazioni', label: 'Prenotazioni', icon: CalendarDays },
    { href: '/dashboard/nuova-prenotazione', label: 'Nuova prenotazione', icon: CalendarPlus },
    { href: '/dashboard/chat', label: 'Messaggi', icon: MessageCircle },
  ],
  admin: [
    { href: '/admin', label: 'Panoramica', icon: LayoutDashboard },
    { href: '/admin/prenotazioni', label: 'Prenotazioni', icon: CalendarDays },
    { href: '/admin/aziende', label: 'Aziende', icon: Building2 },
    { href: '/admin/utenti', label: 'Utenti', icon: Users },
    { href: '/admin/chat', label: 'Messaggi', icon: MessageCircle },
  ],
}

export function PortalNavigation({ variant }: { variant: keyof typeof links }) {
  const pathname = usePathname()
  const items = links[variant]
  const root = variant === 'admin' ? '/admin' : '/dashboard'

  return (
    <nav
      aria-label={
        variant === 'admin' ? 'Navigazione amministrazione' : 'Navigazione area personale'
      }
      className="glass-panel-adaptive -mx-1 flex w-full items-center gap-1 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:pb-0"
    >
      {items.map(({ href, label, icon: Icon }) => {
        const active =
          href === root ? pathname === href : pathname === href || pathname.startsWith(`${href}/`)

        return (
          <Link
            key={href}
            href={href}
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
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
