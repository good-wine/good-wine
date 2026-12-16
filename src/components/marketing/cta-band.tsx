'use client'

import Link from 'next/link'
import { ArrowUpRight, CheckCircle2, Clock3, Mail } from 'lucide-react'
import { Button, Card, CardContent } from '@buonvino/react'
import { cn } from '@/lib/cn'
import { site } from '@/config/site'
import { isProductionSite } from '@/lib/runtime'
import { localizedPath } from '@/i18n/routing'
import { useT } from '@/i18n/TProvider'

export function CtaBand({ title, description }: { title?: string; description?: string }) {
  const { t, locale } = useT()
  const production = isProductionSite()

  return (
    <Card
      className={cn(
        'relative overflow-hidden border-primary/30 bg-primary text-primary-foreground shadow-[0_32px_64px_-32px_rgba(107,45,60,0.55)]',
      )}
    >
      <div className="noise absolute inset-0" aria-hidden />
      <div
        className="absolute -top-28 -right-20 size-80 rounded-full border border-primary-foreground/10"
        aria-hidden
      />
      <div
        className="absolute -right-8 -bottom-32 size-64 rounded-full border border-primary-foreground/10"
        aria-hidden
      />
      <div
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary-foreground/30 to-transparent"
        aria-hidden
      />

      <CardContent className="relative grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:items-center lg:p-10">
        <div className="max-w-2xl space-y-3">
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-primary-foreground/90 uppercase">
            <span className="h-px w-6 bg-primary-foreground/40" aria-hidden />
            {t('common', 'prossimo-passo')}
          </p>
          <h2 className="font-display text-2xl font-bold tracking-tight text-balance sm:text-3xl md:text-4xl">
            {title}
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
            {description}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-primary-foreground/75 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4" aria-hidden />
              {t('common', 'disponibilita')}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-4" aria-hidden />
              {t('common', 'risposta-giorno')}
            </span>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:flex-col">
          {!production && (
            <Button
              asChild
              size="lg"
              className="touch-target w-full bg-background text-foreground shadow-lg hover:bg-background/90 sm:w-auto"
            >
              <Link href={localizedPath(locale, '/contatti')}>
                {t('nav', 'crea-account')}
                <ArrowUpRight className="size-4" aria-hidden />
              </Link>
            </Button>
          )}
          <Button
            asChild
            variant={production ? undefined : 'outline'}
            size="lg"
            className={
              production
                ? 'touch-target w-full bg-background text-foreground shadow-lg hover:bg-background/90 sm:w-auto'
                : 'touch-target w-full border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground sm:w-auto'
            }
          >
            <a href={`mailto:${site.email}`}>
              <Mail className="size-4" aria-hidden />
              {site.email}
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
