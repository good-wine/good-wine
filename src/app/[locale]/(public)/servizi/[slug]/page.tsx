import type { Metadata } from 'next'
import { getTranslations } from '@/i18n/getTranslations'
import { localizedAlternates } from '@/i18n/seo'

import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowRight,
  Check,
  Clock3,
  CreditCard,
  FileCheck2,
  MapPin,
  MessageCircle,
} from 'lucide-react'
import { Badge, Button, Card, CardContent, CardHeader, JsonLd, Section } from '@buonvino/react'
import { CardTitle } from '@/components/ui/card-title'
import { WideContainer as Container } from '@/components/site/wide-container'
import { formatPrice, getService, getServices, priceFor } from '@/config/catalog'
import { site } from '@/config/site'
import { locales, resolveLocale } from '@/i18n/routing'
import { Breadcrumb } from '@/components/marketing/breadcrumb'
import { CtaBand } from '@/components/marketing/cta-band'
import { PageHero } from '@/components/marketing/page-hero'
import { isProductionSite } from '@/lib/runtime'

// No static params: servizi sono nascosti in produzione (middleware blocca le rotte)

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>
}): Promise<Metadata> {
  const { slug, locale } = await params
  const currentLocale = resolveLocale(locale)
  const service = getService(slug, currentLocale)
  if (!service) return {}
  const path = `/servizi/${service.slug}`
  return {
    title: service.name,
    description: service.shortDescription,
    alternates: localizedAlternates(currentLocale, path),
    openGraph: {
      title: service.name,
      description: service.shortDescription,
      url: `/${currentLocale}${path}`,
      images: [{ url: `/${currentLocale}${path}/opengraph-image` }],
    },
  }
}

const kindLabels = {
  appointment: 'kind-appointment',
  hourly: 'kind-hourly',
  project: 'kind-project',
  package: 'kind-package',
} as const

