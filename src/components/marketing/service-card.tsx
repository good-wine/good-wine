'use client'

import Link from 'next/link'
import { ArrowRight, CalendarClock, Clock3, MapPin, Package } from 'lucide-react'
import { Badge, Card, CardContent, CardFooter, CardHeader } from '@buonvino/react'
import { cn } from '@/lib/cn'
import { formatPrice, priceFor, type Service } from '@/config/catalog'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

const kindLabelKeys: Record<Service['kind'], string> = {
  appointment: 'kind-appointment',
  hourly: 'kind-hourly',
  project: 'kind-project',
  package: 'kind-package',
}

const kindIcon: Record<Service['kind'], typeof Clock3> = {
  appointment: CalendarClock,
  hourly: Clock3,
  project: Package,
  package: Package,
}

export function ServiceCard({
  service,
  accountType = 'b2c',
  className,
}: {
  service: Service
  accountType?: 'b2c' | 'b2b'
  className?: string
}) {
  const { locale, t } = useT()
  const safeT = (ns: string, key: string) => {
    try {
      return t(ns, key)
    } catch {
      return key
    }
  }
  const Icon = kindIcon[service.kind]
  const price = priceFor(service, accountType)
  const b2bPrice = service.b2bPriceCents
  const detailHref = localizedPath(locale, `/servizi/${service.slug}`)

  return (
    <Card
      className={cn(
        'group relative flex h-full flex-col overflow-hidden border-border/80 bg-card/80 glass-panel fade-in-up hover-lift hover:shadow-card-hover transition-all duration-500',
        className,
      )}
    >
      <span
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary/70 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        aria-hidden
      />
      <CardHeader className="gap-4 pb-0">
        <div className="flex items-start justify-between gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-primary/15 bg-primary/10 text-primary shadow-sm shadow-primary/20">
            <Icon className="size-5" aria-hidden />
          </span>
          <Badge
            variant={service.featured ? 'outline' : 'secondary'}
            className={cn(
              'shrink-0 text-[10px] font-semibold tracking-[0.12em] uppercase',
              service.featured
                ? 'border-primary bg-primary/10 text-primary shadow-sm shadow-primary/20'
                : 'border-border/50 bg-muted/40 text-muted-foreground',
            )}
          >
            {service.featured
              ? safeT('servizio-comune', '★-in-evidenza')
              : safeT('servizio-comune', kindLabelKeys[service.kind])}
          </Badge>
        </div>
        <div className="space-y-2">
          {service.atecoCode && (
            <p className="flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              <MapPin className="size-3.5" aria-hidden />
              ATECO {service.atecoCode}
            </p>
          )}
          <h3 className="font-display text-lg leading-snug font-bold sm:text-xl">
            <Link
              href={detailHref}
              className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {service.name}
            </Link>
          </h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
            {service.shortDescription}
          </p>
        </div>
      </CardHeader>

      <CardContent className="mt-auto flex flex-1 flex-col gap-4 pt-5">
        <div className="rounded-xl border border-border/70 bg-muted/30 px-3 py-2.5">
          <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={cn(
                'font-display text-2xl font-bold tracking-tight',
                service.featured ? 'text-primary' : 'text-foreground',
              )}
            >
              {price === 0 ? safeT('servizio-comune', 'gratuita') : formatPrice(price, locale)}
            </span>
            {price > 0 && service.kind !== 'appointment' && (
              <span className="text-xs text-muted-foreground">/ {service.unitLabel}</span>
            )}
            {service.kind === 'appointment' && (
              <span className="text-xs text-muted-foreground">· {service.durationMinutes} min</span>
            )}
          </p>
          {accountType === 'b2b' && b2bPrice !== undefined && (
            <p className="mt-1 text-[11px] text-muted-foreground">
              {t('servizio', 'listino-b2b', { price: formatPrice(service.priceCents, locale) })}
            </p>
          )}
        </div>

        <ul className="space-y-2 text-sm text-muted-foreground">
          {service.deliverables.slice(0, 3).map((item) => (
            <li key={item} className="flex gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span className="leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      </CardContent>

      <CardFooter className="border-t border-border/60 pt-4">
        <Link
          href={detailHref}
          className={cn(
            'link-arrow text-sm font-medium transition-all duration-300 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none',
            service.featured ? 'text-primary' : 'text-foreground',
          )}
        >
          {service.featured
            ? safeT('servizio-comune', 'prenota-servizio')
            : safeT('servizio-comune', 'dettagli-prenotazione')}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </CardFooter>
    </Card>
  )
}