const steps = [
  {
    title: 'scrivimi-cosa-ti-serve',
    description: 'passo-1-desc',
  },
  {
    title: 'concordiamo-scope-tempi',
    description: 'passo-2-desc',
  },
  {
    title: 'lavoriamo-aggiornamenti',
    description: 'passo-3-desc',
  },
  {
    title: 'consegna-prossimi-passi',
    description: 'passo-4-desc',
  },
]

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string; locale: string }>
}) {
  if (process.env.NODE_ENV === 'production') {
    // eslint-disable-next-line no-console
    console.error('[servizi] NODE_ENV=', process.env.NODE_ENV, '-> notFound()')
    notFound()
  }

  const { slug, locale } = await params
  const currentLocale = resolveLocale(locale)
  const service = getService(slug, currentLocale)
  if (!service) notFound()

  const t = await getTranslations({ locale, namespace: 'servizio' })
  const tService = await getTranslations({ locale, namespace: 'servizio-comune' })
  const unitLabel = service.unitLabel ?? (currentLocale === 'en' ? 'unit' : 'unità')

  const b2c = priceFor(service, 'b2c')
  const b2b = priceFor(service, 'b2b')
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    description: service.description,
    provider: { '@type': 'Person', name: site.name, url: site.domain },
    areaServed: 'IT',
    offers: {
      '@type': 'Offer',
      price: (b2c / 100).toFixed(2),
      priceCurrency: 'EUR',
      url: `${site.domain}/${locale}/servizi/${service.slug}`,
    },
  }

  const kindLabel = t(kindLabels[service.kind])

  const detailRows = [
    {
      icon: Clock3,
      label:
        service.kind === 'appointment'
          ? t('durata-minuti', { minutes: service.durationMinutes ?? 0 })
          : t('quantita', {
              min: service.minQuantity ?? 1,
              max: service.maxQuantity ?? 1,
              unit: unitLabel,
            }),
    },
    {
      icon: CreditCard,
      label: service.requiresPayment
        ? tService('pagamento-online-conferma')
        : tService('fatturazione-dopo-servizio'),
    },
    { icon: FileCheck2, label: tService('preventivo-condizioni-iscritto') },
  ]

  return (
    <>
      <JsonLd id={`service-${service.slug}`} data={jsonLd} />
      <PageHero
        breadcrumb={
          <Breadcrumb
            items={[
              { label: t('common.home'), href: `/${locale}` },
              { label: t('nav.servizi'), href: `/${locale}/servizi` },
              { label: service.name },
            ]}
          />
        }
        eyebrow={t('eyebrow', { kind: kindLabel })}
        title={service.name}
        description={service.shortDescription}
        aside={
          <Card className="border-primary/20 bg-card/90 shadow-soft backdrop-blur">
            <CardContent className="space-y-5 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge variant="outline">{kindLabel}</Badge>
                {service.requiresPayment && (
                  <span className="text-xs font-medium text-primary">{t('pagamento-online')}</span>
                )}
              </div>
              {service.atecoCode && (
                <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                  <MapPin className="size-3.5" aria-hidden />
                  ATECO {service.atecoCode}
                </div>
              )}

              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">
                  {b2c === 0 ? 'su-appuntamento' : 'investimento'}
                </p>
                <p className="font-display mt-1 text-4xl font-bold tracking-tight">
                  {b2c === 0 ? t('gratuita') : formatPrice(b2c, currentLocale)}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {service.kind === 'appointment'
                    ? t('durata-unita', { minutes: service.durationMinutes ?? 0 })
                    : t('durata-per-unita', {
                        minutes: service.durationMinutes ?? 0,
                        unit: unitLabel,
                      })}
                </p>
              </div>

              {service.b2bPriceCents !== undefined && (
                <div className="rounded-xl border bg-muted/40 p-3 text-sm">
                  <p className="font-semibold">
                    {t('listino-b2b', { price: formatPrice(b2b, currentLocale) })}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{t('listino-b2b-desc')}</p>
                </div>
              )}

              <div className="space-y-2.5 border-t pt-4 text-sm">
                {detailRows.map((row) => (
                  <p key={row.label} className="flex items-start gap-2 text-muted-foreground">
                    <row.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {row.label}
                  </p>
                ))}
              </div>

              <Button asChild className="w-full" size="lg">
                <Link href={`/${locale}/contatti?servizio=${service.slug}`}>
                  {t('richiedi-servizio')}
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full">
                <Link href={`/${locale}/dashboard/chat?servizio=${service.slug}`}>
                  <MessageCircle className="size-4" aria-hidden />
                  {t('richiedi-preventivo-chat')}
                </Link>
              </Button>
              <p className="text-center text-xs text-muted-foreground">{t('risposta-1-giorno')}</p>
            </CardContent>
          </Card>
        }
      >
        <Button asChild size="lg">
          <Link href={`/${locale}/contatti?servizio=${service.slug}`}>
            {t('parliamo-progetto')}
            <ArrowRight className="size-4" />
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href={`/${locale}/servizi#come-funziona`}>{t('come-funziona-link')}</Link>
        </Button>
      </PageHero>

      <Section spacing="lg">
        <Container className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <Card className="border-border/80 bg-card/80">
            <CardHeader>
              <p className="eyebrow">{t('cosa-ottieni')}</p>
              <CardTitle level={2} className="text-2xl">
                {t('risultati-concreti')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-2">
                {service.deliverables.map((item) => (
                  <li
                    key={item}
                    className="flex gap-2.5 rounded-xl border bg-muted/20 p-3 text-sm leading-relaxed"
                  >
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                    {item}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <div id="come-funziona" className="scroll-mt-24">
            <Card className="h-full border-border/80 bg-card/80">
              <CardHeader>
                <p className="eyebrow">{t('come-funziona')}</p>
                <CardTitle level={2} className="text-2xl">
                  {t('percorso-semplice')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-4">
                  {steps.map((step, index) => (
                    <li key={step.title} className="flex gap-3">
                      <span className="font-display flex size-8 shrink-0 items-center justify-center rounded-full border bg-primary/5 text-xs font-semibold text-primary">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <div>
                        <p className="text-sm font-semibold">{tService(step.title)}</p>
                        <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                          {tService(step.description)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </div>
        </Container>
      </Section>

      <Section spacing="md" className="border-t bg-muted/20">
        <Container>
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <MessageCircle className="mt-0.5 size-5 text-primary" aria-hidden />
              <div>
                <p className="font-display text-lg font-semibold">{t('hai-dubbio')}</p>
                <p className="text-sm text-muted-foreground">{t('hai-dubbio-desc')}</p>
              </div>
            </div>
            <Button asChild variant="outline" className="shrink-0">
              <Link href={`/${locale}/contatti`}>
                {t('fai-domanda')}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </Container>
      </Section>

      <Section spacing="md">
        <Container>
          <CtaBand title={t('pronto-a-partire')} description={t('pronto-a-partire-desc')} />
        </Container>
      </Section>
    </>
  )
}
